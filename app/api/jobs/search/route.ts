import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { anthropic } from '@/lib/anthropic'

interface RawJob {
  title: string
  company: string
  location: string
  remote: boolean
  description: string
  url: string
  source: string
}

async function fetchRemotive(keywords: string[]): Promise<RawJob[]> {
  try {
    const query = keywords.slice(0, 3).join(',')
    const res = await fetch(`https://remotive.com/api/remote-jobs?search=${encodeURIComponent(query)}&limit=20`, {
      next: { revalidate: 0 }
    })
    if (!res.ok) return []
    const data = await res.json()
    return (data.jobs || []).map((j: {
      title: string
      company_name: string
      candidate_required_location: string
      description: string
      url: string
    }) => ({
      title: j.title,
      company: j.company_name,
      location: j.candidate_required_location || 'Remote',
      remote: true,
      description: j.description.replace(/<[^>]*>/g, '').slice(0, 800),
      url: j.url,
      source: 'Remotive',
    }))
  } catch {
    return []
  }
}

async function fetchRemoteOK(keywords: string[]): Promise<RawJob[]> {
  try {
    const res = await fetch('https://remoteok.com/api', {
      headers: { 'User-Agent': 'JobPilot/1.0' },
      next: { revalidate: 0 }
    })
    if (!res.ok) return []
    const data = await res.json()
    const jobs = Array.isArray(data) ? data.slice(1) : []
    const kw = keywords.map(k => k.toLowerCase())
    return jobs
      .filter((j: { position?: string; company?: string; description?: string }) =>
        j.position && kw.some(k =>
          j.position!.toLowerCase().includes(k) ||
          (j.description || '').toLowerCase().includes(k)
        )
      )
      .slice(0, 15)
      .map((j: {
        position: string
        company: string
        location?: string
        description?: string
        url?: string
        slug?: string
      }) => ({
        title: j.position,
        company: j.company,
        location: j.location || 'Remote',
        remote: true,
        description: (j.description || '').replace(/<[^>]*>/g, '').slice(0, 800),
        url: j.url || `https://remoteok.com/remote-jobs/${j.slug}`,
        source: 'RemoteOK',
      }))
  } catch {
    return []
  }
}

async function fetchWeWorkRemotely(keywords: string[]): Promise<RawJob[]> {
  try {
    const res = await fetch('https://weworkremotely.com/remote-jobs.rss', {
      next: { revalidate: 0 }
    })
    if (!res.ok) return []
    const xml = await res.text()
    const items = xml.match(/<item>([\s\S]*?)<\/item>/g) || []
    const kw = keywords.map(k => k.toLowerCase())

    return items
      .map(item => {
        const title = (item.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/) || [])[1] || ''
        const link = (item.match(/<link>(.*?)<\/link>/) || [])[1] || ''
        const desc = (item.match(/<description><!\[CDATA\[(.*?)\]\]><\/description>/) || [])[1] || ''
        const company = title.split(':')[0]?.trim() || ''
        const jobTitle = title.split(':').slice(1).join(':').trim() || title

        return { title: jobTitle, company, description: desc.replace(/<[^>]*>/g, '').slice(0, 800), url: link }
      })
      .filter(j => kw.some(k =>
        j.title.toLowerCase().includes(k) ||
        j.description.toLowerCase().includes(k)
      ))
      .slice(0, 15)
      .map(j => ({
        ...j,
        location: 'Remote',
        remote: true,
        source: 'We Work Remotely',
      }))
  } catch {
    return []
  }
}

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', user.id)
    .single()

  if (!profile) return NextResponse.json({ error: 'Complete your profile first' }, { status: 400 })

  const keywords = [
    ...(profile.preferences?.titles || []),
    ...(profile.skills || []).slice(0, 5),
  ]

  if (keywords.length === 0) {
    return NextResponse.json({ error: 'Add job title preferences to your profile first' }, { status: 400 })
  }

  const [remotive, remoteOK, wwr] = await Promise.all([
    fetchRemotive(keywords),
    fetchRemoteOK(keywords),
    fetchWeWorkRemotely(keywords),
  ])

  const allJobs = [...remotive, ...remoteOK, ...wwr].slice(0, 30)

  if (allJobs.length === 0) {
    return NextResponse.json({ error: 'No jobs found. Try adding more title preferences to your profile.' }, { status: 404 })
  }

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 4096,
    messages: [{
      role: 'user',
      content: `Score these job listings for this candidate. Return ONLY valid JSON.

Candidate:
- Headline: ${profile.headline}
- Skills: ${(profile.skills || []).join(', ')}
- Preferred titles: ${(profile.preferences?.titles || []).join(', ')}
- Summary: ${profile.summary}

Jobs to score (array index matters):
${allJobs.map((j, i) => `[${i}] ${j.title} at ${j.company}\n${j.description.slice(0, 300)}`).join('\n\n')}

Return a JSON array with one entry per job, in the same order:
[{ "index": number, "match_score": number (0-100), "match_reasons": string[] (2-3 short reasons), "requirements": string[] (2-4 inferred requirements) }]

Only include jobs with match_score >= 40.`,
    }],
  })

  const content = message.content[0]
  if (content.type !== 'text') return NextResponse.json({ error: 'AI scoring failed' }, { status: 500 })

  let scored: { index: number; match_score: number; match_reasons: string[]; requirements: string[] }[] = []
  try {
    scored = JSON.parse(content.text.replace(/```json\n?|\n?```/g, '').trim())
  } catch {
    return NextResponse.json({ error: 'Failed to parse scores' }, { status: 500 })
  }

  const toInsert = scored.map(s => ({
    user_id: user.id,
    title: allJobs[s.index].title,
    company: allJobs[s.index].company,
    location: allJobs[s.index].location,
    remote: allJobs[s.index].remote,
    description: allJobs[s.index].description,
    requirements: s.requirements,
    url: allJobs[s.index].url,
    match_score: s.match_score,
    match_reasons: s.match_reasons,
    status: 'new',
    salary_range: null,
  }))

  const { data: inserted, error } = await supabase
    .from('jobs')
    .insert(toInsert)
    .select()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ jobs: inserted, count: inserted?.length || 0 })
}

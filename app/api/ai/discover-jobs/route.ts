import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { anthropic } from '@/lib/anthropic'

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

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 4096,
    messages: [{
      role: 'user',
      content: `You are a job search assistant. Based on this candidate's profile, generate 10 realistic job listings that would be an excellent match.

Candidate Profile:
- Name: ${profile.full_name}
- Headline: ${profile.headline}
- Skills: ${(profile.skills || []).join(', ')}
- Preferred titles: ${(profile.preferences?.titles || []).join(', ')}
- Preferred locations: ${(profile.preferences?.locations || []).join(', ')}
- Summary: ${profile.summary}

Return ONLY a valid JSON array of job objects matching this TypeScript type:
Array<{
  title: string,
  company: string,
  location: string,
  remote: boolean,
  description: string,
  requirements: string[],
  salary_range: string | null,
  url: string | null,
  match_score: number,
  match_reasons: string[]
}>

match_score should be 0-100. requirements should be 3-6 bullet points. description should be 2-3 paragraphs.`,
    }],
  })

  const content = message.content[0]
  if (content.type !== 'text') {
    return NextResponse.json({ error: 'Unexpected AI response' }, { status: 500 })
  }

  try {
    const jobs = JSON.parse(content.text.replace(/```json\n?|\n?```/g, '').trim())
    const toInsert = jobs.map((j: object) => ({ ...j, user_id: user.id, status: 'new' }))
    const { data: inserted, error } = await supabase
      .from('jobs')
      .insert(toInsert)
      .select()

    if (error) throw error
    return NextResponse.json({ jobs: inserted })
  } catch {
    return NextResponse.json({ error: 'Failed to save jobs' }, { status: 500 })
  }
}

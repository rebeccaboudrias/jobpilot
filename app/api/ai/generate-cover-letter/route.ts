import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { anthropic } from '@/lib/anthropic'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { applicationId } = await req.json()

  const [{ data: application }, { data: profile }] = await Promise.all([
    supabase.from('applications').select('*, job:jobs(*)').eq('id', applicationId).single(),
    supabase.from('profiles').select('*').eq('user_id', user.id).single(),
  ])

  if (!application || !profile) {
    return NextResponse.json({ error: 'Application or profile not found' }, { status: 404 })
  }

  const job = application.job as { title: string; company: string; description: string }

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    messages: [{
      role: 'user',
      content: `Write a professional, compelling cover letter for this job application.

Candidate:
- Name: ${profile.full_name}
- Headline: ${profile.headline}
- Summary: ${profile.summary}
- Skills: ${(profile.skills || []).join(', ')}

Job:
- Title: ${job.title}
- Company: ${job.company}
- Description: ${job.description}

Write a 3-paragraph cover letter. Be specific, confident, and avoid clichés. Do not use placeholder text.`,
    }],
  })

  const content = message.content[0]
  if (content.type !== 'text') return NextResponse.json({ error: 'AI error' }, { status: 500 })

  await supabase
    .from('applications')
    .update({ cover_letter: content.text })
    .eq('id', applicationId)

  return NextResponse.json({ coverLetter: content.text })
}

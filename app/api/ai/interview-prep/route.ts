import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateJSON } from '@/lib/groq'
import type { InterviewPrepGuide } from '@/lib/types'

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
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const job = application.job as { title: string; company: string; description: string; requirements: string[] }

  try {
    const guide = await generateJSON<InterviewPrepGuide>(`Generate an interview prep guide for this candidate and job. Return ONLY valid JSON.

Candidate: ${profile.full_name}, ${profile.headline}
Skills: ${(profile.skills || []).join(', ')}
Job: ${job.title} at ${job.company}
Requirements: ${(job.requirements || []).join(', ')}

Return JSON matching:
{
  "behavioral": [{ "question": string, "guidance": string }],
  "technical": [{ "question": string, "guidance": string }],
  "culture_fit": [{ "question": string, "guidance": string }]
}

Include 4 questions per category. guidance should explain how to answer this specific question for this role.`)
    return NextResponse.json({ guide })
  } catch {
    return NextResponse.json({ error: 'Failed to generate guide' }, { status: 500 })
  }
}

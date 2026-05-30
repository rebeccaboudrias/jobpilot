import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { anthropic } from '@/lib/anthropic'

export interface ATSIssue {
  type: 'error' | 'warning' | 'suggestion'
  section: string
  issue: string
  fix: string
}

export interface ATSReviewResult {
  score: number
  summary: string
  issues: ATSIssue[]
  improvedBullets: { original: string; improved: string }[]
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

  if (!profile) return NextResponse.json({ error: 'No profile found' }, { status: 400 })

  const experienceText = (profile.experience || [])
    .map((e: { title: string; company: string; description: string }) =>
      `${e.title} at ${e.company}: ${e.description}`
    ).join('\n')

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 2048,
    messages: [{
      role: 'user',
      content: `You are an expert ATS (Applicant Tracking System) resume reviewer. Analyze this resume and return ONLY valid JSON.

Resume:
Name: ${profile.full_name}
Headline: ${profile.headline}
Summary: ${profile.summary}
Skills: ${(profile.skills || []).join(', ')}
Experience:
${experienceText}

Return JSON matching this exact structure:
{
  "score": number (0-100, ATS compatibility score),
  "summary": string (2-3 sentence overall assessment),
  "issues": [
    {
      "type": "error" | "warning" | "suggestion",
      "section": string (e.g. "Summary", "Experience", "Skills"),
      "issue": string (what the problem is),
      "fix": string (exactly how to fix it)
    }
  ],
  "improvedBullets": [
    {
      "original": string (exact original bullet from experience),
      "improved": string (rewritten with strong action verb, metrics, ATS keywords)
    }
  ]
}

Focus on: weak action verbs, missing quantifiable metrics, keyword density, summary length, skills formatting. Provide 3-6 issues and 2-4 improved bullets.`,
    }],
  })

  const content = message.content[0]
  if (content.type !== 'text') return NextResponse.json({ error: 'AI error' }, { status: 500 })

  try {
    const result: ATSReviewResult = JSON.parse(content.text.replace(/```json\n?|\n?```/g, '').trim())
    return NextResponse.json({ review: result })
  } catch {
    return NextResponse.json({ error: 'Failed to parse review' }, { status: 500 })
  }
}

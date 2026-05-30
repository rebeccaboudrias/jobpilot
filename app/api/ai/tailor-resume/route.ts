import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { anthropic } from '@/lib/anthropic'

export interface TailoredExperience {
  company: string
  title: string
  start_date: string
  end_date: string | null
  originalDescription: string
  tailoredDescription: string
  rationale: string
}

export interface TailoredResume {
  summary: string
  highlightedSkills: string[]
  experience: TailoredExperience[]
  atsKeywords: string[]
  doNotChange: string[]
  plainText: string
}

export interface TailorResponse {
  needsClarification: boolean
  missingContext?: string
  tailored?: TailoredResume
}

function buildPlainText(data: Omit<TailoredResume, 'plainText'>, profile: { full_name: string; email: string; headline: string }): string {
  const lines: string[] = []
  lines.push(profile.full_name.toUpperCase())
  lines.push(profile.headline)
  lines.push(profile.email)
  lines.push('')
  lines.push('SUMMARY')
  lines.push('-------')
  lines.push(data.summary)
  lines.push('')
  lines.push('SKILLS')
  lines.push('------')
  lines.push(data.highlightedSkills.join(' • '))
  lines.push('')
  lines.push('EXPERIENCE')
  lines.push('----------')
  data.experience.forEach(exp => {
    const end = exp.end_date || 'Present'
    lines.push(`${exp.title} | ${exp.company} | ${exp.start_date} – ${end}`)
    lines.push(exp.tailoredDescription)
    lines.push('')
  })
  return lines.join('\n')
}

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { jobId, extraContext } = await req.json()

  const [{ data: job }, { data: profile }] = await Promise.all([
    supabase.from('jobs').select('*').eq('id', jobId).single(),
    supabase.from('profiles').select('*').eq('user_id', user.id).single(),
  ])

  if (!job || !profile) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const descriptionWordCount = (job.description || '').split(/\s+/).length
  const hasRequirements = (job.requirements || []).length > 0

  // Check if we need clarification
  if (!extraContext && (descriptionWordCount < 150 || !hasRequirements)) {
    const missing: string[] = []
    if (descriptionWordCount < 150) missing.push('The job description is brief — more detail about day-to-day responsibilities would help.')
    if (!hasRequirements) missing.push('No specific requirements or skills are listed.')
    const desc = (job.description || '').toLowerCase()
    if (!desc.includes('tool') && !desc.includes('software') && !desc.includes('platform')) {
      missing.push('What tools, software, or platforms does this role use?')
    }
    if (!desc.includes('team') && !desc.includes('report') && !desc.includes('manage')) {
      missing.push('What does the team structure look like? Who does this role collaborate with or report to?')
    }

    return NextResponse.json({
      needsClarification: true,
      missingContext: `To tailor your resume accurately, a few things are unclear from the job posting:\n\n${missing.map(m => `• ${m}`).join('\n')}\n\nPaste any additional context below (company website copy, recruiter notes, LinkedIn details, etc.):`,
    } satisfies TailorResponse)
  }

  const fullDescription = extraContext
    ? `${job.description}\n\nAdditional context:\n${extraContext}`
    : job.description

  const experienceText = (profile.experience || [])
    .map((e: { title: string; company: string; start_date: string; end_date: string | null; description: string }) =>
      `Company: ${e.company}\nTitle: ${e.title}\nDates: ${e.start_date} – ${e.end_date || 'Present'}\nDescription: ${e.description}`
    ).join('\n\n')

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 3000,
    messages: [{
      role: 'user',
      content: `You are a professional resume tailoring expert. Tailor this candidate's resume for the specific job below.

CRITICAL RULES:
- NEVER invent, fabricate, or add any responsibilities, achievements, skills, or experiences that are not already in the candidate's profile
- Only reword, reframe, and reorder existing content to better match the job
- Use keywords from the job description naturally within existing content
- If a gap exists between the job requirements and the candidate's experience, note it in doNotChange — do not fill it with invented content

Job: ${job.title} at ${job.company}
Job Description: ${fullDescription}
Requirements: ${(job.requirements || []).join(', ')}

Candidate Profile:
Name: ${profile.full_name}
Current Headline: ${profile.headline}
Current Summary: ${profile.summary}
Skills: ${(profile.skills || []).join(', ')}

Experience:
${experienceText}

Return ONLY valid JSON:
{
  "summary": string (reworded summary using candidate's actual background, emphasising what's most relevant to this role),
  "highlightedSkills": string[] (candidate's existing skills reordered to put most relevant first, no new skills added),
  "experience": [
    {
      "company": string (exact company name from profile),
      "title": string (exact title from profile),
      "start_date": string (exact from profile),
      "end_date": string | null (exact from profile),
      "originalDescription": string (original description verbatim),
      "tailoredDescription": string (reworded to emphasize relevance to this job — same facts, stronger framing),
      "rationale": string (1 sentence explaining what changed and why)
    }
  ],
  "atsKeywords": string[] (5-8 keywords from the job description that should appear in the resume),
  "doNotChange": string[] (2-4 things in the resume that are already strong for this role as-is)
}`,
    }],
  })

  const content = message.content[0]
  if (content.type !== 'text') return NextResponse.json({ error: 'AI error' }, { status: 500 })

  try {
    const tailored = JSON.parse(content.text.replace(/```json\n?|\n?```/g, '').trim()) as Omit<TailoredResume, 'plainText'>
    const result: TailoredResume = {
      ...tailored,
      plainText: buildPlainText(tailored, profile),
    }
    return NextResponse.json({ needsClarification: false, tailored: result } satisfies TailorResponse)
  } catch {
    return NextResponse.json({ error: 'Failed to parse response' }, { status: 500 })
  }
}

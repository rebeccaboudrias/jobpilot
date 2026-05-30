import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { anthropic } from '@/lib/anthropic'

export interface CompanyIntel {
  overview: string
  culture: string[]
  whatTheyValue: string[]
  hiringSignals: string[]
  redFlags: string[]
}

export interface FitAnalysis {
  overallFit: number
  strengths: { skill: string; evidence: string }[]
  gaps: { skill: string; howToAddress: string }[]
  framingAdvice: string
}

export interface ApproachStrategy {
  positioning: string
  outreachTips: string[]
  whoToContact: string
  whatToLeadWith: string[]
  mistakesToAvoid: string[]
}

export interface DeepInterviewPrep {
  companyStyle: string
  behavioral: { question: string; why: string; guidance: string }[]
  technical: { question: string; why: string; guidance: string }[]
  cultureFit: { question: string; why: string; guidance: string }[]
  questionsToAsk: string[]
}

export interface JobAnalyticsResult {
  companyIntel: CompanyIntel
  fitAnalysis: FitAnalysis
  approachStrategy: ApproachStrategy
  interviewPrep: DeepInterviewPrep
}

async function runAnalysis(prompt: string, maxTokens = 1024): Promise<string> {
  const msg = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: maxTokens,
    messages: [{ role: 'user', content: prompt }],
  })
  const c = msg.content[0]
  return c.type === 'text' ? c.text.replace(/```json\n?|\n?```/g, '').trim() : '{}'
}

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { jobId } = await req.json()

  const [{ data: job }, { data: profile }] = await Promise.all([
    supabase.from('jobs').select('*').eq('id', jobId).single(),
    supabase.from('profiles').select('*').eq('user_id', user.id).single(),
  ])

  if (!job || !profile) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const jobContext = `
Job: ${job.title} at ${job.company}
Location: ${job.location}
Description: ${job.description}
Requirements: ${(job.requirements || []).join(', ')}
`

  const profileContext = `
Candidate: ${profile.full_name}
Headline: ${profile.headline}
Skills: ${(profile.skills || []).join(', ')}
Summary: ${profile.summary}
Experience: ${(profile.experience || []).map((e: { title: string; company: string }) => `${e.title} at ${e.company}`).join(', ')}
`

  const [companyRaw, fitRaw, approachRaw, prepRaw] = await Promise.all([
    runAnalysis(`Analyze this company based on the job posting. Return ONLY valid JSON.

${jobContext}

Return JSON:
{
  "overview": string (2-3 sentences about the company based on signals in the job posting),
  "culture": string[] (3-4 culture signals inferred from the posting),
  "whatTheyValue": string[] (3-5 things this company clearly prioritizes),
  "hiringSignals": string[] (2-3 positive signals about why this is a good opportunity),
  "redFlags": string[] (1-3 potential concerns to watch for, or empty array if none)
}`),

    runAnalysis(`Analyze how well this candidate fits this job. Return ONLY valid JSON.

${jobContext}
${profileContext}

Return JSON:
{
  "overallFit": number (0-100),
  "strengths": [{ "skill": string, "evidence": string }] (3-5 items where candidate clearly matches),
  "gaps": [{ "skill": string, "howToAddress": string }] (2-4 gaps with specific advice to address them),
  "framingAdvice": string (1-2 sentences on how to position themselves for this role)
}`),

    runAnalysis(`Create a personalized approach strategy for this candidate to get this job. Return ONLY valid JSON.

${jobContext}
${profileContext}

Return JSON:
{
  "positioning": string (2-3 sentences on the unique angle this candidate should take),
  "outreachTips": string[] (3-4 specific tips for reaching out or applying),
  "whoToContact": string (who at the company to reach out to and why),
  "whatToLeadWith": string[] (3-4 specific talking points to open with),
  "mistakesToAvoid": string[] (2-3 common mistakes candidates make for this type of role)
}`),

    runAnalysis(`Generate a deep interview prep guide for this candidate and company. Return ONLY valid JSON.

${jobContext}
${profileContext}

Return JSON:
{
  "companyStyle": string (2 sentences on how this company likely interviews based on their profile),
  "behavioral": [{ "question": string, "why": string, "guidance": string }] (4 questions),
  "technical": [{ "question": string, "why": string, "guidance": string }] (4 questions),
  "cultureFit": [{ "question": string, "why": string, "guidance": string }] (3 questions),
  "questionsToAsk": string[] (4 smart questions the candidate should ask the interviewer)
}`, 2048),
  ])

  try {
    const result: JobAnalyticsResult = {
      companyIntel: JSON.parse(companyRaw),
      fitAnalysis: JSON.parse(fitRaw),
      approachStrategy: JSON.parse(approachRaw),
      interviewPrep: JSON.parse(prepRaw),
    }
    return NextResponse.json({ analytics: result })
  } catch {
    return NextResponse.json({ error: 'Failed to parse analytics' }, { status: 500 })
  }
}

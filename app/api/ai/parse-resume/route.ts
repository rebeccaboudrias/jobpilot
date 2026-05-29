import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { anthropic } from '@/lib/anthropic'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { resumeText } = await req.json()
  if (!resumeText) return NextResponse.json({ error: 'resumeText required' }, { status: 400 })

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 2048,
    messages: [{
      role: 'user',
      content: `Extract structured data from this resume text. Return ONLY valid JSON matching this TypeScript type:

{
  full_name: string,
  email: string,
  headline: string,
  summary: string,
  skills: string[],
  experience: Array<{
    company: string,
    title: string,
    start_date: string,
    end_date: string | null,
    description: string
  }>,
  education: Array<{
    school: string,
    degree: string,
    field: string,
    graduation_year: number
  }>
}

Resume text:
${resumeText}`,
    }],
  })

  const content = message.content[0]
  if (content.type !== 'text') {
    return NextResponse.json({ error: 'Unexpected response from AI' }, { status: 500 })
  }

  try {
    const parsed = JSON.parse(content.text.replace(/```json\n?|\n?```/g, '').trim())
    return NextResponse.json({ profile: parsed })
  } catch {
    return NextResponse.json({ error: 'Failed to parse AI response' }, { status: 500 })
  }
}

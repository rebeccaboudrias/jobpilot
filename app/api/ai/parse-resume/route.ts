import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateJSON } from '@/lib/groq'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { resumeText } = await req.json()
  if (!resumeText) return NextResponse.json({ error: 'resumeText required' }, { status: 400 })

  try {
    const profile = await generateJSON(`Extract structured data from this resume text. Return ONLY valid JSON matching this TypeScript type:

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
${resumeText}`)
    return NextResponse.json({ profile })
  } catch {
    return NextResponse.json({ error: 'Failed to parse resume' }, { status: 500 })
  }
}

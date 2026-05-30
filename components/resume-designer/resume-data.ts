import type { Profile } from '@/lib/types'

export interface ResumeData {
  full_name: string
  email: string
  headline: string
  summary: string
  skills: string[]
  experience: Array<{
    company: string
    title: string
    start_date: string
    end_date: string | null
    description: string
  }>
  education: Array<{
    school: string
    degree: string
    field: string
    graduation_year: number
  }>
}

export function profileToResumeData(profile: Partial<Profile>): ResumeData {
  return {
    full_name: profile.full_name || '',
    email: profile.email || '',
    headline: profile.headline || '',
    summary: profile.summary || '',
    skills: profile.skills || [],
    experience: profile.experience || [],
    education: profile.education || [],
  }
}

export function resumeToPlainText(data: ResumeData): string {
  const lines: string[] = []

  lines.push(data.full_name.toUpperCase())
  lines.push(data.headline)
  lines.push(data.email)
  lines.push('')

  if (data.summary) {
    lines.push('SUMMARY')
    lines.push('-------')
    lines.push(data.summary)
    lines.push('')
  }

  if (data.skills.length > 0) {
    lines.push('SKILLS')
    lines.push('------')
    lines.push(data.skills.join(' • '))
    lines.push('')
  }

  if (data.experience.length > 0) {
    lines.push('EXPERIENCE')
    lines.push('----------')
    data.experience.forEach(exp => {
      const end = exp.end_date || 'Present'
      lines.push(`${exp.title} | ${exp.company} | ${exp.start_date} – ${end}`)
      lines.push(exp.description)
      lines.push('')
    })
  }

  if (data.education.length > 0) {
    lines.push('EDUCATION')
    lines.push('---------')
    data.education.forEach(edu => {
      lines.push(`${edu.degree} in ${edu.field} | ${edu.school} | ${edu.graduation_year}`)
    })
  }

  return lines.join('\n')
}

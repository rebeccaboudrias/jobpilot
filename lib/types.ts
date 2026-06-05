export type JobStatus = 'new' | 'saved' | 'ignored' | 'applied'

export type ApplicationStatus =
  | 'draft'
  | 'applied'
  | 'screening'
  | 'interviewing'
  | 'offer'
  | 'rejected'
  | 'withdrawn'

export interface Profile {
  id: string
  user_id: string
  full_name: string
  email: string
  headline: string
  summary: string
  skills: string[]
  experience: ExperienceEntry[]
  education: EducationEntry[]
  preferences: JobPreferences
  created_at: string
  updated_at: string
}

export interface ExperienceEntry {
  company: string
  title: string
  start_date: string
  end_date: string | null
  description: string
}

export interface EducationEntry {
  school: string
  degree: string
  field: string
  graduation_year: number
}

export interface JobPreferences {
  titles: string[]
  locations: string[]
  remote: boolean
  salary_min: number | null
  salary_max: number | null
  industries: string[]
}

export interface Job {
  id: string
  user_id: string
  title: string
  company: string
  location: string
  remote: boolean
  description: string
  requirements: string[]
  salary_range: string | null
  url: string | null
  match_score: number
  match_reasons: string[]
  status: JobStatus
  discovered_at: string
  created_at: string
}

export interface Application {
  id: string
  user_id: string
  job_id: string
  job?: Job
  status: ApplicationStatus
  cover_letter: string | null
  notes: string | null
  timeline: TimelineEvent[]
  applied_at: string | null
  created_at: string
  updated_at: string
}

export interface ResumeVersion {
  id: string
  user_id: string
  job_id: string | null
  job?: Job
  name: string
  is_master: boolean
  resume_data: {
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
  ats_keywords: string[]
  created_at: string
  updated_at: string
}

export interface TimelineEvent {
  date: string
  event: string
  notes?: string
}

export interface InterviewPrepGuide {
  behavioral: PrepQuestion[]
  technical: PrepQuestion[]
  culture_fit: PrepQuestion[]
}

export interface PrepQuestion {
  question: string
  guidance: string
}

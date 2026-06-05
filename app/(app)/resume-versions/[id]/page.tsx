import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { ResumeDesignerVersioned } from '@/components/resume-versions/resume-designer-versioned'
import type { ResumeVersion } from '@/lib/types'

export default async function ResumeVersionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: version } = await supabase
    .from('resume_versions')
    .select('*, job:jobs(id, title, company)')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!version) notFound()

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, email, education')
    .eq('user_id', user.id)
    .single()

  // Merge profile fields the tailored version may not have stored
  const mergedData = {
    ...version.resume_data,
    full_name: version.resume_data.full_name || profile?.full_name || '',
    email: version.resume_data.email || profile?.email || '',
    education: version.resume_data.education?.length
      ? version.resume_data.education
      : profile?.education || [],
  }

  return (
    <ResumeDesignerVersioned
      version={version as ResumeVersion}
      resumeData={mergedData}
    />
  )
}

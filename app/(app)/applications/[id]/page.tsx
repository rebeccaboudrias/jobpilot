import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { CoverLetterEditor } from '@/components/application-detail/cover-letter-editor'
import { Timeline } from '@/components/application-detail/timeline'
import { InterviewPrep } from '@/components/application-detail/interview-prep'
import { ResumeDesigner } from '@/components/resume-designer/resume-designer'
import { Badge } from '@/components/ui/badge'
import type { Application } from '@/lib/types'

interface Props {
  params: Promise<{ id: string }>
}

export default async function ApplicationDetailPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: application } = await supabase
    .from('applications')
    .select('*, job:jobs(*)')
    .eq('id', id)
    .single()

  if (!application) notFound()

  const app = application as Application
  const job = app.job!
  const fileName = `${job.company}-${job.title}`.toLowerCase().replace(/\s+/g, '-')

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold">{job.title}</h1>
          <Badge className="capitalize">{app.status}</Badge>
        </div>
        <p className="text-muted-foreground">{job.company} · {job.remote ? 'Remote' : job.location}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <CoverLetterEditor applicationId={app.id} initialCoverLetter={app.cover_letter} />
          <Timeline applicationId={app.id} initialEvents={app.timeline || []} />
        </div>
        <div>
          {app.status === 'interviewing' || app.status === 'screening' ? (
            <InterviewPrep applicationId={app.id} />
          ) : (
            <div className="space-y-4">
              <div className="rounded-lg border p-4">
                <h3 className="font-semibold mb-2">Job Description</h3>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{job.description}</p>
              </div>
              {job.requirements.length > 0 && (
                <div className="rounded-lg border p-4">
                  <h3 className="font-semibold mb-2">Requirements</h3>
                  <ul className="space-y-1">
                    {job.requirements.map((r, i) => (
                      <li key={i} className="text-sm text-muted-foreground">• {r}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <ResumeDesigner fileName={fileName} />
    </div>
  )
}

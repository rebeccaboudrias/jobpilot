import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { SaveMasterResumeButton } from '@/components/resume-versions/save-master-button'
import { ResumeContentEditor } from '@/components/resume-versions/resume-content-editor'
import { ResumeImporter } from '@/components/resume-versions/resume-importer'
import { ATSReview } from '@/components/profile/ats-review'
import type { ResumeVersion, Profile } from '@/lib/types'

export default async function ResumeVersionsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: versions } = await supabase
    .from('resume_versions')
    .select('*, job:jobs(id, title, company)')
    .eq('user_id', user.id)
    .order('is_master', { ascending: false })
    .order('created_at', { ascending: false })

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', user.id)
    .single()

  const master = (versions as ResumeVersion[])?.find(v => v.is_master)
  const tailored = (versions as ResumeVersion[])?.filter(v => !v.is_master) ?? []

  return (
    <div className="max-w-4xl mx-auto space-y-8 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Resume Versions</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Your master resume and all tailored versions
          </p>
        </div>
        <div className="flex gap-2">
        {profile && <SaveMasterResumeButton profile={profile} hasMaster={!!master} />}
      </div>
      </div>

      {/* Import */}
      <section className="space-y-3">
        <h2 className="font-semibold text-lg">Import Resume</h2>
        <ResumeImporter userId={user.id} />
      </section>

      {/* Master */}
      <section className="space-y-3">
        <h2 className="font-semibold text-lg">Master Resume</h2>
        {master ? (
          <Card className="border-primary/40">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="flex items-center gap-2">
                <CardTitle className="text-base">{master.name}</CardTitle>
                <Badge>Master</Badge>
              </div>
              <Link href={`/resume-versions/${master.id}`} className="inline-flex items-center justify-center rounded-lg border border-transparent bg-primary text-primary-foreground hover:bg-primary/80 px-3 py-1.5 text-sm font-medium transition-all">
                Open in Designer
              </Link>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground" suppressHydrationWarning>
                Last updated {new Date(master.updated_at).toLocaleDateString()}
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-dashed">
            <CardContent className="p-6 text-center text-muted-foreground text-sm">
              No master resume saved yet. Click &ldquo;Save as Master&rdquo; to create one from your profile.
            </CardContent>
          </Card>
        )}
      </section>

      {/* Optimize */}
      <section className="space-y-3">
        <div>
          <h2 className="font-semibold text-lg">Optimize</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Run an ATS review on your master resume before tailoring it for specific jobs.
          </p>
        </div>
        <ATSReview />
      </section>

      {/* Tailored */}
      <section className="space-y-3">
        <h2 className="font-semibold text-lg">Tailored Versions</h2>
        {tailored.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="p-6 text-center text-muted-foreground text-sm">
              No tailored versions yet. Go to a job and click &ldquo;Tailor Resume&rdquo; to create one.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {tailored.map(v => (
              <Card key={v.id}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <div>
                    <CardTitle className="text-base">{v.name}</CardTitle>
                    {v.job && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        <Link href={`/jobs/${v.job_id}`} className="hover:underline">
                          {v.job.title} @ {v.job.company}
                        </Link>
                      </p>
                    )}
                  </div>
                  <Link href={`/resume-versions/${v.id}`} className="inline-flex items-center justify-center rounded-lg border border-border bg-background hover:bg-muted px-3 py-1.5 text-sm font-medium transition-all">
                    Open in Designer
                  </Link>
                </CardHeader>
                <CardContent className="space-y-2">
                  {v.ats_keywords?.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {v.ats_keywords.map(kw => (
                        <Badge key={kw} variant="secondary" className="text-xs">{kw}</Badge>
                      ))}
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground" suppressHydrationWarning>
                    Created {new Date(v.created_at).toLocaleDateString()}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Experience & Education */}
      <section className="space-y-3">
        <div>
          <h2 className="font-semibold text-lg">Experience & Education</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            This is the source data used to generate and tailor all your resumes.
          </p>
        </div>
        {profile && <ResumeContentEditor profile={profile as Profile} />}
      </section>
    </div>
  )
}

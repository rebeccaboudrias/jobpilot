'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Skeleton } from '@/components/ui/skeleton'
import { MatchScoreBadge } from '@/components/jobs/match-score-badge'
import { MapPin, Building2, ArrowLeft, ExternalLink } from 'lucide-react'
import type { Job } from '@/lib/types'
import type { JobAnalyticsResult } from '@/app/api/ai/job-analytics/route'
import { TailorResumeTab } from '@/components/jobs/tailor-resume-tab'

function ScoreRing({ score }: { score: number }) {
  const color = score >= 80 ? 'text-green-600' : score >= 60 ? 'text-yellow-600' : 'text-red-500'
  return (
    <div className={`text-6xl font-bold ${color}`}>
      {score}<span className="text-2xl text-muted-foreground">/100</span>
    </div>
  )
}

export default function JobAnalyticsPage() {
  const params = useParams()
  const router = useRouter()
  const supabase = createClient()
  const [job, setJob] = useState<Job | null>(null)
  const [analytics, setAnalytics] = useState<JobAnalyticsResult | null>(null)
  const [loadingJob, setLoadingJob] = useState(true)
  const [loadingAnalytics, setLoadingAnalytics] = useState(false)
  const [applying, setApplying] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from('jobs').select('*').eq('id', params.id as string).single()
      setJob(data as Job)
      setLoadingJob(false)
    }
    load()
  }, [params.id])

  async function handleAnalyze() {
    setLoadingAnalytics(true)
    setError(null)
    const res = await fetch('/api/ai/job-analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jobId: params.id }),
    })
    const data = await res.json()
    if (res.ok) {
      setAnalytics(data.analytics)
    } else {
      setError(data.error || 'Analysis failed')
    }
    setLoadingAnalytics(false)
  }

  async function handleApply() {
    if (!job) return
    setApplying(true)
    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('jobs').update({ status: 'applied' }).eq('id', job.id)
    const { data: app } = await supabase.from('applications').insert({
      user_id: user!.id,
      job_id: job.id,
      status: 'draft',
    }).select().single()
    setApplying(false)
    if (app) router.push(`/applications/${app.id}`)
  }

  if (loadingJob) return (
    <div className="p-8 max-w-5xl mx-auto space-y-4">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-96" />
    </div>
  )

  if (!job) return <div className="p-8">Job not found.</div>

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <button onClick={() => router.back()} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4">
          <ArrowLeft className="h-4 w-4" /> Back to Job Board
        </button>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold">{job.title}</h1>
            <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><Building2 className="h-4 w-4" />{job.company}</span>
              <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{job.remote ? 'Remote' : job.location}</span>
              {job.salary_range && <span>{job.salary_range}</span>}
            </div>
            <div className="flex items-center gap-2 mt-2">
              <MatchScoreBadge score={job.match_score} />
              {job.match_reasons.map(r => (
                <Badge key={r} variant="secondary" className="text-xs">{r}</Badge>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            {job.url && (
              <a href={job.url} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="sm">
                  View Posting <ExternalLink className="h-3 w-3 ml-1" />
                </Button>
              </a>
            )}
            <Button onClick={handleApply} disabled={applying || job.status === 'applied'}>
              {applying ? 'Applying...' : job.status === 'applied' ? 'Applied' : 'Apply & Track'}
            </Button>
          </div>
        </div>
      </div>

      {/* Analytics CTA */}
      {!analytics && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="font-semibold">Run Deep Job Analysis</p>
              <p className="text-sm text-muted-foreground">Get company intel, fit score, personalized approach strategy, and interview prep — all tailored to this role.</p>
            </div>
            <Button onClick={handleAnalyze} disabled={loadingAnalytics}>
              {loadingAnalytics ? 'Analyzing...' : 'Analyze This Job'}
            </Button>
          </CardContent>
        </Card>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="company">Company Intel</TabsTrigger>
          <TabsTrigger value="fit">Fit Analysis</TabsTrigger>
          <TabsTrigger value="approach">Approach Strategy</TabsTrigger>
          <TabsTrigger value="prep">Interview Prep</TabsTrigger>
          <TabsTrigger value="tailor">Tailor Resume</TabsTrigger>
        </TabsList>

        {/* Overview */}
        <TabsContent value="overview" className="space-y-4 mt-4">
          <Card>
            <CardHeader><CardTitle>Job Description</CardTitle></CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{job.description}</p>
            </CardContent>
          </Card>
          {job.requirements.length > 0 && (
            <Card>
              <CardHeader><CardTitle>Requirements</CardTitle></CardHeader>
              <CardContent>
                <ul className="space-y-1">
                  {job.requirements.map((r, i) => (
                    <li key={i} className="text-sm text-muted-foreground">• {r}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Company Intel */}
        <TabsContent value="company" className="space-y-4 mt-4">
          {loadingAnalytics ? (
            <Skeleton className="h-64" />
          ) : !analytics ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>Run the analysis above to unlock company intel.</p>
            </div>
          ) : (
            <>
              <Card>
                <CardHeader><CardTitle>Overview</CardTitle></CardHeader>
                <CardContent><p className="text-sm text-muted-foreground">{analytics.companyIntel.overview}</p></CardContent>
              </Card>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader><CardTitle className="text-base">Culture Signals</CardTitle></CardHeader>
                  <CardContent className="space-y-1">
                    {analytics.companyIntel.culture.map((c, i) => <p key={i} className="text-sm text-muted-foreground">• {c}</p>)}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle className="text-base">What They Value</CardTitle></CardHeader>
                  <CardContent className="space-y-1">
                    {analytics.companyIntel.whatTheyValue.map((v, i) => <p key={i} className="text-sm text-muted-foreground">• {v}</p>)}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle className="text-base">Hiring Signals</CardTitle></CardHeader>
                  <CardContent className="space-y-1">
                    {analytics.companyIntel.hiringSignals.map((s, i) => <p key={i} className="text-sm text-green-700">✓ {s}</p>)}
                  </CardContent>
                </Card>
                {analytics.companyIntel.redFlags.length > 0 && (
                  <Card>
                    <CardHeader><CardTitle className="text-base">Watch For</CardTitle></CardHeader>
                    <CardContent className="space-y-1">
                      {analytics.companyIntel.redFlags.map((f, i) => <p key={i} className="text-sm text-yellow-700">⚠ {f}</p>)}
                    </CardContent>
                  </Card>
                )}
              </div>
            </>
          )}
        </TabsContent>

        {/* Fit Analysis */}
        <TabsContent value="fit" className="space-y-4 mt-4">
          {loadingAnalytics ? (
            <Skeleton className="h-64" />
          ) : !analytics ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>Run the analysis above to unlock fit analysis.</p>
            </div>
          ) : (
            <>
              <Card>
                <CardContent className="p-6 flex items-center gap-6">
                  <ScoreRing score={analytics.fitAnalysis.overallFit} />
                  <div>
                    <p className="font-semibold text-lg">Overall Fit Score</p>
                    <p className="text-sm text-muted-foreground mt-1">{analytics.fitAnalysis.framingAdvice}</p>
                  </div>
                </CardContent>
              </Card>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader><CardTitle className="text-base text-green-700">Your Strengths</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    {analytics.fitAnalysis.strengths.map((s, i) => (
                      <div key={i}>
                        <p className="text-sm font-medium">{s.skill}</p>
                        <p className="text-xs text-muted-foreground">{s.evidence}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle className="text-base text-yellow-700">Gaps to Address</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    {analytics.fitAnalysis.gaps.map((g, i) => (
                      <div key={i}>
                        <p className="text-sm font-medium">{g.skill}</p>
                        <p className="text-xs text-muted-foreground">{g.howToAddress}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </TabsContent>

        {/* Approach Strategy */}
        <TabsContent value="approach" className="space-y-4 mt-4">
          {loadingAnalytics ? (
            <Skeleton className="h-64" />
          ) : !analytics ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>Run the analysis above to unlock your approach strategy.</p>
            </div>
          ) : (
            <>
              <Card>
                <CardHeader><CardTitle>Your Positioning</CardTitle></CardHeader>
                <CardContent><p className="text-sm text-muted-foreground">{analytics.approachStrategy.positioning}</p></CardContent>
              </Card>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader><CardTitle className="text-base">Lead With These</CardTitle></CardHeader>
                  <CardContent className="space-y-1">
                    {analytics.approachStrategy.whatToLeadWith.map((w, i) => <p key={i} className="text-sm text-muted-foreground">→ {w}</p>)}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle className="text-base">Outreach Tips</CardTitle></CardHeader>
                  <CardContent className="space-y-1">
                    {analytics.approachStrategy.outreachTips.map((t, i) => <p key={i} className="text-sm text-muted-foreground">• {t}</p>)}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle className="text-base">Who to Contact</CardTitle></CardHeader>
                  <CardContent><p className="text-sm text-muted-foreground">{analytics.approachStrategy.whoToContact}</p></CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle className="text-base">Mistakes to Avoid</CardTitle></CardHeader>
                  <CardContent className="space-y-1">
                    {analytics.approachStrategy.mistakesToAvoid.map((m, i) => <p key={i} className="text-sm text-red-600">✕ {m}</p>)}
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </TabsContent>

        {/* Interview Prep */}
        <TabsContent value="prep" className="space-y-4 mt-4">
          {loadingAnalytics ? (
            <Skeleton className="h-64" />
          ) : !analytics ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>Run the analysis above to unlock interview prep.</p>
            </div>
          ) : (
            <>
              <Card>
                <CardHeader><CardTitle>Their Interview Style</CardTitle></CardHeader>
                <CardContent><p className="text-sm text-muted-foreground">{analytics.interviewPrep.companyStyle}</p></CardContent>
              </Card>
              {(['behavioral', 'technical', 'cultureFit'] as const).map(category => (
                <Card key={category}>
                  <CardHeader>
                    <CardTitle className="text-base capitalize">
                      {category === 'cultureFit' ? 'Culture Fit' : category} Questions
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {analytics.interviewPrep[category].map((q, i) => (
                      <div key={i} className="space-y-1 border-b last:border-0 pb-3 last:pb-0">
                        <p className="text-sm font-medium">{q.question}</p>
                        <p className="text-xs text-blue-600">Why they ask: {q.why}</p>
                        <p className="text-xs text-muted-foreground">{q.guidance}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              ))}
              <Card>
                <CardHeader><CardTitle className="text-base">Questions to Ask Them</CardTitle></CardHeader>
                <CardContent className="space-y-1">
                  {analytics.interviewPrep.questionsToAsk.map((q, i) => (
                    <p key={i} className="text-sm text-muted-foreground">"{q}"</p>
                  ))}
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>
        {/* Tailor Resume */}
        <TabsContent value="tailor" className="mt-4">
          <TailorResumeTab jobId={params.id as string} jobTitle={job.title} company={job.company} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

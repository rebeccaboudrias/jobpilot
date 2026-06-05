'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import type { TailoredResume } from '@/app/api/ai/tailor-resume/route'

interface TailorResumeTabProps {
  jobId: string
  jobTitle: string
  company: string
}

export function TailorResumeTab({ jobId, jobTitle, company }: TailorResumeTabProps) {
  const router = useRouter()
  const [step, setStep] = useState<'idle' | 'clarifying' | 'loading' | 'done'>('idle')
  const [clarifyPrompt, setClarifyPrompt] = useState('')
  const [extraContext, setExtraContext] = useState('')
  const [tailored, setTailored] = useState<TailoredResume | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [saving, setSaving] = useState(false)
  const [savedId, setSavedId] = useState<string | null>(null)

  async function runTailor(context?: string) {
    setStep('loading')
    setError(null)
    const res = await fetch('/api/ai/tailor-resume', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jobId, extraContext: context || undefined }),
    })
    const data = await res.json()

    if (!res.ok) {
      setError(data.error || 'Failed')
      setStep('idle')
      return
    }

    if (data.needsClarification) {
      setClarifyPrompt(data.missingContext)
      setStep('clarifying')
      return
    }

    setTailored(data.tailored)
    setStep('done')
  }

  function handleCopy() {
    if (!tailored) return
    navigator.clipboard.writeText(tailored.plainText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function handleSave() {
    if (!tailored) return
    setSaving(true)
    const resumeData = {
      full_name: '',
      email: '',
      headline: '',
      summary: tailored.summary,
      skills: tailored.highlightedSkills,
      experience: tailored.experience.map(e => ({
        company: e.company,
        title: e.title,
        start_date: e.start_date,
        end_date: e.end_date,
        description: e.tailoredDescription,
      })),
      education: [],
    }
    const res = await fetch('/api/resume-versions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: `${jobTitle} @ ${company}`,
        job_id: jobId,
        is_master: false,
        resume_data: resumeData,
        ats_keywords: tailored.atsKeywords,
      }),
    })
    const data = await res.json()
    if (res.ok) setSavedId(data.version.id)
    setSaving(false)
  }

  function handleOpenDesigner() {
    if (savedId) router.push(`/resume-versions/${savedId}`)
  }

  if (step === 'idle') {
    return (
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-6 flex items-center justify-between">
          <div>
            <p className="font-semibold">Tailor Your Resume for This Role</p>
            <p className="text-sm text-muted-foreground mt-1">
              AI rewrites your existing resume to match this job — no fabrication, only reframing what you already have.
            </p>
          </div>
          <Button onClick={() => runTailor()}>Tailor Resume</Button>
        </CardContent>
      </Card>
    )
  }

  if (step === 'clarifying') {
    return (
      <Card>
        <CardHeader>
          <CardTitle>More Context Needed</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-md bg-yellow-50 border border-yellow-200 p-4">
            <p className="text-sm text-yellow-800 whitespace-pre-wrap">{clarifyPrompt}</p>
          </div>
          <Textarea
            className="min-h-36"
            placeholder="Paste recruiter notes, company website copy, LinkedIn job details, or anything that fills in the gaps..."
            value={extraContext}
            onChange={e => setExtraContext(e.target.value)}
          />
          <div className="flex gap-2">
            <Button onClick={() => runTailor(extraContext)} disabled={!extraContext.trim()}>
              Generate Tailored Resume
            </Button>
            <Button variant="outline" onClick={() => runTailor('')}>
              Skip — Use What&apos;s Available
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (step === 'loading') {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32" />
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
        <p className="text-sm text-center text-muted-foreground">Tailoring your resume for {jobTitle} at {company}...</p>
      </div>
    )
  }

  if (!tailored) return null

  return (
    <div className="space-y-6">
      {/* Actions */}
      <div className="flex gap-2 flex-wrap items-center">
        {!savedId ? (
          <Button onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save Version'}
          </Button>
        ) : (
          <Button onClick={handleOpenDesigner}>
            Open in Designer
          </Button>
        )}
        <Button onClick={handleCopy} variant="outline">
          {copied ? 'Copied!' : 'Copy Plain Text'}
        </Button>
        <Button variant="ghost" onClick={() => { setStep('idle'); setTailored(null); setSavedId(null) }}>
          Start Over
        </Button>
        {savedId && (
          <span className="text-sm text-green-600 font-medium">✓ Saved</span>
        )}
      </div>

      {/* ATS Keywords */}
      <Card>
        <CardHeader><CardTitle className="text-base">ATS Keywords to Include</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {tailored.atsKeywords.map(kw => (
            <Badge key={kw} variant="secondary">{kw}</Badge>
          ))}
        </CardContent>
      </Card>

      {/* What not to change */}
      <Card>
        <CardHeader><CardTitle className="text-base text-green-700">Already Strong — Keep As-Is</CardTitle></CardHeader>
        <CardContent className="space-y-1">
          {tailored.doNotChange.map((d, i) => (
            <p key={i} className="text-sm text-muted-foreground">✓ {d}</p>
          ))}
        </CardContent>
      </Card>

      {/* Summary */}
      <Card>
        <CardHeader><CardTitle className="text-base">Tailored Summary</CardTitle></CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{tailored.summary}</p>
        </CardContent>
      </Card>

      {/* Skills */}
      <Card>
        <CardHeader><CardTitle className="text-base">Skills (Reordered for This Role)</CardTitle></CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{tailored.highlightedSkills.join(' • ')}</p>
        </CardContent>
      </Card>

      {/* Experience rewrites */}
      <div className="space-y-4">
        <h3 className="font-semibold">Experience Rewrites</h3>
        {tailored.experience.map((exp, i) => (
          <Card key={i}>
            <CardHeader>
              <CardTitle className="text-base">{exp.title} — {exp.company}</CardTitle>
              <p className="text-xs text-muted-foreground">{exp.start_date} – {exp.end_date || 'Present'}</p>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Original</p>
                <p className="text-sm text-muted-foreground line-through">{exp.originalDescription}</p>
              </div>
              <div>
                <p className="text-xs text-green-600 mb-1">Tailored</p>
                <p className="text-sm">{exp.tailoredDescription}</p>
              </div>
              <p className="text-xs text-blue-600 italic">Why: {exp.rationale}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Full plain text */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Full Tailored Resume (Plain Text)</CardTitle>
            <Button size="sm" variant="outline" onClick={handleCopy}>
              {copied ? 'Copied!' : 'Copy'}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Textarea
            className="min-h-96 font-mono text-xs"
            value={tailored.plainText}
            onChange={e => setTailored(prev => prev ? { ...prev, plainText: e.target.value } : prev)}
          />
          <p className="text-xs text-muted-foreground mt-2">You can edit this directly before copying.</p>
        </CardContent>
      </Card>
    </div>
  )
}

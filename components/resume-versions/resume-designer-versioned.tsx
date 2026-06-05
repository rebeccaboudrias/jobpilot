'use client'

import { useState, Suspense } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ChevronLeft } from 'lucide-react'
import type { ResumeVersion } from '@/lib/types'
import type { ResumeData } from '@/components/resume-designer/resume-data'

type TemplateName = 'classic' | 'modern' | 'minimal'

const TEMPLATES: { name: TemplateName; label: string; description: string }[] = [
  { name: 'classic', label: 'Classic', description: 'Traditional serif layout' },
  { name: 'modern', label: 'Modern', description: 'Two-column with dark sidebar' },
  { name: 'minimal', label: 'Minimal', description: 'Clean and airy' },
]

const PDFDownloadLink = dynamic(
  () => import('@react-pdf/renderer').then(m => m.PDFDownloadLink),
  { ssr: false }
)
const ClassicPDF = dynamic(() => import('@/components/resume-designer/pdf-templates').then(m => m.ClassicPDF), { ssr: false })
const ModernPDF = dynamic(() => import('@/components/resume-designer/pdf-templates').then(m => m.ModernPDF), { ssr: false })
const MinimalPDF = dynamic(() => import('@/components/resume-designer/pdf-templates').then(m => m.MinimalPDF), { ssr: false })

const PDF_COMPONENTS = { classic: ClassicPDF, modern: ModernPDF, minimal: MinimalPDF }

interface Props {
  version: ResumeVersion
  resumeData: ResumeData
}

export function ResumeDesignerVersioned({ version, resumeData }: Props) {
  const [selected, setSelected] = useState<TemplateName>('classic')
  const [copied, setCopied] = useState(false)

  const PDFComponent = PDF_COMPONENTS[selected]

  const fileName = version.name.replace(/[^a-z0-9]/gi, '-').toLowerCase()

  function handleCopy() {
    const lines: string[] = [
      resumeData.full_name.toUpperCase(),
      resumeData.headline,
      resumeData.email,
      '',
      'SUMMARY', '-------', resumeData.summary, '',
      'SKILLS', '------', resumeData.skills.join(' • '), '',
      'EXPERIENCE', '----------',
      ...resumeData.experience.flatMap(e => [
        `${e.title} | ${e.company} | ${e.start_date} – ${e.end_date || 'Present'}`,
        e.description, '',
      ]),
    ]
    navigator.clipboard.writeText(lines.join('\n'))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 p-6">
      <div className="flex items-center gap-3">
        <Link href="/resume-versions" className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors">
          <ChevronLeft className="h-4 w-4" /> Back
        </Link>
        <div>
          <h1 className="text-xl font-bold">{version.name}</h1>
          <div className="flex items-center gap-2 mt-0.5">
            {version.is_master && <Badge>Master</Badge>}
            {version.job && (
              <Link href={`/jobs/${version.job_id}`} className="text-xs text-muted-foreground hover:underline">
                {version.job.title} @ {version.job.company}
              </Link>
            )}
          </div>
        </div>
      </div>

      {version.ats_keywords?.length > 0 && (
        <div className="flex flex-wrap gap-1">
          <span className="text-xs text-muted-foreground mr-1">ATS keywords:</span>
          {version.ats_keywords.map(kw => (
            <Badge key={kw} variant="secondary" className="text-xs">{kw}</Badge>
          ))}
        </div>
      )}

      <Card>
        <CardHeader><CardTitle>Choose Template</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            {TEMPLATES.map(t => (
              <button
                key={t.name}
                onClick={() => setSelected(t.name)}
                className={`rounded-lg border-2 p-3 text-left transition-colors ${
                  selected === t.name
                    ? 'border-primary bg-primary/5'
                    : 'border-muted hover:border-muted-foreground/40'
                }`}
              >
                <p className="text-sm font-semibold">{t.label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{t.description}</p>
              </button>
            ))}
          </div>

          <div className="flex gap-2 flex-wrap">
            <Suspense fallback={<Button disabled size="sm">Loading PDF...</Button>}>
              <PDFDownloadLink
                document={<PDFComponent data={resumeData} />}
                fileName={`${fileName}-${selected}.pdf`}
              >
                {({ loading }) => (
                  <Button size="sm" disabled={loading}>
                    {loading ? 'Preparing PDF...' : 'Download PDF'}
                  </Button>
                )}
              </PDFDownloadLink>
            </Suspense>
            <Button size="sm" variant="outline" onClick={handleCopy}>
              {copied ? 'Copied!' : 'Copy as Plain Text'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

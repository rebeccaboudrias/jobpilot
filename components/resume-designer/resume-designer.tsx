'use client'

import { useEffect, useState, Suspense } from 'react'
import dynamic from 'next/dynamic'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { profileToResumeData, resumeToPlainText } from './resume-data'
import type { ResumeData } from './resume-data'
import type { Profile } from '@/lib/types'

type TemplateName = 'classic' | 'modern' | 'minimal'

const TEMPLATES: { name: TemplateName; label: string; description: string }[] = [
  { name: 'classic', label: 'Classic', description: 'Traditional serif layout, ideal for finance and law' },
  { name: 'modern', label: 'Modern', description: 'Two-column with dark sidebar, great for tech and design' },
  { name: 'minimal', label: 'Minimal', description: 'Clean and airy, works for any industry' },
]

const PDFDownloadLink = dynamic(
  () => import('@react-pdf/renderer').then(m => m.PDFDownloadLink),
  { ssr: false }
)

const ClassicPDF = dynamic(
  () => import('./pdf-templates').then(m => m.ClassicPDF),
  { ssr: false }
)

const ModernPDF = dynamic(
  () => import('./pdf-templates').then(m => m.ModernPDF),
  { ssr: false }
)

const MinimalPDF = dynamic(
  () => import('./pdf-templates').then(m => m.MinimalPDF),
  { ssr: false }
)

const PDF_COMPONENTS = {
  classic: ClassicPDF,
  modern: ModernPDF,
  minimal: MinimalPDF,
}

interface ResumeDesignerProps {
  fileName: string
}

export function ResumeDesigner({ fileName }: ResumeDesignerProps) {
  const supabase = createClient()
  const [profile, setProfile] = useState<Partial<Profile> | null>(null)
  const [selected, setSelected] = useState<TemplateName>('classic')
  const [copied, setCopied] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadProfile() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase.from('profiles').select('*').eq('user_id', user.id).single()
      setProfile(data)
      setLoading(false)
    }
    loadProfile()
  }, [])

  function handleCopyText() {
    if (!profile) return
    const text = resumeToPlainText(profileToResumeData(profile))
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (loading) return <p className="text-sm text-muted-foreground">Loading profile...</p>
  if (!profile?.full_name) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-sm text-muted-foreground">
            Complete your <a href="/profile" className="text-primary underline">profile</a> to use the Resume Designer.
          </p>
        </CardContent>
      </Card>
    )
  }

  const resumeData: ResumeData = profileToResumeData(profile)
  const PDFComponent = PDF_COMPONENTS[selected]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Resume Designer</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Template picker */}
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

        {/* Actions */}
        <div className="flex gap-2 flex-wrap">
          <Suspense fallback={<Button disabled size="sm">Loading PDF...</Button>}>
            <PDFDownloadLink
              document={<PDFComponent data={resumeData} />}
              fileName={`${fileName}-${selected}.pdf`}
            >
              {({ loading: pdfLoading }) => (
                <Button size="sm" disabled={pdfLoading}>
                  {pdfLoading ? 'Preparing PDF...' : 'Download PDF'}
                </Button>
              )}
            </PDFDownloadLink>
          </Suspense>
          <Button size="sm" variant="outline" onClick={handleCopyText}>
            {copied ? 'Copied!' : 'Copy as Plain Text'}
          </Button>
        </div>

        <p className="text-xs text-muted-foreground">
          Resume is populated from your <a href="/profile" className="underline">profile</a>. Update your profile to reflect changes here.
        </p>
      </CardContent>
    </Card>
  )
}

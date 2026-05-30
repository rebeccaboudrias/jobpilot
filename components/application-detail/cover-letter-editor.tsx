'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface CoverLetterEditorProps {
  applicationId: string
  initialCoverLetter: string | null
}

export function CoverLetterEditor({ applicationId, initialCoverLetter }: CoverLetterEditorProps) {
  const supabase = createClient()
  const [coverLetter, setCoverLetter] = useState(initialCoverLetter || '')
  const [generating, setGenerating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  async function handleGenerate() {
    setGenerating(true)
    setMessage(null)
    const res = await fetch('/api/ai/generate-cover-letter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ applicationId }),
    })
    const data = await res.json()
    if (res.ok) {
      setCoverLetter(data.coverLetter)
      setMessage('Cover letter generated!')
    } else {
      setMessage(data.error || 'Generation failed')
    }
    setGenerating(false)
  }

  async function handleSave() {
    setSaving(true)
    await supabase.from('applications').update({ cover_letter: coverLetter }).eq('id', applicationId)
    setMessage('Saved!')
    setSaving(false)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Cover Letter</CardTitle>
          <Button size="sm" onClick={handleGenerate} disabled={generating}>
            {generating ? 'Generating...' : 'Generate with AI'}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {message && <p className="text-sm text-green-600">{message}</p>}
        <Textarea
          className="min-h-64 font-mono text-sm"
          value={coverLetter}
          onChange={e => setCoverLetter(e.target.value)}
          placeholder="Your cover letter will appear here..."
        />
        <Button size="sm" variant="outline" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save'}
        </Button>
      </CardContent>
    </Card>
  )
}

'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { Profile } from '@/lib/types'

interface ResumeUploaderProps {
  onParsed: (data: Partial<Profile>) => void
}

export function ResumeUploader({ onParsed }: ResumeUploaderProps) {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleParse() {
    if (!text.trim()) return
    setLoading(true)
    setError(null)

    const res = await fetch('/api/ai/parse-resume', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resumeText: text }),
    })

    const data = await res.json()
    if (!res.ok) {
      setError(data.error || 'Failed to parse resume')
      setLoading(false)
      return
    }

    onParsed(data.profile)
    setText('')
    setLoading(false)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Import Resume</CardTitle>
        <CardDescription>Paste your resume text and AI will auto-populate your profile</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="space-y-2">
          <Label htmlFor="resume-text">Resume Text</Label>
          <Textarea
            id="resume-text"
            placeholder="Paste your resume text here..."
            className="min-h-40"
            value={text}
            onChange={e => setText(e.target.value)}
          />
        </div>
        <Button onClick={handleParse} disabled={loading || !text.trim()}>
          {loading ? 'Auto-filling...' : 'Autofill from Resume Text'}
        </Button>
      </CardContent>
    </Card>
  )
}

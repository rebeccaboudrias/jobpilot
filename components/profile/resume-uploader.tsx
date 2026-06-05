'use client'

import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Upload } from 'lucide-react'
import type { Profile } from '@/lib/types'

interface ResumeUploaderProps {
  onParsed: (data: Partial<Profile>) => void
}

async function extractTextFromFile(file: File): Promise<string> {
  // For plain text files, read directly
  if (file.type === 'text/plain') {
    return file.text()
  }
  // For PDF and DOCX, send to server for extraction
  const form = new FormData()
  form.append('file', file)
  const res = await fetch('/api/ai/extract-resume-text', { method: 'POST', body: form })
  if (!res.ok) throw new Error('Could not extract text from file')
  const data = await res.json()
  return data.text as string
}

export function ResumeUploader({ onParsed }: ResumeUploaderProps) {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setError(null)
    setFileName(file.name)
    setLoading(true)
    try {
      const extracted = await extractTextFromFile(file)
      setText(extracted)
    } catch {
      setError('Could not read file — try pasting the text instead.')
      setFileName(null)
    } finally {
      setLoading(false)
    }
  }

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
    setFileName(null)
    setLoading(false)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Import Resume</CardTitle>
        <CardDescription>Upload a file or paste your resume text — AI will auto-populate your profile</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && <p className="text-sm text-red-600">{error}</p>}

        {/* File upload */}
        <div
          className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-6 flex flex-col items-center gap-2 cursor-pointer hover:border-muted-foreground/60 transition-colors"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="h-6 w-6 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            {fileName ? fileName : 'Click to upload PDF, DOCX, or TXT'}
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        <div className="relative flex items-center gap-2">
          <div className="flex-1 border-t" />
          <span className="text-xs text-muted-foreground">or paste text</span>
          <div className="flex-1 border-t" />
        </div>

        {/* Text paste */}
        <div className="space-y-2">
          <Label htmlFor="resume-text">Resume Text</Label>
          <Textarea
            id="resume-text"
            placeholder="Paste your resume text here..."
            className="min-h-40"
            value={text}
            onChange={e => { setText(e.target.value); setFileName(null) }}
          />
        </div>

        <Button onClick={handleParse} disabled={loading || !text.trim()}>
          {loading ? 'Processing...' : 'Save to Profile'}
        </Button>
      </CardContent>
    </Card>
  )
}

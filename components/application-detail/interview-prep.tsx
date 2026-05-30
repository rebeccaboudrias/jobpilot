'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { InterviewPrepGuide } from '@/lib/types'

interface InterviewPrepProps {
  applicationId: string
}

export function InterviewPrep({ applicationId }: InterviewPrepProps) {
  const [guide, setGuide] = useState<InterviewPrepGuide | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleGenerate() {
    setLoading(true)
    setError(null)
    const res = await fetch('/api/ai/interview-prep', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ applicationId }),
    })
    const data = await res.json()
    if (res.ok) {
      setGuide(data.guide)
    } else {
      setError(data.error || 'Generation failed')
    }
    setLoading(false)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Interview Prep</CardTitle>
          <Button size="sm" onClick={handleGenerate} disabled={loading}>
            {loading ? 'Generating...' : guide ? 'Regenerate' : 'Generate Guide'}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
        {!guide ? (
          <p className="text-sm text-muted-foreground">
            Generate an AI-powered interview prep guide with behavioral, technical, and culture-fit questions tailored to this role.
          </p>
        ) : (
          <Tabs defaultValue="behavioral">
            <TabsList>
              <TabsTrigger value="behavioral">Behavioral</TabsTrigger>
              <TabsTrigger value="technical">Technical</TabsTrigger>
              <TabsTrigger value="culture_fit">Culture Fit</TabsTrigger>
            </TabsList>
            {(['behavioral', 'technical', 'culture_fit'] as const).map(category => (
              <TabsContent key={category} value={category} className="space-y-4 mt-4">
                {guide[category].map((item, i) => (
                  <div key={i} className="space-y-1">
                    <p className="font-medium text-sm">{item.question}</p>
                    <p className="text-sm text-muted-foreground">{item.guidance}</p>
                  </div>
                ))}
              </TabsContent>
            ))}
          </Tabs>
        )}
      </CardContent>
    </Card>
  )
}

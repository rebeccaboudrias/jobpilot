'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { ATSReviewResult, ATSIssue } from '@/app/api/ai/ats-review/route'

function IssueTypeColor(type: ATSIssue['type']) {
  return type === 'error' ? 'destructive' :
         type === 'warning' ? 'secondary' : 'outline'
}

function ScoreColor(score: number) {
  return score >= 80 ? 'text-green-600' :
         score >= 60 ? 'text-yellow-600' : 'text-red-600'
}

export function ATSReview() {
  const [review, setReview] = useState<ATSReviewResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleReview() {
    setLoading(true)
    setError(null)
    const res = await fetch('/api/ai/ats-review', { method: 'POST' })
    const data = await res.json()
    if (res.ok) {
      setReview(data.review)
    } else {
      setError(data.error || 'Review failed')
    }
    setLoading(false)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>ATS Resume Review</CardTitle>
            <CardDescription>AI analysis of your resume's compatibility with Applicant Tracking Systems</CardDescription>
          </div>
          <Button onClick={handleReview} disabled={loading}>
            {loading ? 'Analyzing...' : review ? 'Re-analyze' : 'Analyze Resume'}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
        {!review ? (
          <p className="text-sm text-muted-foreground">
            Save your profile first, then run an ATS review to get actionable feedback on keyword density, bullet strength, and formatting issues.
          </p>
        ) : (
          <div className="space-y-6">
            {/* Score */}
            <div className="flex items-center gap-4">
              <div className={`text-5xl font-bold ${ScoreColor(review.score)}`}>
                {review.score}
              </div>
              <div>
                <p className="text-sm font-medium">ATS Score</p>
                <p className="text-sm text-muted-foreground">{review.summary}</p>
              </div>
            </div>

            {/* Issues */}
            <div>
              <h3 className="text-sm font-semibold mb-3">Issues Found</h3>
              <div className="space-y-3">
                {review.issues.map((issue, i) => (
                  <div key={i} className="rounded-lg border p-3 space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant={IssueTypeColor(issue.type)} className="capitalize text-xs">
                        {issue.type}
                      </Badge>
                      <span className="text-xs text-muted-foreground">{issue.section}</span>
                    </div>
                    <p className="text-sm font-medium">{issue.issue}</p>
                    <p className="text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">Fix: </span>
                      {issue.fix}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Improved bullets */}
            {review.improvedBullets.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold mb-3">Suggested Bullet Rewrites</h3>
                <div className="space-y-3">
                  {review.improvedBullets.map((bullet, i) => (
                    <div key={i} className="rounded-lg border p-3 space-y-2">
                      <div>
                        <p className="text-xs text-muted-foreground mb-0.5">Original</p>
                        <p className="text-sm line-through text-muted-foreground">{bullet.original}</p>
                      </div>
                      <div>
                        <p className="text-xs text-green-600 mb-0.5">Improved</p>
                        <p className="text-sm text-green-800">{bullet.improved}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

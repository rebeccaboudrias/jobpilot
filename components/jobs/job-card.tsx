'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { MatchScoreBadge } from './match-score-badge'
import { MapPin, Building2, ExternalLink } from 'lucide-react'
import type { Job, JobStatus } from '@/lib/types'

interface JobCardProps {
  job: Job
  onStatusChange: (jobId: string, status: JobStatus) => void
}

export function JobCard({ job, onStatusChange }: JobCardProps) {
  const supabase = createClient()
  const [loading, setLoading] = useState(false)

  async function updateStatus(status: JobStatus) {
    setLoading(true)
    await supabase.from('jobs').update({ status }).eq('id', job.id)
    onStatusChange(job.id, status)
    setLoading(false)
  }

  async function handleApply() {
    setLoading(true)
    await supabase.from('jobs').update({ status: 'applied' }).eq('id', job.id)
    await supabase.from('applications').insert({
      user_id: job.user_id,
      job_id: job.id,
      status: 'draft',
    })
    onStatusChange(job.id, 'applied')
    setLoading(false)
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold text-base">{job.title}</h3>
            <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Building2 className="h-3 w-3" />{job.company}
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />{job.remote ? 'Remote' : job.location}
              </span>
            </div>
          </div>
          <MatchScoreBadge score={job.match_score} />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground line-clamp-3">{job.description}</p>
        {job.salary_range && (
          <p className="text-sm font-medium">{job.salary_range}</p>
        )}
        <div className="flex flex-wrap gap-1">
          {job.match_reasons.slice(0, 3).map(reason => (
            <Badge key={reason} variant="secondary" className="text-xs">{reason}</Badge>
          ))}
        </div>
        {job.status === 'new' || job.status === 'saved' ? (
          <div className="flex gap-2 pt-1 flex-wrap">
            <Link href={`/jobs/${job.id}`}>
              <Button size="sm" variant="outline">View Analysis</Button>
            </Link>
            <Button size="sm" onClick={handleApply} disabled={loading}>Apply</Button>
            {job.status === 'new' && (
              <Button size="sm" variant="ghost" onClick={() => updateStatus('saved')} disabled={loading}>Save</Button>
            )}
            <Button size="sm" variant="ghost" onClick={() => updateStatus('ignored')} disabled={loading}>Ignore</Button>
            {job.url && (
              <a href={job.url} target="_blank" rel="noopener noreferrer">
                <Button size="sm" variant="ghost" type="button">
                  <ExternalLink className="h-3 w-3" />
                </Button>
              </a>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="capitalize">{job.status}</Badge>
            <Link href={`/jobs/${job.id}`}>
              <Button size="sm" variant="ghost">View Analysis</Button>
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

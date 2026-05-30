import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { MatchScoreBadge } from '@/components/jobs/match-score-badge'
import type { Job } from '@/lib/types'

interface RecentJobsProps {
  jobs: Job[]
}

export function RecentJobs({ jobs }: RecentJobsProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Recent Job Matches</CardTitle>
          <Link href="/jobs" className="text-sm text-primary underline">View all</Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {jobs.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No jobs yet. <Link href="/jobs" className="text-primary underline">Discover jobs</Link> to get started.
          </p>
        ) : jobs.map(job => (
          <div key={job.id} className="flex items-center justify-between py-2 border-b last:border-0">
            <div>
              <p className="text-sm font-medium">{job.title}</p>
              <p className="text-xs text-muted-foreground">{job.company}</p>
            </div>
            <MatchScoreBadge score={job.match_score} />
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

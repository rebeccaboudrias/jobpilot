'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { JobCard } from '@/components/jobs/job-card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Skeleton } from '@/components/ui/skeleton'
import type { Job, JobStatus } from '@/lib/types'

type Filter = 'all' | 'new' | 'saved' | 'applied' | 'ignored'

export default function JobsPage() {
  const supabase = createClient()
  const [jobs, setJobs] = useState<Job[]>([])
  const [filter, setFilter] = useState<Filter>('new')
  const [loading, setLoading] = useState(true)
  const [discovering, setDiscovering] = useState(false)

  useEffect(() => {
    loadJobs()
  }, [filter])

  async function loadJobs() {
    setLoading(true)
    const query = supabase.from('jobs').select('*').order('match_score', { ascending: false })
    if (filter !== 'all') query.eq('status', filter)
    const { data } = await query
    setJobs(data || [])
    setLoading(false)
  }

  async function handleDiscover() {
    setDiscovering(true)
    await fetch('/api/ai/discover-jobs', { method: 'POST' })
    await loadJobs()
    setDiscovering(false)
  }

  function handleStatusChange(jobId: string, status: JobStatus) {
    setJobs(prev => prev.map(j => j.id === jobId ? { ...j, status } : j))
  }

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Job Board</h1>
          <p className="text-muted-foreground">AI-discovered jobs matched to your profile</p>
        </div>
        <Button onClick={handleDiscover} disabled={discovering}>
          {discovering ? 'Discovering...' : 'Discover New Jobs'}
        </Button>
      </div>
      <Tabs value={filter} onValueChange={v => setFilter(v as Filter)}>
        <TabsList>
          <TabsTrigger value="new">New</TabsTrigger>
          <TabsTrigger value="saved">Saved</TabsTrigger>
          <TabsTrigger value="applied">Applied</TabsTrigger>
          <TabsTrigger value="ignored">Ignored</TabsTrigger>
          <TabsTrigger value="all">All</TabsTrigger>
        </TabsList>
      </Tabs>
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-64" />)}
        </div>
      ) : jobs.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <p>No jobs here yet.</p>
          {filter === 'new' && (
            <Button variant="outline" className="mt-4" onClick={handleDiscover} disabled={discovering}>
              {discovering ? 'Discovering...' : 'Discover Jobs'}
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {jobs.map(job => (
            <JobCard key={job.id} job={job} onStatusChange={handleStatusChange} />
          ))}
        </div>
      )}
    </div>
  )
}

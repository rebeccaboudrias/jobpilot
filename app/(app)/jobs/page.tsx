'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { JobCard } from '@/components/jobs/job-card'
import { JobBoardSelector, SEARCHABLE_BOARDS, type SearchableBoard } from '@/components/jobs/job-board-selector'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { Job, JobStatus } from '@/lib/types'

type Filter = 'all' | 'new' | 'saved' | 'applied' | 'ignored'

export default function JobsPage() {
  const supabase = createClient()
  const [jobs, setJobs] = useState<Job[]>([])
  const [filter, setFilter] = useState<Filter>('new')
  const [search, setSearch] = useState('')
  const [location, setLocation] = useState('all')
  const [minScore, setMinScore] = useState(0)
  const [loading, setLoading] = useState(true)
  const [searching, setSearching] = useState(false)
  const [searchMessage, setSearchMessage] = useState<string | null>(null)
  const [selectedBoards, setSelectedBoards] = useState<SearchableBoard[]>([...SEARCHABLE_BOARDS])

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

  async function handleSearch() {
    setSearching(true)
    setSearchMessage(null)
    const res = await fetch('/api/jobs/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ boards: selectedBoards }),
    })
    const data = await res.json()
    if (!res.ok) {
      setSearchMessage(data.error || 'Search failed')
    } else {
      setSearchMessage(`Found ${data.count} new matches`)
      setFilter('new')
      await loadJobs()
    }
    setSearching(false)
  }

  function handleStatusChange(jobId: string, status: JobStatus) {
    setJobs(prev => prev.map(j => j.id === jobId ? { ...j, status } : j))
  }

  const filtered = jobs.filter(job => {
    const matchesSearch = !search ||
      job.title.toLowerCase().includes(search.toLowerCase()) ||
      job.company.toLowerCase().includes(search.toLowerCase())
    const matchesLocation = location === 'all' ||
      (location === 'remote' && job.remote) ||
      job.location.toLowerCase().includes(location.toLowerCase())
    const matchesScore = job.match_score >= minScore
    return matchesSearch && matchesLocation && matchesScore
  })

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Job Board</h1>
          <p className="text-muted-foreground">Real listings from Remotive, RemoteOK, We Work Remotely — scored for your profile</p>
        </div>
        <div className="flex items-center gap-3">
          {searchMessage && <p className="text-sm text-muted-foreground">{searchMessage}</p>}
          <Button onClick={handleSearch} disabled={searching}>
            {searching ? 'Searching...' : 'Search New Jobs'}
          </Button>
        </div>
      </div>

      <JobBoardSelector selected={selectedBoards} onChange={setSelectedBoards} />

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <Input
          placeholder="Search by title or company..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="max-w-64"
        />
        <Select value={location} onValueChange={v => setLocation(v ?? 'all')}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Location" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Locations</SelectItem>
            <SelectItem value="remote">Remote Only</SelectItem>
            <SelectItem value="united states">United States</SelectItem>
            <SelectItem value="new york">New York</SelectItem>
            <SelectItem value="san francisco">San Francisco</SelectItem>
            <SelectItem value="austin">Austin</SelectItem>
          </SelectContent>
        </Select>
        <Select value={String(minScore)} onValueChange={v => setMinScore(Number(v))}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Min Match Score" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="0">Any Match Score</SelectItem>
            <SelectItem value="50">50%+ Match</SelectItem>
            <SelectItem value="70">70%+ Match</SelectItem>
            <SelectItem value="80">80%+ Match</SelectItem>
            <SelectItem value="90">90%+ Match</SelectItem>
          </SelectContent>
        </Select>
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
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <p>{jobs.length === 0 ? 'No jobs here yet.' : 'No jobs match your filters.'}</p>
          {filter === 'new' && jobs.length === 0 && (
            <Button variant="outline" className="mt-4" onClick={handleSearch} disabled={searching}>
              {searching ? 'Searching...' : 'Search Jobs'}
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(job => (
            <JobCard key={job.id} job={job} onStatusChange={handleStatusChange} />
          ))}
        </div>
      )}
    </div>
  )
}

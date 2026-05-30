import { createClient } from '@/lib/supabase/server'
import { StatsCards } from '@/components/dashboard/stats-cards'
import { RecentJobs } from '@/components/dashboard/recent-jobs'
import type { Job } from '@/lib/types'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [
    { count: totalJobs },
    { count: totalApplications },
    { count: activeApplications },
    { count: offers },
    { data: recentJobs },
  ] = await Promise.all([
    supabase.from('jobs').select('*', { count: 'exact', head: true }).eq('user_id', user!.id),
    supabase.from('applications').select('*', { count: 'exact', head: true }).eq('user_id', user!.id),
    supabase.from('applications').select('*', { count: 'exact', head: true })
      .eq('user_id', user!.id)
      .in('status', ['applied', 'screening', 'interviewing']),
    supabase.from('applications').select('*', { count: 'exact', head: true })
      .eq('user_id', user!.id).eq('status', 'offer'),
    supabase.from('jobs').select('*').eq('user_id', user!.id)
      .order('created_at', { ascending: false }).limit(5),
  ])

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Your job search at a glance</p>
      </div>
      <StatsCards
        totalJobs={totalJobs || 0}
        totalApplications={totalApplications || 0}
        activeApplications={activeApplications || 0}
        offers={offers || 0}
      />
      <div className="max-w-lg">
        <RecentJobs jobs={(recentJobs || []) as Job[]} />
      </div>
    </div>
  )
}

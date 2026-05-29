import { createClient } from '@/lib/supabase/server'
import { KanbanBoard } from '@/components/applications/kanban-board'
import type { Application } from '@/lib/types'

export default async function ApplicationsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: applications } = await supabase
    .from('applications')
    .select('*, job:jobs(*)')
    .eq('user_id', user!.id)
    .order('created_at', { ascending: false })

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Applications</h1>
        <p className="text-muted-foreground">Track your job applications through the pipeline</p>
      </div>
      <KanbanBoard applications={(applications || []) as Application[]} />
    </div>
  )
}

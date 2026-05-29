import { KanbanColumn } from './kanban-column'
import type { Application, ApplicationStatus } from '@/lib/types'

const STATUSES: ApplicationStatus[] = [
  'draft', 'applied', 'screening', 'interviewing', 'offer', 'rejected', 'withdrawn'
]

interface KanbanBoardProps {
  applications: Application[]
}

export function KanbanBoard({ applications }: KanbanBoardProps) {
  const grouped = STATUSES.reduce((acc, status) => {
    acc[status] = applications.filter(a => a.status === status)
    return acc
  }, {} as Record<ApplicationStatus, Application[]>)

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {STATUSES.map(status => (
        <KanbanColumn key={status} status={status} applications={grouped[status]} />
      ))}
    </div>
  )
}

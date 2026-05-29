import { ApplicationCard } from './application-card'
import type { Application, ApplicationStatus } from '@/lib/types'

const STATUS_LABELS: Record<ApplicationStatus, string> = {
  draft: 'Draft',
  applied: 'Applied',
  screening: 'Screening',
  interviewing: 'Interviewing',
  offer: 'Offer',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
}

const STATUS_COLORS: Record<ApplicationStatus, string> = {
  draft: 'bg-gray-100',
  applied: 'bg-blue-50',
  screening: 'bg-purple-50',
  interviewing: 'bg-yellow-50',
  offer: 'bg-green-50',
  rejected: 'bg-red-50',
  withdrawn: 'bg-gray-50',
}

interface KanbanColumnProps {
  status: ApplicationStatus
  applications: Application[]
}

export function KanbanColumn({ status, applications }: KanbanColumnProps) {
  return (
    <div className={`rounded-lg p-3 min-w-52 ${STATUS_COLORS[status]}`}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold">{STATUS_LABELS[status]}</h3>
        <span className="text-xs bg-white rounded-full px-2 py-0.5 font-medium">
          {applications.length}
        </span>
      </div>
      <div className="space-y-2">
        {applications.map(app => (
          <ApplicationCard key={app.id} application={app} />
        ))}
      </div>
    </div>
  )
}

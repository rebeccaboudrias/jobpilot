import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Building2, Calendar } from 'lucide-react'
import type { Application } from '@/lib/types'

interface ApplicationCardProps {
  application: Application
}

export function ApplicationCard({ application }: ApplicationCardProps) {
  const job = application.job

  return (
    <Link href={`/applications/${application.id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer">
        <CardContent className="p-4 space-y-2">
          <p className="font-medium text-sm line-clamp-1">{job?.title || 'Unknown position'}</p>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Building2 className="h-3 w-3" />
            {job?.company || '—'}
          </div>
          {application.applied_at && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground" suppressHydrationWarning>
              <Calendar className="h-3 w-3" />
              Applied {new Date(application.applied_at).toLocaleDateString()}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  )
}

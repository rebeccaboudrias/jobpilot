import { ExternalLink } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const BOARDS = [
  { label: 'LinkedIn', url: 'https://www.linkedin.com/jobs/' },
  { label: 'We Work Remotely', url: 'https://weworkremotely.com/' },
  { label: 'RemoteOK', url: 'https://remoteok.com/' },
  { label: 'Remotive', url: 'https://remotive.com/' },
  { label: 'Dynamite Jobs', url: 'https://dynamitejobs.com/' },
  { label: 'FlexJobs', url: 'https://www.flexjobs.com/' },
  { label: 'Remote Rocketship', url: 'https://www.remoterocketship.com/' },
  { label: 'Tech Jobs for Good', url: 'https://techjobsforgood.com/' },
  { label: 'Himalayas', url: 'https://himalayas.app/' },
  { label: 'Working Nomads', url: 'https://www.workingnomads.com/jobs' },
  { label: 'Jobgether', url: 'https://jobgether.com/' },
  { label: 'Wellfound', url: 'https://wellfound.com/jobs' },
  { label: 'Idealist', url: 'https://www.idealist.org/' },
  { label: 'Indeed', url: 'https://www.indeed.com/' },
  { label: 'Glassdoor', url: 'https://www.glassdoor.com/Job/index.htm' },
]

export function JobBoardLinks() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Browse Job Boards</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {BOARDS.map(board => (
            <a
              key={board.label}
              href={board.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-md border hover:bg-muted transition-colors"
            >
              {board.label}
              <ExternalLink className="h-3 w-3 text-muted-foreground" />
            </a>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

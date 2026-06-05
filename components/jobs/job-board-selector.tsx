'use client'

import { ExternalLink } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export const SEARCHABLE_BOARDS = ['Remotive', 'RemoteOK', 'We Work Remotely'] as const
export type SearchableBoard = typeof SEARCHABLE_BOARDS[number]

const BROWSE_BOARDS = [
  { label: 'LinkedIn', url: 'https://www.linkedin.com/jobs/' },
  { label: 'Dynamite Jobs', url: 'https://dynamitejobs.com/' },
  { label: 'FlexJobs', url: 'https://www.flexjobs.com/' },
  { label: 'Himalayas', url: 'https://himalayas.app/' },
  { label: 'Wellfound', url: 'https://wellfound.com/jobs' },
  { label: 'Indeed', url: 'https://www.indeed.com/' },
  { label: 'Glassdoor', url: 'https://www.glassdoor.com/Job/index.htm' },
  { label: 'Working Nomads', url: 'https://www.workingnomads.com/jobs' },
  { label: 'Idealist', url: 'https://www.idealist.org/' },
  { label: 'Tech Jobs for Good', url: 'https://techjobsforgood.com/' },
]

interface Props {
  selected: SearchableBoard[]
  onChange: (boards: SearchableBoard[]) => void
}

export function JobBoardSelector({ selected, onChange }: Props) {
  function toggle(board: SearchableBoard) {
    onChange(
      selected.includes(board)
        ? selected.filter(b => b !== board)
        : [...selected, board]
    )
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm">Job Boards</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Searchable boards */}
        <div>
          <p className="text-xs text-muted-foreground mb-2">Searched automatically — click to deselect</p>
          <div className="flex flex-wrap gap-2">
            {SEARCHABLE_BOARDS.map(board => (
              <button
                key={board}
                type="button"
                onClick={() => toggle(board)}
                className={`inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-md border font-medium transition-colors ${
                  selected.includes(board)
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-muted text-muted-foreground border-muted line-through'
                }`}
              >
                {board}
              </button>
            ))}
          </div>
        </div>

        {/* Browse-only boards */}
        <div>
          <p className="text-xs text-muted-foreground mb-2">Browse manually</p>
          <div className="flex flex-wrap gap-2">
            {BROWSE_BOARDS.map(board => (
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
        </div>
      </CardContent>
    </Card>
  )
}

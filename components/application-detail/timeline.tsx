'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Clock } from 'lucide-react'
import type { TimelineEvent } from '@/lib/types'

interface TimelineProps {
  applicationId: string
  initialEvents: TimelineEvent[]
}

export function Timeline({ applicationId, initialEvents }: TimelineProps) {
  const supabase = createClient()
  const [events, setEvents] = useState<TimelineEvent[]>(initialEvents)
  const [newEvent, setNewEvent] = useState('')
  const [adding, setAdding] = useState(false)

  async function handleAdd() {
    if (!newEvent.trim()) return
    setAdding(true)
    const event: TimelineEvent = {
      date: new Date().toISOString(),
      event: newEvent.trim(),
    }
    const updated = [event, ...events]
    await supabase.from('applications').update({ timeline: updated }).eq('id', applicationId)
    setEvents(updated)
    setNewEvent('')
    setAdding(false)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Timeline</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            placeholder="Add timeline event..."
            value={newEvent}
            onChange={e => setNewEvent(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAdd()}
          />
          <Button size="sm" onClick={handleAdd} disabled={adding}>Add</Button>
        </div>
        <div className="space-y-3">
          {events.map((event, i) => (
            <div key={i} className="flex gap-3 text-sm">
              <Clock className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
              <div>
                <p>{event.event}</p>
                <p className="text-xs text-muted-foreground" suppressHydrationWarning>
                  {new Date(event.date).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

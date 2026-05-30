import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Briefcase, Send, Users, Trophy } from 'lucide-react'

interface StatsCardsProps {
  totalJobs: number
  totalApplications: number
  activeApplications: number
  offers: number
}

export function StatsCards({ totalJobs, totalApplications, activeApplications, offers }: StatsCardsProps) {
  const stats = [
    { label: 'Jobs Discovered', value: totalJobs, icon: Briefcase },
    { label: 'Applications', value: totalApplications, icon: Send },
    { label: 'In Progress', value: activeApplications, icon: Users },
    { label: 'Offers', value: offers, icon: Trophy },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map(({ label, value, icon: Icon }) => (
        <Card key={label}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
            <Icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

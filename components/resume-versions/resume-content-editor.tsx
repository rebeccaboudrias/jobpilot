'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Profile, ExperienceEntry, EducationEntry } from '@/lib/types'

interface Props {
  profile: Profile
}

export function ResumeContentEditor({ profile }: Props) {
  const supabase = createClient()
  const router = useRouter()
  const [experience, setExperience] = useState<ExperienceEntry[]>(profile.experience || [])
  const [education, setEducation] = useState<EducationEntry[]>(profile.education || [])
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  function updateExp(i: number, patch: Partial<ExperienceEntry>) {
    setExperience(prev => prev.map((e, j) => j === i ? { ...e, ...patch } : e))
  }

  function updateEdu(i: number, patch: Partial<EducationEntry>) {
    setEducation(prev => prev.map((e, j) => j === i ? { ...e, ...patch } : e))
  }

  async function handleSave() {
    setSaving(true)
    setMessage(null)
    const { error } = await supabase
      .from('profiles')
      .update({ experience, education })
      .eq('user_id', profile.user_id)

    setSaving(false)
    if (error) { setMessage('Error: ' + error.message); return }
    setMessage('Saved!')
    router.refresh()
    setTimeout(() => setMessage(null), 3000)
  }

  return (
    <div className="space-y-6">
      {/* Experience */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base">Experience</CardTitle>
          <button
            type="button"
            className="text-sm text-primary hover:underline"
            onClick={() => setExperience(prev => [...prev, { company: '', title: '', start_date: '', end_date: null, description: '' }])}
          >
            + Add
          </button>
        </CardHeader>
        <CardContent className="space-y-4">
          {experience.length === 0 && (
            <p className="text-sm text-muted-foreground">No experience yet. Upload your resume or add manually.</p>
          )}
          {experience.map((exp, i) => (
            <div key={i} className="border rounded-lg p-4 space-y-3 relative">
              <button
                type="button"
                className="absolute top-3 right-3 text-xs text-muted-foreground hover:text-destructive"
                onClick={() => setExperience(prev => prev.filter((_, j) => j !== i))}
              >
                Remove
              </button>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">Job Title</Label>
                  <Input value={exp.title} onChange={e => updateExp(i, { title: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Company</Label>
                  <Input value={exp.company} onChange={e => updateExp(i, { company: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Start Date</Label>
                  <Input placeholder="e.g. Jan 2022" value={exp.start_date} onChange={e => updateExp(i, { start_date: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">End Date (blank = current)</Label>
                  <Input placeholder="e.g. Mar 2024" value={exp.end_date || ''} onChange={e => updateExp(i, { end_date: e.target.value || null })} />
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Description</Label>
                <Textarea className="min-h-20 text-sm" value={exp.description} onChange={e => updateExp(i, { description: e.target.value })} />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Education */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base">Education</CardTitle>
          <button
            type="button"
            className="text-sm text-primary hover:underline"
            onClick={() => setEducation(prev => [...prev, { school: '', degree: '', field: '', graduation_year: new Date().getFullYear() }])}
          >
            + Add
          </button>
        </CardHeader>
        <CardContent className="space-y-4">
          {education.length === 0 && (
            <p className="text-sm text-muted-foreground">No education yet. Upload your resume or add manually.</p>
          )}
          {education.map((edu, i) => (
            <div key={i} className="border rounded-lg p-4 space-y-3 relative">
              <button
                type="button"
                className="absolute top-3 right-3 text-xs text-muted-foreground hover:text-destructive"
                onClick={() => setEducation(prev => prev.filter((_, j) => j !== i))}
              >
                Remove
              </button>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">School</Label>
                  <Input value={edu.school} onChange={e => updateEdu(i, { school: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Graduation Year</Label>
                  <Input placeholder="e.g. 2021" value={edu.graduation_year || ''} onChange={e => updateEdu(i, { graduation_year: parseInt(e.target.value) || 0 })} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Degree</Label>
                  <Input placeholder="e.g. Bachelor of Science" value={edu.degree} onChange={e => updateEdu(i, { degree: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Field of Study</Label>
                  <Input placeholder="e.g. Computer Science" value={edu.field} onChange={e => updateEdu(i, { field: e.target.value })} />
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex items-center gap-3">
        <Button onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
        {message && <p className="text-sm text-green-600">{message}</p>}
      </div>
    </div>
  )
}

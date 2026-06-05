'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { ResumeUploader } from '@/components/profile/resume-uploader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Profile, ExperienceEntry, EducationEntry } from '@/lib/types'

interface Props {
  userId: string
}

type Step = 'upload' | 'review' | 'saved'

export function ResumeImporter({ userId }: Props) {
  const supabase = createClient()
  const router = useRouter()
  const [step, setStep] = useState<Step>('upload')
  const [saving, setSaving] = useState(false)

  const [fields, setFields] = useState({
    full_name: '',
    email: '',
    headline: '',
    summary: '',
    skills: '',
  })
  const [experience, setExperience] = useState<ExperienceEntry[]>([])
  const [education, setEducation] = useState<EducationEntry[]>([])

  function handleParsed(parsed: Partial<Profile>) {
    setFields({
      full_name: parsed.full_name || '',
      email: parsed.email || '',
      headline: parsed.headline || '',
      summary: parsed.summary || '',
      skills: (parsed.skills || []).join(', '),
    })
    setExperience(parsed.experience || [])
    setEducation(parsed.education || [])
    setStep('review')
  }

  function updateExp(i: number, patch: Partial<ExperienceEntry>) {
    setExperience(prev => prev.map((e, j) => j === i ? { ...e, ...patch } : e))
  }

  function updateEdu(i: number, patch: Partial<EducationEntry>) {
    setEducation(prev => prev.map((e, j) => j === i ? { ...e, ...patch } : e))
  }

  async function handleSave(asMaster: boolean) {
    setSaving(true)
    const skills = fields.skills.split(',').map(s => s.trim()).filter(Boolean)

    // Save to profile
    await supabase.from('profiles').update({
      full_name: fields.full_name,
      email: fields.email,
      headline: fields.headline,
      summary: fields.summary,
      skills,
      experience,
      education,
    }).eq('user_id', userId)

    // Optionally save as master resume version
    if (asMaster) {
      await supabase.from('resume_versions').insert({
        user_id: userId,
        name: 'Master Resume',
        job_id: null,
        is_master: true,
        resume_data: {
          full_name: fields.full_name,
          email: fields.email,
          headline: fields.headline,
          summary: fields.summary,
          skills,
          experience,
          education,
        },
        ats_keywords: [],
      })
    }

    setSaving(false)
    setStep('saved')
    router.refresh()
  }

  if (step === 'upload') {
    return <ResumeUploader onParsed={handleParsed} />
  }

  if (step === 'saved') {
    return (
      <Card className="border-green-200 bg-green-50">
        <CardContent className="p-4 flex items-center justify-between">
          <p className="text-sm text-green-700">✓ Resume saved to your profile and experience library.</p>
          <Button variant="outline" size="sm" onClick={() => setStep('upload')}>Upload Another</Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="p-4 text-sm text-blue-700">
          Review and edit the parsed content below before saving.
        </CardContent>
      </Card>

      {/* Basic info */}
      <Card>
        <CardHeader><CardTitle className="text-base">Basic Info</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">Full Name</Label>
              <Input value={fields.full_name} onChange={e => setFields(f => ({ ...f, full_name: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Email</Label>
              <Input value={fields.email} onChange={e => setFields(f => ({ ...f, email: e.target.value }))} />
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Headline</Label>
            <Input value={fields.headline} onChange={e => setFields(f => ({ ...f, headline: e.target.value }))} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Summary</Label>
            <Textarea className="min-h-24" value={fields.summary} onChange={e => setFields(f => ({ ...f, summary: e.target.value }))} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Skills (comma-separated)</Label>
            <Input value={fields.skills} onChange={e => setFields(f => ({ ...f, skills: e.target.value }))} />
          </div>
        </CardContent>
      </Card>

      {/* Experience */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base">Experience</CardTitle>
          <button type="button" className="text-sm text-primary hover:underline"
            onClick={() => setExperience(prev => [...prev, { company: '', title: '', start_date: '', end_date: null, description: '' }])}>
            + Add
          </button>
        </CardHeader>
        <CardContent className="space-y-4">
          {experience.map((exp, i) => (
            <div key={i} className="border rounded-lg p-4 space-y-3 relative">
              <button type="button" className="absolute top-3 right-3 text-xs text-muted-foreground hover:text-destructive"
                onClick={() => setExperience(prev => prev.filter((_, j) => j !== i))}>Remove</button>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1"><Label className="text-xs">Job Title</Label>
                  <Input value={exp.title} onChange={e => updateExp(i, { title: e.target.value })} /></div>
                <div className="space-y-1"><Label className="text-xs">Company</Label>
                  <Input value={exp.company} onChange={e => updateExp(i, { company: e.target.value })} /></div>
                <div className="space-y-1"><Label className="text-xs">Start Date</Label>
                  <Input placeholder="e.g. Jan 2022" value={exp.start_date} onChange={e => updateExp(i, { start_date: e.target.value })} /></div>
                <div className="space-y-1"><Label className="text-xs">End Date (blank = current)</Label>
                  <Input placeholder="e.g. Mar 2024" value={exp.end_date || ''} onChange={e => updateExp(i, { end_date: e.target.value || null })} /></div>
              </div>
              <div className="space-y-1"><Label className="text-xs">Description</Label>
                <Textarea className="min-h-20 text-sm" value={exp.description} onChange={e => updateExp(i, { description: e.target.value })} /></div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Education */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base">Education</CardTitle>
          <button type="button" className="text-sm text-primary hover:underline"
            onClick={() => setEducation(prev => [...prev, { school: '', degree: '', field: '', graduation_year: new Date().getFullYear() }])}>
            + Add
          </button>
        </CardHeader>
        <CardContent className="space-y-4">
          {education.map((edu, i) => (
            <div key={i} className="border rounded-lg p-4 space-y-3 relative">
              <button type="button" className="absolute top-3 right-3 text-xs text-muted-foreground hover:text-destructive"
                onClick={() => setEducation(prev => prev.filter((_, j) => j !== i))}>Remove</button>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1"><Label className="text-xs">School</Label>
                  <Input value={edu.school} onChange={e => updateEdu(i, { school: e.target.value })} /></div>
                <div className="space-y-1"><Label className="text-xs">Graduation Year</Label>
                  <Input placeholder="e.g. 2021" value={edu.graduation_year || ''} onChange={e => updateEdu(i, { graduation_year: parseInt(e.target.value) || 0 })} /></div>
                <div className="space-y-1"><Label className="text-xs">Degree</Label>
                  <Input placeholder="e.g. Bachelor of Science" value={edu.degree} onChange={e => updateEdu(i, { degree: e.target.value })} /></div>
                <div className="space-y-1"><Label className="text-xs">Field of Study</Label>
                  <Input placeholder="e.g. Computer Science" value={edu.field} onChange={e => updateEdu(i, { field: e.target.value })} /></div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Save actions */}
      <div className="flex gap-3 flex-wrap">
        <Button onClick={() => handleSave(true)} disabled={saving}>
          {saving ? 'Saving...' : 'Save as Master Resume'}
        </Button>
        <Button variant="outline" onClick={() => handleSave(false)} disabled={saving}>
          Save to Profile Only
        </Button>
        <Button variant="ghost" onClick={() => setStep('upload')} disabled={saving}>
          Start Over
        </Button>
      </div>
    </div>
  )
}

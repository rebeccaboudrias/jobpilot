'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Profile, ExperienceEntry, EducationEntry } from '@/lib/types'

interface ProfileFormProps {
  profile: Partial<Profile>
  userId: string
  onSaved: (profile: Profile) => void
}

export function ProfileForm({ profile: initial, userId, onSaved }: ProfileFormProps) {
  const supabase = createClient()
  const [form, setForm] = useState({
    full_name: initial.full_name || '',
    email: initial.email || '',
    headline: initial.headline || '',
    summary: initial.summary || '',
    skills: (initial.skills || []).join(', '),
    experience: initial.experience || [] as ExperienceEntry[],
    education: initial.education || [] as EducationEntry[],
    preferences: initial.preferences || {
      titles: [],
      locations: [],
      remote: false,
      salary_min: null,
      salary_max: null,
      industries: [],
    },
  })
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  async function handleSave() {
    setSaving(true)
    setMessage(null)

    const payload = {
      ...form,
      skills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
      user_id: userId,
    }

    const { data, error } = await supabase
      .from('profiles')
      .upsert(payload, { onConflict: 'user_id' })
      .select()
      .single()

    setSaving(false)
    if (error) {
      setMessage('Error saving: ' + error.message)
      return
    }
    setMessage('Profile saved!')
    onSaved(data as Profile)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Profile</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {message && <p className="text-sm text-green-600">{message}</p>}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Full Name</Label>
            <Input value={form.full_name} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))} />
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          </div>
        </div>
        <div className="space-y-2">
          <Label>Headline</Label>
          <Input placeholder="e.g. Senior Product Manager" value={form.headline} onChange={e => setForm(f => ({ ...f, headline: e.target.value }))} />
        </div>
        <div className="space-y-2">
          <Label>Summary</Label>
          <Textarea className="min-h-24" value={form.summary} onChange={e => setForm(f => ({ ...f, summary: e.target.value }))} />
        </div>
        <div className="space-y-2">
          <Label>Skills (comma-separated)</Label>
          <Input placeholder="React, TypeScript, Node.js" value={form.skills} onChange={e => setForm(f => ({ ...f, skills: e.target.value }))} />
        </div>
        <div className="space-y-2">
          <Label>Job Title Preferences (comma-separated)</Label>
          <Input
            placeholder="Software Engineer, Frontend Developer"
            value={(form.preferences.titles || []).join(', ')}
            onChange={e => setForm(f => ({
              ...f,
              preferences: { ...f.preferences, titles: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }
            }))}
          />
        </div>
        <div className="space-y-2">
          <Label>Preferred Locations (comma-separated)</Label>
          <Input
            placeholder="San Francisco, Remote"
            value={(form.preferences.locations || []).join(', ')}
            onChange={e => setForm(f => ({
              ...f,
              preferences: { ...f.preferences, locations: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }
            }))}
          />
        </div>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save Profile'}
        </Button>
      </CardContent>
    </Card>
  )
}

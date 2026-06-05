'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import type { Profile } from '@/lib/types'

export function SaveMasterResumeButton({ profile, hasMaster }: { profile: Profile; hasMaster: boolean }) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    setSaving(true)
    const resumeData = {
      full_name: profile.full_name,
      email: profile.email,
      headline: profile.headline,
      summary: profile.summary,
      skills: profile.skills,
      experience: profile.experience,
      education: profile.education,
    }
    await fetch('/api/resume-versions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Master Resume',
        job_id: null,
        is_master: true,
        resume_data: resumeData,
        ats_keywords: [],
      }),
    })
    setSaving(false)
    router.refresh()
  }

  return (
    <Button onClick={handleSave} disabled={saving} variant={hasMaster ? 'outline' : 'default'}>
      {saving ? 'Saving...' : hasMaster ? 'Update Master' : 'Save as Master'}
    </Button>
  )
}

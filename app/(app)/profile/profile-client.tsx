'use client'

import { useState } from 'react'
import { ProfileForm } from '@/components/profile/profile-form'
import { ResumeUploader } from '@/components/profile/resume-uploader'
import { ATSReview } from '@/components/profile/ats-review'
import type { Profile } from '@/lib/types'

interface ProfileClientProps {
  initialProfile: Profile | null
  userId: string
}

export function ProfileClient({ initialProfile, userId }: ProfileClientProps) {
  const [profile, setProfile] = useState<Partial<Profile>>(initialProfile || {})

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Profile</h1>
        <p className="text-muted-foreground">Manage your resume, skills, and job preferences</p>
      </div>
      <ResumeUploader onParsed={parsed => setProfile(p => ({ ...p, ...parsed }))} />
      <ProfileForm profile={profile} userId={userId} onSaved={setProfile} />
      <ATSReview />
    </div>
  )
}

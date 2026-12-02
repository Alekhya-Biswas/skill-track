import { useState } from 'react'

import { AuthSplitLayout } from '@/public/AuthSplitLayout'
import { SignupForm } from '@/public/signup-form'

export default function RegisterPage() {
  const [isOtpStep, setIsOtpStep] = useState(false)

  return (
    <AuthSplitLayout
      coverAlt="Skill-Track registration cover"
      centered={isOtpStep}
    >
      <SignupForm onStepChange={(step) => setIsOtpStep(step === 'otp')} />
    </AuthSplitLayout>
  )
}

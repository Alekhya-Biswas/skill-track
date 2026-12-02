import { useState } from 'react'

import { AuthSplitLayout } from '@/public/AuthSplitLayout'
import { LoginForm } from '@/public/login-form'

export default function LoginPage() {
  const [isOtpStep, setIsOtpStep] = useState(false)

  return (
    <AuthSplitLayout coverAlt="Skill-Track login cover" centered={isOtpStep}>
      <LoginForm onStepChange={(step) => setIsOtpStep(step === 'otp')} />
    </AuthSplitLayout>
  )
}

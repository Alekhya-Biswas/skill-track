import { useState } from 'react'
import { motion } from 'framer-motion'
import { cn } from 'cn'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { InputOTPForm } from '@/components/input-otp-form'
import { Button } from '@/components/ui/button'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { FAST_TRANSITION } from '@/lib/motion'
import { ROUTES } from '@/routes/paths'

type SignupRole = 'student' | 'provider'

const SIGNUP_ROLE_LABELS: Record<SignupRole, string> = {
  student: 'Student Account',
  provider: 'Course Provider Account',
}

const SIGNUP_ROLE_ROUTES: Record<SignupRole, string> = {
  student: ROUTES.student.dashboard,
  provider: ROUTES.provider.dashboard,
}

export function SignupForm({
  className,
  ...props
}: React.ComponentProps<'form'>) {
  const navigate = useNavigate()
  const [step, setStep] = useState<'details' | 'otp'>('details')
  const [role, setRole] = useState<SignupRole>('student')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleSignupSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!fullName.trim()) {
      setError('Enter your full name.')
      return
    }
    const trimmedEmail = email.trim()
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Enter a valid email address.')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setError(null)
    setStep('otp')
    toast.success(`Verification code sent to ${trimmedEmail}.`)
  }

  if (step === 'otp') {
    return (
      <motion.div
        key="signup-otp-step"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={FAST_TRANSITION}
      >
        <InputOTPForm
          email={email.trim() || 'm@example.com'}
          title="Verify your email"
          description="Enter the verification code we sent to confirm your email:"
          submitLabel="Verify & Create Account"
          onBack={() => setStep('details')}
          onVerified={() => {
            toast.success(`${SIGNUP_ROLE_LABELS[role]} verified and created.`)
            navigate(SIGNUP_ROLE_ROUTES[role])
          }}
        />
      </motion.div>
    )
  }

  return (
    <form
      onSubmit={handleSignupSubmit}
      className={cn('mx-auto flex w-full max-w-sm flex-col gap-6', className)}
      noValidate
      {...props}
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Create your account</h1>
          <p className="text-sm text-balance text-muted-foreground">
            Fill in the form below to create your account
          </p>
        </div>
        <Field>
          <FieldLabel htmlFor="signup-role">Account Role</FieldLabel>
          <Select
            value={role}
            onValueChange={(value) => {
              if (value) setRole(value as SignupRole)
            }}
          >
            <SelectTrigger
              id="signup-role"
              className="w-full"
              aria-label="Account Role"
            >
              <SelectValue>
                {(value: string | null) =>
                  SIGNUP_ROLE_LABELS[(value as SignupRole) ?? 'student'] ??
                  SIGNUP_ROLE_LABELS.student
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Register As</SelectLabel>
                <SelectItem value="student">Student Account</SelectItem>
                <SelectItem value="provider">
                  Course Provider Account
                </SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel htmlFor="name">Full Name</FieldLabel>
          <Input
            id="name"
            type="text"
            value={fullName}
            onChange={(event) => {
              setFullName(event.target.value)
              if (error) setError(null)
            }}
            placeholder="John Doe"
            required
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              if (error) setError(null)
            }}
            placeholder="m@example.com"
            required
          />
          <FieldDescription>
            We&apos;ll use this to contact you. We will not share your email
            with anyone else.
          </FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value)
              if (error) setError(null)
            }}
            required
          />
          <FieldDescription>
            Must be at least 8 characters long.
          </FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="confirm-password">Confirm Password</FieldLabel>
          <Input
            id="confirm-password"
            type="password"
            value={confirmPassword}
            onChange={(event) => {
              setConfirmPassword(event.target.value)
              if (error) setError(null)
            }}
            required
          />
          <FieldDescription>Please confirm your password.</FieldDescription>
        </Field>
        {error ? <FieldError>{error}</FieldError> : null}
        <Field>
          <Button type="submit">Create Account</Button>
        </Field>
        <FieldSeparator>Or continue with</FieldSeparator>
        <Field>
          <Button
            variant="outline"
            type="button"
            onClick={() => {
              toast.success(
                `Signed up with GitHub for ${SIGNUP_ROLE_LABELS[role]}.`,
              )
              navigate(SIGNUP_ROLE_ROUTES[role])
            }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
              <path
                d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
                fill="currentColor"
              />
            </svg>
            Sign up with GitHub
          </Button>
          <FieldDescription className="text-center">
            Already have an account?{' '}
            <Link
              to={ROUTES.public.login}
              className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
            >
              Login
            </Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  )
}

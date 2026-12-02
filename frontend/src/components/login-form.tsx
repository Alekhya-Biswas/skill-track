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

type LoginRole = 'student' | 'provider' | 'admin'

const LOGIN_ROLE_LABELS: Record<LoginRole, string> = {
  student: 'Student Portal',
  provider: 'Course Provider Portal',
  admin: 'Admin Portal',
}

const LOGIN_ROLE_ROUTES: Record<LoginRole, string> = {
  student: ROUTES.student.dashboard,
  provider: ROUTES.provider.dashboard,
  admin: ROUTES.admin.dashboard,
}

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<'form'>) {
  const navigate = useNavigate()
  const [step, setStep] = useState<'credentials' | 'otp'>('credentials')
  const [role, setRole] = useState<LoginRole>('student')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleCredentialsSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedEmail = email.trim()
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Enter a valid email address.')
      return
    }
    if (password.length === 0) {
      setError('Enter your password.')
      return
    }

    setError(null)
    setStep('otp')
    toast.success(`Verification code sent to ${trimmedEmail}.`)
  }

  if (step === 'otp') {
    return (
      <motion.div
        key="login-otp-step"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={FAST_TRANSITION}
      >
        <InputOTPForm
          email={email.trim() || 'm@example.com'}
          onBack={() => setStep('credentials')}
          onVerified={() => {
            toast.success(`Signed in to ${LOGIN_ROLE_LABELS[role]}.`)
            navigate(LOGIN_ROLE_ROUTES[role])
          }}
        />
      </motion.div>
    )
  }

  return (
    <form
      onSubmit={handleCredentialsSubmit}
      className={cn('mx-auto flex w-full max-w-sm flex-col gap-6', className)}
      noValidate
      {...props}
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Login to your account</h1>
          <p className="text-sm text-balance text-muted-foreground">
            Enter your email below to login to your account
          </p>
        </div>
        <Field>
          <FieldLabel htmlFor="login-role">Portal Role</FieldLabel>
          <Select
            value={role}
            onValueChange={(value) => {
              if (value) setRole(value as LoginRole)
            }}
          >
            <SelectTrigger id="login-role" className="w-full" aria-label="Portal Role">
              <SelectValue>
                {(value: string | null) =>
                  LOGIN_ROLE_LABELS[(value as LoginRole) ?? 'student'] ??
                  LOGIN_ROLE_LABELS.student
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Account Role</SelectLabel>
                <SelectItem value="student">Student Portal</SelectItem>
                <SelectItem value="provider">Course Provider Portal</SelectItem>
                <SelectItem value="admin">Admin Portal</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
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
        </Field>
        <Field>
          <div className="flex items-center justify-between gap-2">
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <Button
              type="button"
              variant="link"
              onClick={() => {
                const trimmedEmail = email.trim()
                if (trimmedEmail && trimmedEmail.includes('@')) {
                  setError(null)
                  setStep('otp')
                  toast.info(`Sent a recovery code to ${trimmedEmail}.`)
                  return
                }
                toast.info(
                  'Enter your email address above, then select Forgot your password to receive a login code.',
                )
              }}
              className="ml-auto h-auto p-0 text-sm font-normal text-muted-foreground hover:text-foreground"
            >
              Forgot your password?
            </Button>
          </div>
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
        </Field>
        {error ? <FieldError>{error}</FieldError> : null}
        <Field>
          <Button type="submit">Login</Button>
        </Field>
        <FieldSeparator>Or continue with</FieldSeparator>
        <Field>
          <Button
            variant="outline"
            type="button"
            onClick={() => {
              toast.success(
                `Signed in with GitHub to ${LOGIN_ROLE_LABELS[role]}.`,
              )
              navigate(LOGIN_ROLE_ROUTES[role])
            }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
              <path
                d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
                fill="currentColor"
              />
            </svg>
            Login with GitHub
          </Button>
          <FieldDescription className="text-center">
            Don&apos;t have an account?{' '}
            <Link
              to={ROUTES.public.register}
              className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
            >
              Sign up
            </Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  )
}

import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import Button from '../components/common/Button'
import Input from '../components/common/Input'
import { DEMO_CREDENTIALS } from '../constants'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { isAuthenticated, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})

  // Where ProtectedRoute bounced us from (e.g. /leads/L005), default to dashboard.
  const from = location.state?.from
  const redirectTo = from ? `${from.pathname}${from.search ?? ''}` : '/'

  if (isAuthenticated) return <Navigate to={redirectTo} replace />

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors({})
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const found = {}
    if (!values.email.trim()) found.email = 'Email is required'
    if (!values.password) found.password = 'Password is required'
    if (Object.keys(found).length === 0 && !login(values.email, values.password)) {
      found.form = 'Invalid email or password'
    }
    setErrors(found)
    if (Object.keys(found).length === 0) navigate(redirectTo, { replace: true })
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <img src="/favicon.svg" alt="" className="size-12" />
          <h1 className="mt-4 text-2xl font-semibold text-slate-900">Sign in to Mini CRM</h1>
          <p className="mt-1 text-sm text-slate-500">Manage your real-estate leads in one place.</p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          {errors.form && (
            <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {errors.form}
            </p>
          )}
          <Input
            label="Email"
            name="email"
            type="email"
            autoComplete="username"
            value={values.email}
            onChange={handleChange}
            error={errors.email}
            autoFocus
          />
          <Input
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={values.password}
            onChange={handleChange}
            error={errors.password}
          />
          <Button type="submit" className="w-full">
            Sign in
          </Button>
        </form>

        <div className="mt-4 rounded-xl border border-dashed border-indigo-200 bg-indigo-50/60 p-4 text-sm">
          <p className="font-medium text-indigo-900">Demo credentials</p>
          <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-indigo-800">
            <dt>Email</dt>
            <dd className="font-mono">{DEMO_CREDENTIALS.email}</dd>
            <dt>Password</dt>
            <dd className="font-mono">{DEMO_CREDENTIALS.password}</dd>
          </dl>
          <button
            type="button"
            onClick={() => {
              setValues({ ...DEMO_CREDENTIALS })
              setErrors({})
            }}
            className="mt-3 font-medium text-indigo-700 underline-offset-2 hover:underline"
          >
            Fill demo credentials
          </button>
        </div>
      </div>
    </main>
  )
}

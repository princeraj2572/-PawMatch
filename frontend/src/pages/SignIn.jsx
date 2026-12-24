import { useState } from 'react'
import { api, withoutField } from '../api.js'
import EnergyDemo from '../components/EnergyDemo.jsx'
import Field from '../components/Field.jsx'
import { useSession } from '../session.jsx'
import { useTitle } from '../title.js'

export default function SignIn() {
  const { signIn } = useSession()
  const [joining, setJoining] = useState(false)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  useTitle(joining ? 'Create your account' : 'Sign in')

  const submit = async (event) => {
    event.preventDefault()
    const form = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    setError(null)
    try {
      if (joining) await api.post('/auth/register', form)
      await signIn(form.email, form.password)
    } catch (e) {
      setError(e.status === 401 ? { message: "That email and password don't match. Check both and try again." } : e)
      setBusy(false)
    }
  }

  const fields = error?.fields ?? {}

  return (
    <main className="signin">
      <section className="signin-hero">
        <p className="brand">PawMatch</p>
        <h1>Find your pet a friend who plays the same way</h1>
        <p>Meet dogs and cats who suit yours by breed and temperament, then arrange a playdate with their owner.</p>
        <EnergyDemo />
      </section>

      <section className="signin-panel">
        <form onSubmit={submit} onChange={(e) => setError((now) => withoutField(now, e.target.name))} noValidate>
          <h2>{joining ? 'Create your account' : 'Sign in'}</h2>
          {joining && (
            <>
              <Field label="Your name" name="name" autoComplete="given-name" maxLength={60} error={fields.name} />
              <Field label="City" name="city" autoComplete="address-level2" maxLength={80} error={fields.city} />
            </>
          )}
          <Field label="Email" name="email" type="email" autoComplete="email" error={fields.email} />
          <Field label="Password" name="password" type="password" error={fields.password}
            autoComplete={joining ? 'new-password' : 'current-password'} hint={joining ? 'At least 8 characters' : undefined} />
          {error && <p className="notice" role="alert">{error.message}</p>}
          <button className="button primary" disabled={busy}>{joining ? (busy ? 'Creating account' : 'Create account') : (busy ? 'Signing in' : 'Sign in')}</button>
        </form>
        <p className="signin-switch">
          {joining ? 'Already have an account?' : 'New to PawMatch?'}{' '}
          <button className="link" onClick={() => { setJoining(!joining); setError(null) }}>
            {joining ? 'Sign in' : 'Create an account'}
          </button>
        </p>
      </section>
    </main>
  )
}

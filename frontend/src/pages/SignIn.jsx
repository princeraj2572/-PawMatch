import { useState } from 'react'
import { api, withoutField } from '../api.js'
import Field from '../components/Field.jsx'
import Portrait from '../components/Portrait.jsx'
import { useSession } from '../session.jsx'

const COLLIE = { species: 'DOG', ears: 'folded', coat: '#2B2D3A', accent: '#FFFFFF', marking: 'blaze' }
const GOLDEN = { species: 'DOG', ears: 'floppy', coat: '#D9973F', accent: '#F2D09A', marking: 'plain' }
const HAPPY = { energy: 5, playfulness: 3, sociability: 5, assertiveness: 2 }

export default function SignIn() {
  const { signIn } = useSession()
  const [joining, setJoining] = useState(false)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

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
        <p>Describe your dog or cat, meet pets who suit them by breed and temperament, then arrange a playdate with their owner.</p>
        <div className="signin-pair">
          <Portrait breed={COLLIE} temperament={HAPPY} collar="#ffdd33" />
          <Portrait breed={GOLDEN} temperament={HAPPY} collar="#ffdd33" />
          <svg className="signin-leash" viewBox="0 0 400 200" aria-hidden="true">
            <path d="M150 166 C165 204 235 204 250 166" fill="none" stroke="#ffdd33" strokeWidth="7" strokeLinecap="round" />
          </svg>
        </div>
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
          <button className="button primary" disabled={busy}>{joining ? 'Create account' : 'Sign in'}</button>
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

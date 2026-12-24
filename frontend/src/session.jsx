import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api } from './api.js'

const SessionContext = createContext(null)
export const useSession = () => useContext(SessionContext)

/** Who is signed in. */
export function SessionProvider({ children }) {
  const [owner, setOwner] = useState()
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    setError(null)
    try {
      setOwner(await api.get('/auth/me'))
    } catch (e) {
      if (e.status === 401) setOwner(null)
      else setError(e)
    }
  }, [])

  useEffect(() => {
    load()
    const onSignedOut = () => setOwner(null)
    window.addEventListener('signed-out', onSignedOut)
    return () => window.removeEventListener('signed-out', onSignedOut)
  }, [load])

  const signIn = async (email, password) => {
    await api.post('/auth/login', new URLSearchParams({ email, password }))
    await load()
  }

  const signOut = async () => {
    try {
      await api.post('/auth/logout')
      setOwner(null)
    } catch (e) {
      setError(e)
    }
  }

  return (
    <SessionContext value={{ owner, signIn, signOut, error, retry: load }}>
      {children}
    </SessionContext>
  )
}

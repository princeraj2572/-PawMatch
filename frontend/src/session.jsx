import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api } from './api.js'

const SessionContext = createContext(null)
export const useSession = () => useContext(SessionContext)

const SWIPING_AS = 'pawmatch.pet'

/** Who is signed in, their pets, and which pet they are swiping as. */
export function SessionProvider({ children }) {
  const [owner, setOwner] = useState()
  const [pets, setPets] = useState([])
  const [petId, setPetId] = useState(() => Number(localStorage.getItem(SWIPING_AS)))
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    setError(null)
    try {
      const me = await api.get('/auth/me')
      setPets(await api.get('/pets'))
      setOwner(me)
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
      setPets([])
    } catch (e) {
      setError(e)
    }
  }

  const choosePet = (id) => {
    localStorage.setItem(SWIPING_AS, id)
    setPetId(id)
  }

  const pet = pets.find((p) => p.id === petId) ?? pets[0]

  return (
    <SessionContext value={{ owner, pets, setPets, pet, choosePet, signIn, signOut, error, retry: load }}>
      {children}
    </SessionContext>
  )
}

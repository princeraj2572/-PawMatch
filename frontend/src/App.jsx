import { useEffect } from 'react'
import { Link, Navigate, NavLink, Route, Routes } from 'react-router'
import Icon from './components/Icon.jsx'
import PetPicture from './components/PetPicture.jsx'
import { LiveProvider, useLive } from './live.jsx'
import Discover from './pages/Discover.jsx'
import Matches from './pages/Matches.jsx'
import PetForm from './pages/PetForm.jsx'
import Pets from './pages/Pets.jsx'
import SignIn from './pages/SignIn.jsx'
import { useSession } from './session.jsx'

export default function App() {
  const { owner, error, retry } = useSession()

  if (error) {
    return (
      <main className="empty">
        <h1>PawMatch isn't responding</h1>
        <p>{error.message}</p>
        <button className="button primary" onClick={retry}>Try again</button>
      </main>
    )
  }
  if (owner === undefined) return null
  if (owner === null) return <SignIn />

  return (
    <LiveProvider key={owner.id}>
      <Header />
      <Routes>
        <Route path="/discover" element={<Discover />} />
        <Route path="/matches/:matchId?" element={<Matches />} />
        <Route path="/pets" element={<Pets />} />
        <Route path="/pets/new" element={<PetForm key="new" />} />
        <Route path="/pets/:petId" element={<PetForm />} />
        <Route path="*" element={<Navigate to="/discover" replace />} />
      </Routes>
      <MatchToast />
    </LiveProvider>
  )
}

function Header() {
  const { signOut } = useSession()
  const { unread } = useLive()
  return (
    <header className="header">
      <Link to="/discover" className="brand">PawMatch</Link>
      <nav aria-label="Main">
        <NavLink to="/discover"><Icon name="discover" />Discover</NavLink>
        <NavLink to="/matches"><Icon name="matches" />Matches{unread > 0 && <span className="badge">{unread}<span className="visually-hidden"> unread</span></span>}</NavLink>
        <NavLink to="/pets"><Icon name="pets" />My pets</NavLink>
      </nav>
      <button className="link" onClick={signOut}>Sign out</button>
    </header>
  )
}

/** Tells an owner about a match the other side has just completed. */
function MatchToast() {
  const { matchAlert: { match, open }, closeMatchAlert } = useLive()

  // Only counts down while the page can be seen.
  useEffect(() => {
    if (!open) return
    let timer
    const count = () => {
      clearTimeout(timer)
      if (!document.hidden) timer = setTimeout(closeMatchAlert, 8000)
    }
    count()
    document.addEventListener('visibilitychange', count)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', count)
    }
  }, [match, open, closeMatchAlert])

  return (
    <div className="toast-region" role="status">
      {match && (
        <Link className="toast" data-open={open || undefined} inert={!open} to={`/matches/${match.id}`} onClick={closeMatchAlert}>
          <PetPicture pet={match.theirPet} />
          <span>{match.theirPet.name} likes {match.myPet.name} back. <u>Say hello</u></span>
        </Link>
      )}
    </div>
  )
}

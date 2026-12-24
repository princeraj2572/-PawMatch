import { Link, Navigate, NavLink, Route, Routes } from 'react-router'
import Icon from './components/Icon.jsx'
import Discover from './pages/Discover.jsx'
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
    <>
      <Header />
      <Routes>
        <Route path="/discover" element={<Discover />} />
        <Route path="/pets" element={<Pets />} />
        <Route path="/pets/new" element={<PetForm key="new" />} />
        <Route path="/pets/:petId" element={<PetForm />} />
        <Route path="*" element={<Navigate to="/discover" replace />} />
      </Routes>
    </>
  )
}

function Header() {
  const { signOut } = useSession()
  return (
    <header className="header">
      <Link to="/" className="brand">PawMatch</Link>
      <nav aria-label="Main">
        <NavLink to="/discover"><Icon name="discover" />Discover</NavLink>
        <NavLink to="/pets"><Icon name="pets" />My pets</NavLink>
      </nav>
      <button className="link" onClick={signOut}>Sign out</button>
    </header>
  )
}

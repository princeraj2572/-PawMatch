import SignIn from './pages/SignIn.jsx'
import { useSession } from './session.jsx'

export default function App() {
  const { owner, error, retry, signOut } = useSession()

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
      <header className="header">
        <span className="brand">PawMatch</span>
        <button className="link" onClick={signOut}>Sign out</button>
      </header>
      <main className="empty">
        <h1>Welcome, {owner.name}</h1>
      </main>
    </>
  )
}

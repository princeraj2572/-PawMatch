import { Link, useParams } from 'react-router'
import Chat from '../components/Chat.jsx'
import PetPicture from '../components/PetPicture.jsx'
import { useLive } from '../live.jsx'
import { isUnread } from '../messages.js'
import { useSession } from '../session.jsx'
import { useTitle } from '../title.js'

export default function Matches() {
  const { matchId } = useParams()
  const { matches, latest, error, refresh } = useLive()
  const { owner, pet } = useSession()
  const open = matches?.find((m) => m.id === Number(matchId))
  useTitle(open ? open.theirPet.name : 'Matches')

  if (!matches) {
    return error && (
      <main className="empty">
        <h1>Your matches didn't load</h1>
        <p>{error.message}</p>
        <button className="button primary" onClick={refresh}>Try again</button>
      </main>
    )
  }

  if (matches.length === 0) {
    return (
      <main className="empty">
        {pet && <PetPicture pet={pet} mood={{ energy: 3, assertiveness: 1 }} />}
        <h1>No matches yet</h1>
        <p>When {pet?.name ?? 'your pet'} and another pet like each other, their owner appears here and you can chat.</p>
        <Link className="button primary" to="/discover">Meet some pets</Link>
      </main>
    )
  }

  const lastActive = (match) => new Date(latest[match.id]?.sentAt ?? match.createdAt)
  const sorted = [...matches].sort((a, b) => lastActive(b) - lastActive(a))

  return (
    <main className={`matches ${open ? 'has-open' : ''}`}>
      <section className="match-list" aria-label="Your matches">
        <h1>Matches</h1>
        <ul>
          {sorted.map((match) => (
            <li key={match.id}>
              <Link to={`/matches/${match.id}`} aria-current={match === open ? 'page' : undefined}
                data-unread={isUnread(match, latest[match.id], owner.id) || undefined}>
                <PetPicture pet={match.theirPet} />
                <div>
                  <strong>{match.theirPet.name}<span className="visually-hidden">{isUnread(match, latest[match.id], owner.id) && ', unread'}</span></strong>
                  <p>{preview(latest[match.id], owner.id) ?? `Likes ${match.myPet.name} back`}</p>
                </div>
                <time dateTime={lastActive(match).toISOString()}>{shortTime(lastActive(match))}</time>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      {open
        ? <Chat key={open.id} match={open} />
        : <section className="chat-none"><p>{matchId ? "That match isn't here any more. Choose another." : 'Choose a match to start chatting.'}</p></section>}
    </main>
  )
}

const preview = (message, myId) => message && (message.senderId === myId ? `You: ${message.body}` : message.body)

const shortTime = (date) =>
  date.toDateString() === new Date().toDateString()
    ? date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    : date.toLocaleDateString([], { day: 'numeric', month: 'short' })

import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api.js'
import { age } from '../pet.js'
import { useLive } from '../live.jsx'
import { useSession } from '../session.jsx'
import { verdict } from './Compatibility.jsx'
import Icon from './Icon.jsx'
import PetPicture from './PetPicture.jsx'

const PAGE_SIZE = 50

/** Adds messages to a conversation, keeping it in order and free of repeats. */
const merge = (old, added) =>
  [...new Map([...old, ...added].map((m) => [m.id, m])).values()].sort((a, b) => a.id - b.id)

export default function Chat({ match }) {
  const { owner } = useSession()
  const { connected, connections, onMessage, addMessage } = useLive()
  const { myPet, theirPet, compatibility } = match
  const path = `/matches/${match.id}/messages`

  const [messages, setMessages] = useState([])
  const [hasEarlier, setHasEarlier] = useState(false)
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState(null)
  const list = useRef(null)

  useEffect(() => onMessage((m) => m.matchId === match.id && setMessages((all) => merge(all, [m]))), [onMessage, match.id])

  // Runs again after every reconnect to pick up whatever was missed.
  useEffect(() => {
    let current = true
    api.get(path).then((page) => {
      if (!current) return
      // Starts again from this page, because older messages may no longer join up with it.
      setMessages((all) => merge(page, all.filter((m) => m.id > (page.at(-1)?.id ?? 0))))
      setHasEarlier(page.length === PAGE_SIZE)
    }, (e) => current && setError(e))
    return () => { current = false }
  }, [path, connections])

  const newest = messages.at(-1)?.id
  useLayoutEffect(() => { list.current.scrollTop = list.current.scrollHeight }, [newest])

  const loadEarlier = async () => {
    try {
      const page = await api.get(`${path}?before=${messages[0].id}`)
      const fromBottom = list.current.scrollHeight - list.current.scrollTop
      setMessages((all) => merge(all, page))
      setHasEarlier(page.length === PAGE_SIZE)
      requestAnimationFrame(() => { list.current.scrollTop = list.current.scrollHeight - fromBottom })
    } catch (e) {
      setError(e)
    }
  }

  const send = async (event) => {
    event.preventDefault()
    if (sending || !draft.trim()) return
    setSending(true)
    setError(null)
    try {
      addMessage(await api.post(path, { body: draft }))
      setDraft('')
    } catch (e) {
      setError(e)
    } finally {
      setSending(false)
    }
  }

  const onKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) send(event)
  }

  return (
    <section className="chat" aria-label={`Chat with ${theirPet.ownerName} about ${theirPet.name}`}>
      <header>
        <Link className="chat-back" to="/matches" aria-label="Back to matches"><Icon name="back" /></Link>
        <PetPicture pet={theirPet} />
        <div>
          <h2>{theirPet.name}</h2>
          <p>{theirPet.breed.name}, {age(theirPet.birthDate).toLowerCase()}, with {theirPet.ownerName} in {theirPet.city}</p>
        </div>
        <p className="chat-score"><strong>{compatibility.total}</strong>{verdict(compatibility.total)} for {myPet.name}</p>
      </header>

      <div className="chat-log" ref={list} role="log" tabIndex={0} aria-label="Messages">
        {hasEarlier && <button className="link" onClick={loadEarlier}>Load earlier messages</button>}
        {messages.map((message, i) => {
          const sent = new Date(message.sentAt)
          const newDay = i === 0 || sent.toDateString() !== new Date(messages[i - 1].sentAt).toDateString()
          const mine = message.senderId === owner.id
          return (
            <Fragment key={message.id}>
              {newDay && <p className="chat-day">{sent.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })}</p>}
              <div className="bubble" data-mine={mine || undefined}>
                <span className="visually-hidden">{mine ? 'You' : theirPet.ownerName}: </span>
                <p>{message.body}</p>
                <time dateTime={message.sentAt}>{sent.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</time>
              </div>
            </Fragment>
          )
        })}
      </div>

      {!connected && <p className="notice" role="status">Reconnecting. New messages will appear once you're back online.</p>}
      {error && <p className="notice" role="alert">{error.message}</p>}
      <form className="chat-form" onSubmit={send}>
        <textarea rows={1} maxLength={1000} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={onKeyDown}
          aria-label={`Message ${theirPet.ownerName}`} placeholder={`Message ${theirPet.ownerName}`} />
        <button className="button primary" disabled={sending || !draft.trim()}><Icon name="send" />Send</button>
      </form>
    </section>
  )
}

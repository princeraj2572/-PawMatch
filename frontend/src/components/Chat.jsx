import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { api } from '../api.js'
import { useLive } from '../live.jsx'
import { isUnread, merge, startsDay, startsRun } from '../messages.js'
import { age } from '../pet.js'
import { useSession } from '../session.jsx'
import { verdict } from './Compatibility.jsx'
import Icon from './Icon.jsx'
import PetPicture from './PetPicture.jsx'

const PAGE_SIZE = 50
const time = (date) => new Date(date).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
const day = (date) => new Date(date).toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })

export default function Chat({ match }) {
  const { owner } = useSession()
  const { connected, connections, onMessage, addMessage, markRead, refresh } = useLive()
  const navigate = useNavigate()
  const { myPet, theirPet, compatibility } = match
  const path = `/matches/${match.id}/messages`

  const [messages, setMessages] = useState([])
  // Messages on their way to the server: { key, body, error }
  const [outbox, setOutbox] = useState([])
  const [loadedUpTo, setLoadedUpTo] = useState(Infinity)
  const [hasEarlier, setHasEarlier] = useState(false)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState(null)
  const list = useRef(null)
  const blocking = useRef(null)
  const atEnd = useRef(true)
  const sending = useRef(Promise.resolve())
  const nextKey = useRef(0)
  const settled = useRef(new Set())

  useEffect(() => onMessage((message) => {
    if (message.matchId !== match.id) return
    setMessages((all) => merge(all, [message]))
    // Our own message comes back twice, over the socket and as the reply. Whichever is first clears the waiting copy.
    if (message.senderId === owner.id && !settled.current.has(message.id)) {
      settled.current.add(message.id)
      setOutbox((all) => {
        const sent = all.findIndex((m) => !m.error && m.body === message.body)
        return sent < 0 ? all : all.toSpliced(sent, 1)
      })
    }
  }), [onMessage, match.id, owner.id])

  // Runs again after every reconnect to pick up whatever was missed.
  useEffect(() => {
    let current = true
    api.get(path).then((page) => {
      if (!current) return
      const newest = page.at(-1)?.id ?? 0
      // Starts again from this page, because older messages may no longer join up with it.
      setMessages((all) => merge(page, all.filter((m) => m.id > newest)))
      setLoadedUpTo((now) => Math.min(now, newest))
      setHasEarlier(page.length === PAGE_SIZE)
    }, (e) => current && setError(e))
    return () => { current = false }
  }, [path, connections])

  // Follows new messages, unless the owner has scrolled up to read.
  const newest = messages.at(-1)?.id
  useLayoutEffect(() => {
    if (atEnd.current) list.current.scrollTop = list.current.scrollHeight
  }, [newest, outbox])

  // Reading means having the chat open in a tab that can be seen.
  const unread = isUnread(match, messages.at(-1), owner.id)
  useEffect(() => {
    if (!unread) return
    const read = () => { if (!document.hidden) markRead(match.id, newest) }
    read()
    document.addEventListener('visibilitychange', read)
    return () => document.removeEventListener('visibilitychange', read)
  }, [unread, newest, match.id, markRead])

  const onScroll = () => {
    const { scrollHeight, scrollTop, clientHeight } = list.current
    atEnd.current = scrollHeight - scrollTop - clientHeight < 60
  }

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

  const post = (key, body) => {
    // One at a time, so messages arrive in the order they were written.
    sending.current = sending.current.then(async () => {
      try {
        const message = await api.post(path, { body })
        settled.current.add(message.id)
        setOutbox((all) => all.filter((m) => m.key !== key))
        addMessage(message)
      } catch (e) {
        setOutbox((all) => all.map((m) => (m.key === key ? { ...m, error: e } : m)))
      }
    })
  }

  const send = (event) => {
    event.preventDefault()
    const body = draft.trim()
    if (!body) return
    const key = nextKey.current++
    atEnd.current = true
    setDraft('')
    setOutbox((all) => [...all, { key, body }])
    post(key, body)
  }

  const retry = ({ key, body }) => {
    setOutbox((all) => all.map((m) => (m.key === key ? { key, body } : m)))
    post(key, body)
  }

  const block = async () => {
    try {
      await api.post(`/matches/${match.id}/block`)
      navigate('/matches', { replace: true })
      refresh()
    } catch (e) {
      blocking.current.close()
      setError(e)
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
          <p className="chat-breed">{theirPet.breed.name}, {age(theirPet.birthDate).toLowerCase()}</p>
          <p>Lives with {theirPet.ownerName} in {theirPet.city}</p>
        </div>
        <p className="chat-score"><strong>{compatibility.total}</strong><span>{verdict(compatibility.total)} for {myPet.name}</span></p>
        <button className="link" onClick={() => blocking.current.showModal()}>Block</button>
      </header>

      <div className="chat-log" ref={list} onScroll={onScroll} role="log" tabIndex={0} aria-label="Messages">
        {hasEarlier && <button className="link" onClick={loadEarlier}>Load earlier messages</button>}
        {messages.length === 0 && outbox.length === 0 && loadedUpTo === 0 && (
          <div className="chat-start">
            <div><PetPicture pet={myPet} /><PetPicture pet={theirPet} /></div>
            <p>{myPet.name} and {theirPet.name} like each other. Ask {theirPet.ownerName} where {theirPet.name} likes to play.</p>
          </div>
        )}
        {messages.map((message, i) => {
          const mine = message.senderId === owner.id
          const newDay = startsDay(messages[i - 1], message)
          const next = messages[i + 1]
          return (
            <div key={message.id} className="chat-row">
              {newDay && <p className="chat-day">{day(message.sentAt)}</p>}
              <div className="bubble" data-mine={mine || undefined} data-first={newDay || startsRun(messages[i - 1], message) || undefined}
                data-fresh={(!mine && message.id > loadedUpTo) || undefined}>
                <span className="visually-hidden">{mine ? 'You' : theirPet.ownerName}: </span>
                <p>{message.body}</p>
              </div>
              {(!next || startsRun(message, next)) && <time data-mine={mine || undefined} dateTime={message.sentAt}>{time(message.sentAt)}</time>}
            </div>
          )
        })}
        {outbox.map((message) => (
          <div key={'out' + message.key} className="chat-row">
            <div className="bubble" data-mine data-fresh data-first data-failed={!!message.error || undefined}>
              <span className="visually-hidden">You: </span>
              <p>{message.body}</p>
            </div>
            {message.error
              ? (
                <p className="chat-failed" role="alert">
                  Not sent. {message.error.message}{' '}
                  <button className="link" onClick={() => retry(message)}>Try again</button>{' '}
                  <button className="link" onClick={() => setOutbox((all) => all.filter((m) => m !== message))}>Delete</button>
                </p>
              )
              : <span className="chat-sending" data-mine>Sending</span>}
          </div>
        ))}
      </div>

      {!connected && <p className="notice" role="status">Reconnecting. New messages will appear once you're back online.</p>}
      {error && <p className="notice" role="alert">{error.message}</p>}
      <form className="chat-form" onSubmit={send}>
        <textarea rows={1} maxLength={1000} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={onKeyDown}
          aria-label={`Message ${theirPet.ownerName}`} placeholder={`Message ${theirPet.ownerName}`} />
        <button className="button primary" disabled={!draft.trim()}><Icon name="send" />Send</button>
      </form>

      <dialog ref={blocking} className="dialog" aria-labelledby="block-title">
        <h2 id="block-title">Block {theirPet.ownerName}?</h2>
        <p>
          You won't see each other's pets again, and this chat disappears for both of you. We won't tell {theirPet.ownerName} why.
          It can't be undone.
        </p>
        <div className="form-actions">
          <button className="button danger" onClick={block}>Block {theirPet.ownerName}</button>
          <button className="button quiet" onClick={() => blocking.current.close()}>Keep chatting</button>
        </div>
      </dialog>
    </section>
  )
}

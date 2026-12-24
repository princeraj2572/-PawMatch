import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { Client, ReconnectionTimeMode } from '@stomp/stompjs'
import { api } from './api.js'
import { isUnread } from './messages.js'
import { useSession } from './session.jsx'

const LiveContext = createContext(null)
export const useLive = () => useContext(LiveContext)

/** Keeps the owner's matches and newest messages current over a WebSocket. */
export function LiveProvider({ children }) {
  const { owner } = useSession()
  const [matches, setMatches] = useState(null)
  const [latest, setLatest] = useState({})
  const [connected, setConnected] = useState(true)
  const [connections, setConnections] = useState(0)
  // Kept after it closes, so the message is still there while it slides away.
  const [matchAlert, setMatchAlert] = useState({ match: null, open: false })
  const [error, setError] = useState(null)
  const listeners = useRef(new Set())

  const addMatch = useCallback((match) => {
    setMatches((all) => (all ?? []).some((m) => m.id === match.id) ? all : [...(all ?? []), match])
  }, [])

  const addMessage = useCallback((message) => {
    setLatest((all) => (all[message.matchId]?.id >= message.id ? all : { ...all, [message.matchId]: message }))
    listeners.current.forEach((listener) => listener(message))
  }, [])

  const showRead = useCallback(({ matchId, messageId }) => {
    setMatches((all) => all?.map((m) => (m.id === matchId && m.readUpTo < messageId ? { ...m, readUpTo: messageId } : m)))
  }, [])

  const markRead = useCallback((matchId, messageId) => {
    showRead({ matchId, messageId })
    // Not worth an error message: if this fails, the chat only shows as unread again next time.
    api.put(`/matches/${matchId}/read`, { messageId }).catch(() => {})
  }, [showRead])

  /** Calls `listener` with every message sent or received until the returned function is called. */
  const onMessage = useCallback((listener) => {
    listeners.current.add(listener)
    return () => listeners.current.delete(listener)
  }, [])

  const closeMatchAlert = useCallback(() => setMatchAlert((now) => ({ ...now, open: false })), [])

  const refresh = useCallback(async () => {
    setError(null)
    try {
      const [all, messages] = await Promise.all([api.get('/matches'), api.get('/messages/latest')])
      setMatches(all)
      setLatest(Object.fromEntries(messages.map((m) => [m.matchId, m])))
    } catch (e) {
      setError(e)
    }
  }, [])

  useEffect(() => {
    refresh()
    const client = new Client({
      brokerURL: `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`,
      reconnectDelay: 1000,
      reconnectTimeMode: ReconnectionTimeMode.EXPONENTIAL,
      maxReconnectDelay: 30000,
      onConnect: () => {
        client.subscribe('/user/queue/events', (frame) => {
          const { type, payload } = JSON.parse(frame.body)
          if (type === 'MESSAGE') addMessage(payload)
          // Read on another of this owner's tabs or devices.
          if (type === 'READ') showRead(payload)
          if (type === 'REFRESH') refresh()
          if (type === 'MATCH') {
            addMatch(payload)
            setMatchAlert({ match: payload, open: true })
          }
        })
        setConnected(true)
        setConnections((n) => n + 1)
        // Catches up on anything sent before this subscription started.
        refresh()
      },
      onWebSocketClose: () => {
        if (!client.active) return
        setConnected(false)
        // If the session has ended this fails with a 401, which returns the owner to the sign-in page.
        refresh()
      },
    })
    client.activate()
    return () => client.deactivate()
  }, [addMatch, addMessage, refresh, showRead])

  const unread = matches?.filter((m) => isUnread(m, latest[m.id], owner.id)).length ?? 0

  return (
    <LiveContext value={{ matches, latest, unread, markRead, connected, connections, matchAlert, closeMatchAlert, addMatch, addMessage, onMessage, error, refresh }}>
      {children}
    </LiveContext>
  )
}

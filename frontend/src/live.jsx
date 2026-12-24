import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { Client, ReconnectionTimeMode } from '@stomp/stompjs'
import { api } from './api.js'

const LiveContext = createContext(null)
export const useLive = () => useContext(LiveContext)

/** Keeps the owner's matches and newest messages current over a WebSocket. */
export function LiveProvider({ children }) {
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
  }, [addMatch, addMessage, refresh])

  return (
    <LiveContext value={{ matches, latest, connected, connections, matchAlert, closeMatchAlert, addMatch, addMessage, onMessage, error, refresh }}>
      {children}
    </LiveContext>
  )
}

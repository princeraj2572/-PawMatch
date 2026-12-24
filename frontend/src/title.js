import { useEffect } from 'react'
import { useLive } from './live.jsx'

/** Names the browser tab, with the number of unread chats in front once the owner is signed in. */
export function useTitle(title) {
  const unread = useLive()?.unread
  useEffect(() => { document.title = `${unread ? `(${unread}) ` : ''}${title} | PawMatch` }, [title, unread])
}

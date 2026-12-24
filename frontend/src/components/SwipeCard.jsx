import { useImperativeHandle, useRef } from 'react'
import { age } from '../pet.js'
import PetPicture from './PetPicture.jsx'

const FAR_ENOUGH = 110
const FAST_ENOUGH = 0.5
const EASE_OUT = 'cubic-bezier(0.2, 0.8, 0.2, 1)'

/** The card on top of the deck. Drag it sideways, or call `fling(liked)` through the ref. */
export default function SwipeCard({ pet, score, onSwipe, ref }) {
  const card = useRef(null)
  const drag = useRef(null)
  const leaving = useRef(false)

  const place = (x) => {
    card.current.style.transform = `translateX(${x}px) rotate(${x / 22}deg)`
    card.current.style.setProperty('--lean', Math.max(-1, Math.min(1, x / FAR_ENOUGH)))
  }

  const fling = async (liked) => {
    if (leaving.current) return
    leaving.current = true
    const side = liked ? 1 : -1
    card.current.style.setProperty('--lean', side)
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const end = still ? { opacity: 0 } : { transform: `translateX(${side * (innerWidth / 2 + 400)}px) rotate(${side * 24}deg)` }
    await card.current.animate(end, { duration: still ? 120 : 320, easing: 'ease-out', fill: 'forwards' }).finished.catch(() => {})
    onSwipe(liked)
  }

  useImperativeHandle(ref, () => ({ fling }))

  const onPointerDown = (event) => {
    if (event.button !== 0 || leaving.current) return
    card.current.setPointerCapture(event.pointerId)
    drag.current = { start: event.clientX, x: 0, speed: 0, at: event.timeStamp }
  }

  const onPointerMove = (event) => {
    if (!drag.current) return
    const x = event.clientX - drag.current.start
    const elapsed = event.timeStamp - drag.current.at
    if (elapsed > 0) drag.current.speed = (x - drag.current.x) / elapsed
    drag.current.x = x
    drag.current.at = event.timeStamp
    place(x)
  }

  const onPointerEnd = (event) => {
    if (!drag.current) return
    const { x, speed, at } = drag.current
    drag.current = null
    const flicked = event.timeStamp - at < 80 && Math.abs(speed) > FAST_ENOUGH && speed * x > 0
    if (event.type === 'pointerup' && (Math.abs(x) > FAR_ENOUGH || flicked)) return fling(x > 0)
    const from = card.current.style.transform || 'none'
    place(0)
    card.current.animate({ transform: [from, 'none'] }, { duration: 320, easing: EASE_OUT })
  }

  return (
    <article ref={card} className="card" onPointerDown={onPointerDown} onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd}>
      <PetPicture pet={pet} />
      <span className="card-stamp" data-side="like" aria-hidden="true">Like</span>
      <span className="card-stamp" data-side="pass" aria-hidden="true">Pass</span>
      <div className="card-text">
        <h2>{pet.name}<span className="card-score" aria-hidden="true">{score}</span></h2>
        <p>{pet.breed.name}, {age(pet.birthDate).toLowerCase()}</p>
        <p>Lives with {pet.ownerName} in {pet.city}</p>
        {pet.bio && <p className="card-bio">{pet.bio}</p>}
      </div>
    </article>
  )
}

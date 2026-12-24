import { useImperativeHandle, useLayoutEffect, useRef } from 'react'
import { age } from '../pet.js'
import { lean, swipeDirection } from '../swipe.js'
import PetPicture from './PetPicture.jsx'

const calm = matchMedia('(prefers-reduced-motion: reduce)')

/**
 * One card in the deck. `place` is "next" (waiting behind), "top" (can be dragged) or "gone" (flying
 * off). The same element lives through all three, so it moves from one to the next without a jump.
 */
export default function SwipeCard({ pet, score, place, onSwipe, ref }) {
  const card = useRef(null)
  const like = useRef(null)
  const pass = useRef(null)
  const drag = useRef(null)

  // Set on the elements themselves: a React render or a CSS variable per frame would restyle the whole card.
  const move = (x, transition) => {
    card.current.style.transition = transition
    card.current.style.transform = x === 0 ? '' : `translateX(${x}px) rotate(${x / 22}deg)`
    like.current.style.opacity = lean(x)
    pass.current.style.opacity = -lean(x)
  }

  const fling = (liked, speed = 0) => {
    const side = liked ? 1 : -1
    if (calm.matches) {
      card.current.style.opacity = 0
    } else {
      const duration = Math.max(200, 320 - Math.abs(speed) * 80)
      move(side * (innerWidth / 2 + 400), `transform ${duration}ms cubic-bezier(0.23, 0.6, 0.32, 1)`)
    }
    onSwipe(liked)
  }

  useImperativeHandle(ref, () => ({ fling }))

  // Also brings a card back when its swipe couldn't be saved.
  useLayoutEffect(() => {
    if (place !== 'top') return
    card.current.style.opacity = ''
    move(0, '')
  }, [place])

  const onPointerDown = (event) => {
    if (place !== 'top' || event.button !== 0 || drag.current) return
    card.current.setPointerCapture(event.pointerId)
    // The card may still be springing back, so carry on from where it is.
    const x = new DOMMatrixReadOnly(getComputedStyle(card.current).transform).m41
    drag.current = { id: event.pointerId, start: event.clientX - x, x, speed: 0, at: event.timeStamp }
    move(x, 'none')
  }

  const onPointerMove = (event) => {
    const now = drag.current
    if (event.pointerId !== now?.id) return
    const x = event.clientX - now.start
    const elapsed = event.timeStamp - now.at
    if (elapsed > 0) now.speed = (x - now.x) / elapsed
    now.x = x
    now.at = event.timeStamp
    move(x, 'none')
  }

  const onPointerEnd = (event) => {
    const now = drag.current
    if (event.pointerId !== now?.id) return
    drag.current = null
    const side = event.type === 'pointerup' ? swipeDirection(now.x, now.speed, event.timeStamp - now.at) : 0
    if (side) fling(side > 0, now.speed)
    else move(0, '')
  }

  return (
    <article ref={card} className="card" data-place={place} inert={place !== 'top'} onPointerDown={onPointerDown}
      onPointerMove={onPointerMove} onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd}>
      <PetPicture pet={pet} />
      <span ref={like} className="card-stamp" data-side="like" aria-hidden="true">Like</span>
      <span ref={pass} className="card-stamp" data-side="pass" aria-hidden="true">Pass</span>
      <div className="card-text">
        <h2>{pet.name}<span className="card-score" aria-hidden="true">{score}</span></h2>
        <p>{pet.breed.name}, {age(pet.birthDate).toLowerCase()}</p>
        <p>Lives with {pet.ownerName} in {pet.city}</p>
        {pet.bio && <p className="card-bio">{pet.bio}</p>}
      </div>
    </article>
  )
}

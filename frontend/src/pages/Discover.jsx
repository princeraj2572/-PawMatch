import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api.js'
import Compatibility from '../components/Compatibility.jsx'
import Icon from '../components/Icon.jsx'
import MatchDialog from '../components/MatchDialog.jsx'
import PetPicture from '../components/PetPicture.jsx'
import SwipeCard from '../components/SwipeCard.jsx'
import { useLive } from '../live.jsx'
import { useSession } from '../session.jsx'
import { useTitle } from '../title.js'

const FLIGHT = 400

export default function Discover() {
  const { pets, pet, choosePet } = useSession()
  useTitle('Discover')

  if (!pet) {
    return (
      <main className="empty">
        <h1>Who are we finding friends for?</h1>
        <p>Add your dog or cat first. Their breed and temperament decide who they meet.</p>
        <Link className="button primary" to="/pets/new">Add a pet</Link>
      </main>
    )
  }

  return (
    <main className="discover">
      <div className="discover-top">
        <h1>Friends for {pet.name}</h1>
        {pets.length > 1 && (
          <div className="switcher" role="group" aria-label="Swipe as">
            {pets.map((p) => (
              <button key={p.id} aria-pressed={p.id === pet.id} onClick={() => choosePet(p.id)}>
                <PetPicture pet={p} />{p.name}
              </button>
            ))}
          </div>
        )}
      </div>
      <Deck key={pet.id} pet={pet} />
    </main>
  )
}

function Deck({ pet }) {
  const { addMatch } = useLive()
  const [deck, setDeck] = useState(null)
  const [gone, setGone] = useState([])
  const [match, setMatch] = useState(null)
  const [error, setError] = useState(null)
  const card = useRef(null)
  const saving = useRef(Promise.resolve())

  const deal = useCallback(async () => {
    setError(null)
    try {
      // A swipe still being saved would otherwise be dealt again.
      await saving.current
      setDeck(await api.get(`/pets/${pet.id}/deck`))
    } catch (e) {
      setError(e)
    }
  }, [pet.id])

  useEffect(() => { deal() }, [deal])

  const top = deck?.[0]
  const without = (all) => all.filter((c) => c !== top)

  const swiped = (liked) => {
    const rest = deck.slice(1)
    setDeck(rest.length ? rest : null)
    setError(null)
    // Flies off on its own, so the next card is ready straight away.
    setGone((all) => [top, ...all])
    setTimeout(() => setGone(without), FLIGHT)

    saving.current = saving.current.then(async () => {
      try {
        const result = await api.post(`/pets/${pet.id}/swipes`, { targetId: top.pet.id, liked })
        if (result.match) {
          addMatch(result.match)
          setMatch(result.match)
        }
      } catch (e) {
        setGone(without)
        // Their owner removed the pet or blocked this one, so there is nothing to come back to.
        if (e.status === 404) return
        setDeck((now) => [top, ...(now ?? []).filter((c) => c.pet.id !== top.pet.id)])
        setError(e)
      }
    })
    if (rest.length === 0) deal()
  }

  /** Arrow keys get pressed over and over, so they skip the animation. */
  const swipeNow = (liked) => {
    swiped(liked)
    setGone(without)
  }

  useEffect(() => {
    const onKey = (event) => {
      if (!top || match || event.repeat || event.target.closest('input, textarea')) return
      if (event.key === 'ArrowLeft') swipeNow(false)
      if (event.key === 'ArrowRight') swipeNow(true)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // Kept in this order so React never has to move a card's element, which would cut its animation short.
  const cards = [
    ...(deck?.[1] ? [{ ...deck[1], place: 'next' }] : []),
    ...(top ? [{ ...top, place: 'top' }] : []),
    ...gone.filter((c) => c !== top).map((c) => ({ ...c, place: 'gone' })),
  ]

  return (
    <>
      {error && (
        <p className="notice" role="alert">
          {error.message} {!top && <button className="link" onClick={deal}>Try again</button>}
        </p>
      )}

      {(cards.length > 0 || (!deck && !error)) && (
        <div className="deck-layout">
          <div className="deck">
            {!top && <div className="card card-waiting" aria-hidden="true" />}
            {cards.map(({ pet: theirs, compatibility, place }) => (
              <SwipeCard key={theirs.id} ref={place === 'top' ? card : null} pet={theirs} score={compatibility.total}
                place={place} onSwipe={swiped} />
            ))}
          </div>
          {top && (
            <>
              <div className="deck-actions">
                <button className="button pass" onClick={() => card.current.fling(false)}><Icon name="pass" />Pass</button>
                <button className="button ball" onClick={() => card.current.fling(true)}><Icon name="like" />Like</button>
              </div>
              <Compatibility mine={pet} theirs={top.pet} compatibility={top.compatibility} />
            </>
          )}
        </div>
      )}

      {deck?.length === 0 && cards.length === 0 && !error && (
        <div className="empty">
          <PetPicture pet={pet} mood={{ energy: 1 }} />
          <h2>{pet.name} has met everyone for now</h2>
          <p>Time for a nap. New {pet.breed.species === 'DOG' ? 'dogs' : 'cats'} will show up here as they join.</p>
          <button className="button primary" onClick={deal}>Check again</button>
        </div>
      )}

      {match && <MatchDialog match={match} onClose={() => setMatch(null)} />}
    </>
  )
}

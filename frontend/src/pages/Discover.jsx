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

export default function Discover() {
  const { pets, pet, choosePet } = useSession()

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
          <label className="switcher">
            Swiping as
            <select value={pet.id} onChange={(e) => choosePet(Number(e.target.value))}>
              {pets.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
        )}
      </div>
      <Deck key={pet.id} pet={pet} />
    </main>
  )
}

function Deck({ pet }) {
  const { addMatch } = useLive()
  const [deck, setDeck] = useState(null)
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

  const swiped = (liked) => {
    const rest = deck.slice(1)
    setDeck(rest)
    setError(null)
    saving.current = saving.current.then(async () => {
      try {
        const result = await api.post(`/pets/${pet.id}/swipes`, { targetId: top.pet.id, liked })
        if (result.match) {
          addMatch(result.match)
          setMatch(result.match)
        }
      } catch (e) {
        setDeck((now) => [top, ...(now ?? [])])
        setError(e)
      }
    })
    if (rest.length === 0) deal()
  }

  useEffect(() => {
    const onKey = (event) => {
      if (match || event.repeat || event.target.closest('input, select, textarea')) return
      if (event.key === 'ArrowLeft') card.current?.fling(false)
      if (event.key === 'ArrowRight') card.current?.fling(true)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [match])

  return (
    <>
      {error && (
        <p className="notice" role="alert">
          {error.message} {!top && <button className="link" onClick={deal}>Try again</button>}
        </p>
      )}

      {top && (
        <div className="deck-layout">
          <div className="deck">
            {deck[1] && <div className="card card-next" key={deck[1].pet.id} aria-hidden="true"><PetPicture pet={deck[1].pet} /></div>}
            <SwipeCard key={top.pet.id} ref={card} pet={top.pet} score={top.compatibility.total} onSwipe={swiped} />
          </div>
          <div className="deck-actions">
            <button className="button pass" onClick={() => card.current.fling(false)}><Icon name="pass" />Pass</button>
            <button className="button ball" onClick={() => card.current.fling(true)}><Icon name="like" />Like</button>
          </div>
          <Compatibility mine={pet} theirs={top.pet} compatibility={top.compatibility} />
        </div>
      )}

      {deck?.length === 0 && !error && (
        <div className="empty">
          <h2>{pet.name} has met everyone for now</h2>
          <p>New {pet.breed.species === 'DOG' ? 'dogs' : 'cats'} will show up here as they join.</p>
          <button className="button primary" onClick={deal}>Check again</button>
        </div>
      )}

      {match && <MatchDialog match={match} onClose={() => setMatch(null)} />}
    </>
  )
}

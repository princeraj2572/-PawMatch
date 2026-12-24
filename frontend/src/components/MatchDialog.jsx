import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import PetPicture from './PetPicture.jsx'

const EXIT = 150

export default function MatchDialog({ match, onClose }) {
  const dialog = useRef(null)
  const [mood, setMood] = useState()
  const navigate = useNavigate()
  const { myPet, theirPet } = match

  useEffect(() => {
    dialog.current.showModal()
    // Both pets perk up once the leash has clipped on.
    const timer = setTimeout(() => setMood({ energy: 5, sociability: 5 }), 620)
    return () => clearTimeout(timer)
  }, [])

  return (
    <dialog ref={dialog} className="dialog match-dialog" onClose={() => setTimeout(onClose, EXIT)} aria-labelledby="match-title">
      <div className="match-pair">
        <PetPicture pet={myPet} mood={mood} />
        <PetPicture pet={theirPet} mood={mood} />
        <svg viewBox="0 0 200 72" aria-hidden="true">
          <path pathLength="1" d="M6 6 C50 82 150 82 194 6" fill="none" stroke="#ffdd33" strokeWidth="9" strokeLinecap="round" />
        </svg>
      </div>
      <h2 id="match-title">{myPet.name} and {theirPet.name} like each other</h2>
      <p>{theirPet.ownerName} can chat with you now.</p>
      <button className="button ball" onClick={() => navigate(`/matches/${match.id}`)}>Say hello</button>
      <button className="button quiet-on-blue" onClick={() => dialog.current.close()}>Keep swiping</button>
    </dialog>
  )
}

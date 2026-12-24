import { useEffect, useRef } from 'react'
import PetPicture from './PetPicture.jsx'

export default function MatchDialog({ match, onClose }) {
  const dialog = useRef(null)
  const { myPet, theirPet } = match

  useEffect(() => dialog.current.showModal(), [])

  return (
    <dialog ref={dialog} className="dialog match-dialog" onClose={onClose} aria-labelledby="match-title">
      <div className="match-pair">
        <PetPicture pet={myPet} />
        <PetPicture pet={theirPet} />
        <svg viewBox="0 0 200 50" aria-hidden="true">
          <path pathLength="1" d="M20 6 C50 58 150 58 180 6" fill="none" stroke="#ffdd33" strokeWidth="6" strokeLinecap="round" />
        </svg>
      </div>
      <h2 id="match-title">{myPet.name} and {theirPet.name} like each other</h2>
      <p>{theirPet.name} lives with {theirPet.ownerName} in {theirPet.city}.</p>
      <button className="button ball" onClick={() => dialog.current.close()}>Keep swiping</button>
    </dialog>
  )
}

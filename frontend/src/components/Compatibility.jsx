import { closeness, TRAITS } from '../pet.js'
import PetPicture from './PetPicture.jsx'

/** The score for a pair, with each trait drawn as a leash: the shorter it is, the more alike they are. */
export default function Compatibility({ mine, theirs, compatibility }) {
  return (
    <section className="compat" aria-label={`Compatibility of ${mine.name} and ${theirs.name}`}>
      <div className="compat-score">
        <strong>{compatibility.total}</strong>
        <p>{verdict(compatibility.total)} for {mine.name}<span>out of 100</span></p>
      </div>

      <div className="compat-part">
        <h3>Temperament<span>{compatibility.temperament}</span></h3>
        <div className="compat-key">
          <p data-tag="mine"><PetPicture pet={mine} />{mine.name}</p>
          <p data-tag="theirs"><PetPicture key={theirs.id} pet={theirs} />{theirs.name}</p>
        </div>
        {TRAITS.map(({ key, label }) => (
          <Leash key={key} label={label} mine={mine.temperament[key]} theirs={theirs.temperament[key]}
            note={key === 'assertiveness' ? clash : closeness} />
        ))}
      </div>

      <div className="compat-part">
        <h3>Breed<span>{compatibility.breed}</span></h3>
        <p>{compatibility.breedNote}</p>
      </div>
    </section>
  )
}

function Leash({ label, mine, theirs, note }) {
  // The track is a size container, so 25cqw is one step along it.
  const at = (value) => `translateX(${(value - 1) * 25}cqw)`
  return (
    <div className="leash">
      <p>{label}<span>{note(mine, theirs)}</span></p>
      <div className="leash-track" aria-hidden="true">
        <div className="leash-lead" style={{ transform: `${at(Math.min(mine, theirs))} scaleX(${Math.abs(mine - theirs) / 4})` }} />
        <i data-tag="mine" style={{ transform: at(mine) }} />
        <i data-tag="theirs" data-half={mine === theirs || undefined} style={{ transform: at(theirs) }} />
      </div>
    </div>
  )
}

const clash = (a, b) => (a + b <= 6 ? "Won't clash" : a + b <= 8 ? 'Might clash' : 'Both want to lead')

export const verdict = (total) =>
  total >= 85 ? 'A great fit' : total >= 70 ? 'A good fit' : total >= 50 ? 'Worth a try' : 'A tricky fit'

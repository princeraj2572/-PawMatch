import { TRAITS } from '../pet.js'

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
        <p className="compat-key">
          <i data-tag="mine" />{mine.name}<i data-tag="theirs" />{theirs.name}
        </p>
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
  const at = (value) => `${(value - 1) * 25}%`
  return (
    <div className="leash">
      <p>{label}<span>{note(mine, theirs)}</span></p>
      <div className="leash-track" aria-hidden="true">
        <div className="leash-lead" style={{ left: at(Math.min(mine, theirs)), right: `calc(100% - ${at(Math.max(mine, theirs))})` }} />
        {mine === theirs
          ? <i data-tag="both" style={{ left: at(mine) }} />
          : <><i data-tag="mine" style={{ left: at(mine) }} /><i data-tag="theirs" style={{ left: at(theirs) }} /></>}
      </div>
    </div>
  )
}

const closeness = (a, b) => ['The same', 'Close', 'Some difference', 'Quite different', 'Opposites'][Math.abs(a - b)]
const clash = (a, b) => (a + b <= 6 ? "Won't clash" : a + b <= 8 ? 'Might clash' : 'Both want to lead')

export const verdict = (total) =>
  total >= 85 ? 'A great fit' : total >= 70 ? 'A good fit' : total >= 50 ? 'Worth a try' : 'A tricky fit'

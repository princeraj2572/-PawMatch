import { useState } from 'react'
import Portrait from './Portrait.jsx'

const COLLIE = { species: 'DOG', ears: 'folded', coat: '#2B2D3A', accent: '#FFFFFF', marking: 'blaze' }
const GOLDEN = { species: 'DOG', ears: 'floppy', coat: '#D9973F', accent: '#F2D09A', marking: 'plain' }

const VERDICTS = [
  'They would happily run all day together.',
  'Pepper has found someone who keeps up.',
  'They would get on, with a few breaks.',
  'Pepper would be waiting around a lot.',
  'Pepper would wear them out in minutes.',
]

/** Lets a visitor feel the idea before signing up: the more alike two pets are, the shorter the leash. */
export default function EnergyDemo() {
  const [energy, setEnergy] = useState(2)
  const gap = 5 - energy

  return (
    <div className="demo">
      <label>
        <span>Pepper never stops. How lively is your dog?</span>
        <input type="range" min="1" max="5" value={energy} aria-valuetext={`${energy} of 5`} onChange={(e) => setEnergy(Number(e.target.value))} />
      </label>
      <output>{VERDICTS[gap]}</output>
      <div className="demo-pair" aria-hidden="true">
        <Portrait breed={COLLIE} temperament={{ energy: 5, playfulness: 3, sociability: 5, assertiveness: 2 }} collar="#ffdd33" />
        <div className="demo-yours" style={{ transform: `translateX(${gap * 6}cqw)` }}>
          <Portrait breed={GOLDEN} temperament={{ energy, playfulness: energy, sociability: energy, assertiveness: 2 }} collar="#ffdd33" />
        </div>
        <svg viewBox="0 0 100 40" preserveAspectRatio="none" style={{ transform: `scaleX(${(20 + gap * 6) / 44})` }}>
          <path d="M1 3 C22 46 78 46 99 3" fill="none" stroke="#ffdd33" strokeWidth="6" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
    </div>
  )
}

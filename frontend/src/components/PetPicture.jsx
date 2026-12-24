import Portrait from './Portrait.jsx'

const FIELDS = ['sky', 'ball', 'blue']

/** A pet's photo, or its portrait on a colour field when there is no photo. */
export default function PetPicture({ pet, className = '' }) {
  const field = FIELDS[pet.id % 3]
  return (
    <div className={`picture ${className}`} data-field={field}>
      {pet.photoUrl
        ? <img src={pet.photoUrl} alt={`${pet.name}, ${pet.breed.name}`} draggable="false" />
        : <Portrait breed={pet.breed} temperament={pet.temperament} title={`Portrait of ${pet.name}, ${pet.breed.name}`}
            collar={field === 'blue' ? '#ffdd33' : '#2746e8'} />}
    </div>
  )
}

import Portrait from './Portrait.jsx'

const FIELDS = ['sky', 'ball', 'blue']

/**
 * A pet's photo, or its portrait on a colour field when there is no photo. `mood` overrides parts of
 * the temperament for a moment, such as `{ energy: 1 }` for a sleepy face.
 */
export default function PetPicture({ pet, mood }) {
  const field = FIELDS[pet.id % 3]
  return (
    <div className="picture" data-field={field}>
      {pet.photoUrl
        ? <img src={pet.photoUrl} alt={`${pet.name}, ${pet.breed.name}`} draggable="false" />
        : <Portrait breed={pet.breed} temperament={{ ...pet.temperament, ...mood }} title={`Portrait of ${pet.name}, ${pet.breed.name}`}
            collar={field === 'blue' ? '#ffdd33' : '#2746e8'} />}
    </div>
  )
}

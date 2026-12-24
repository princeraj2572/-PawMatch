import { Link } from 'react-router'
import PetPicture from '../components/PetPicture.jsx'
import { age } from '../pet.js'
import { useSession } from '../session.jsx'
import { useTitle } from '../title.js'

export default function Pets() {
  const { pets } = useSession()
  useTitle('My pets')

  if (pets.length === 0) {
    return (
      <main className="empty">
        <h1>No pets yet</h1>
        <p>Add your dog or cat so we can find them some friends.</p>
        <Link className="button primary" to="/pets/new">Add a pet</Link>
      </main>
    )
  }

  return (
    <main className="pets">
      <div className="pets-top">
        <h1>My pets</h1>
        <Link className="button primary" to="/pets/new">Add a pet</Link>
      </div>
      <ul>
        {pets.map((pet) => (
          <li key={pet.id}>
            <Link to={`/pets/${pet.id}`}>
              <PetPicture pet={pet} />
              <h2>{pet.name}</h2>
              <p>{pet.breed.name}, {age(pet.birthDate).toLowerCase()}</p>
              <u>Edit profile</u>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  )
}

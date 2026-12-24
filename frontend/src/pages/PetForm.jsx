import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { api, withoutField } from '../api.js'
import Field from '../components/Field.jsx'
import Portrait from '../components/Portrait.jsx'
import { shrinkPhoto, TRAITS } from '../pet.js'
import { useSession } from '../session.jsx'
import { useTitle } from '../title.js'

const NEW_PET = { name: '', birthDate: '', bio: '', temperament: { energy: 3, playfulness: 3, sociability: 3, assertiveness: 3 } }

export default function PetForm() {
  const { petId } = useParams()
  const { pets, setPets } = useSession()
  const navigate = useNavigate()
  const location = useLocation()
  const existing = pets.find((p) => p.id === Number(petId))

  const [breeds, setBreeds] = useState(null)
  const [form, setForm] = useState(existing ?? NEW_PET)
  const [species, setSpecies] = useState(existing?.breed.species ?? 'DOG')
  const [breedId, setBreedId] = useState(existing?.breed.id ?? '')
  const [photo, setPhoto] = useState(existing?.photoUrl ? { url: existing.photoUrl } : null)
  const [error, setError] = useState(location.state?.error ?? null)
  const [busy, setBusy] = useState(false)
  const removal = useRef(null)
  useTitle(existing ? `Edit ${existing.name}` : 'Add a pet')

  useEffect(() => { api.get('/breeds').then(setBreeds, setError) }, [])

  if (petId && !existing) {
    return (
      <main className="empty">
        <h1>That pet isn't on your list</h1>
        <button className="button primary" onClick={() => navigate('/pets')}>See my pets</button>
      </main>
    )
  }

  const options = breeds?.filter((b) => b.species === species) ?? []
  const breed = options.find((b) => b.id === breedId) ?? options.find((b) => /mixed|shorthair/i.test(b.name)) ?? existing?.breed
  const set = (key) => (event) => setForm({ ...form, [key]: event.target.value })
  const store = (pet) => setPets((all) => (all.some((p) => p.id === pet.id) ? all.map((p) => (p.id === pet.id ? pet : p)) : [...all, pet]))
  const fields = error?.fields ?? {}

  const choosePhoto = async (event) => {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    try {
      const blob = await shrinkPhoto(file)
      setPhoto({ url: URL.createObjectURL(blob), blob })
      setError(null)
    } catch {
      setError({ message: "Your browser can't open that photo. Try a JPEG or PNG." })
    }
  }

  const save = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    let pet
    try {
      const { name, birthDate, bio, temperament } = form
      const body = { breedId: breedId || null, name, birthDate: birthDate || null, bio, temperament }
      pet = existing ? await api.put(`/pets/${petId}`, body) : await api.post('/pets', body)
      if (photo?.blob) {
        const upload = new FormData()
        upload.append('photo', photo.blob, 'photo.jpg')
        pet = await api.post(`/pets/${pet.id}/photo`, upload)
      } else if (!photo && pet.photoUrl) {
        pet = await api.delete(`/pets/${pet.id}/photo`)
      }
      store(pet)
      navigate('/pets')
    } catch (e) {
      setBusy(false)
      setError(e)
      // The pet was saved but its photo wasn't, so carry on editing it rather than adding it twice.
      if (pet && !existing) {
        store(pet)
        navigate(`/pets/${pet.id}`, { replace: true, state: { error: { message: `${pet.name} is saved, but the photo didn't upload. Add it again.` } } })
      }
    }
  }

  const remove = async () => {
    try {
      await api.delete(`/pets/${petId}`)
      setPets((all) => all.filter((p) => p.id !== existing.id))
      navigate('/pets')
    } catch (e) {
      removal.current.close()
      setError(e)
    }
  }

  return (
    <main className="pet-form">
      <div className="pet-preview">
        <div className="picture" data-field="sky">
          {photo ? <img src={photo.url} alt="" /> : breed && <Portrait breed={breed} temperament={form.temperament} />}
        </div>
        <label className="button quiet">
          {photo ? 'Change photo' : 'Add a photo'}
          <input type="file" accept="image/*" className="visually-hidden" onChange={choosePhoto} />
        </label>
        {photo
          ? <button type="button" className="link" onClick={() => setPhoto(null)}>Remove photo</button>
          : <p>Without a photo, other owners see this portrait. It follows your pet's breed and temperament.</p>}
      </div>

      <form onSubmit={save} onChange={(e) => setError((now) => withoutField(now, e.target.name))} noValidate>
        <h1>{existing ? `Edit ${existing.name}` : 'Add a pet'}</h1>

        {!existing && (
          <fieldset className="segmented">
            <legend>Species</legend>
            {[['DOG', 'Dog'], ['CAT', 'Cat']].map(([value, label]) => (
              <label key={value}>
                <input type="radio" name="species" checked={species === value} onChange={() => { setSpecies(value); setBreedId('') }} />
                {label}
              </label>
            ))}
          </fieldset>
        )}

        <div className="field-row">
          <Field label="Name" name="name" value={form.name} onChange={set('name')} maxLength={40} error={fields.name} />
          <Field label="Birthday" name="birthDate" type="date" value={form.birthDate} onChange={set('birthDate')} max={new Date().toLocaleDateString('en-CA')}
            error={fields.birthDate} hint="A good guess is fine" />
        </div>
        <Field label="Breed" name="breedId" as="select" value={breedId} onChange={(e) => setBreedId(Number(e.target.value))} error={fields.breedId}>
          <option value="" disabled>Choose a breed</option>
          {options.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </Field>

        <fieldset className="traits">
          <legend>Temperament</legend>
          {TRAITS.map(({ key, label, low, high }) => (
            <label key={key}>
              <span>{label}<b>{form.temperament[key]} of 5</b></span>
              <input type="range" min="1" max="5" value={form.temperament[key]} aria-valuetext={`${form.temperament[key]} of 5`}
                onChange={(e) => setForm({ ...form, temperament: { ...form.temperament, [key]: Number(e.target.value) } })} />
              <small><span>{low}</span><span>{high}</span></small>
            </label>
          ))}
        </fieldset>

        <Field label="About them" name="bio" as="textarea" rows={3} maxLength={300} value={form.bio} onChange={set('bio')} error={fields.bio}
          hint="Favourite games, quirks, anything another owner should know" />

        {error && <p className="notice" role="alert">{error.message}</p>}
        <div className="form-actions">
          <button className="button primary" disabled={busy}>{existing ? (busy ? 'Saving changes' : 'Save changes') : (busy ? 'Adding pet' : 'Add pet')}</button>
          {existing && <button type="button" className="link danger" onClick={() => removal.current.showModal()}>Remove {existing.name}</button>}
        </div>
      </form>

      {existing && (
        <dialog ref={removal} className="dialog" aria-labelledby="remove-title">
          <h2 id="remove-title">Remove {existing.name}?</h2>
          <p>This also deletes {existing.name}'s matches and chats, for you and for the other owners. It can't be undone.</p>
          <div className="form-actions">
            <button className="button danger" onClick={remove}>Remove {existing.name}</button>
            <button className="button quiet" onClick={() => removal.current.close()}>Keep {existing.name}</button>
          </div>
        </dialog>
      )}
    </main>
  )
}

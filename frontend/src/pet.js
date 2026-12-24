export const TRAITS = [
  { key: 'energy', label: 'Energy', low: 'Naps all day', high: 'Never stops' },
  { key: 'playfulness', label: 'Playfulness', low: 'Watches politely', high: 'Always has a toy' },
  { key: 'sociability', label: 'Sociability', low: 'Prefers people', high: 'Greets everyone' },
  { key: 'assertiveness', label: 'Assertiveness', low: 'Lets others lead', high: 'Runs the show' },
]

export function age(birthDate) {
  const born = new Date(birthDate)
  const now = new Date()
  let months = (now.getFullYear() - born.getFullYear()) * 12 + now.getMonth() - born.getMonth()
  if (now.getDate() < born.getDate()) months--
  if (months < 1) return 'Under a month old'
  if (months < 12) return months === 1 ? '1 month old' : `${months} months old`
  const years = Math.floor(months / 12)
  return years === 1 ? '1 year old' : `${years} years old`
}

/** Phones take huge, sideways photos. The browser turns them upright and shrinks them before upload. */
export async function shrinkPhoto(file) {
  const image = await createImageBitmap(file)
  const scale = Math.min(1, 1000 / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.width * scale)
  canvas.height = Math.round(image.height * scale)
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.88))
}

export const closeness = (a, b) => ['The same', 'Close', 'Some difference', 'Quite different', 'Opposites'][Math.abs(a - b)]

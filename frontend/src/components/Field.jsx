import { useId } from 'react'

export default function Field({ label, hint, error, as: Input = 'input', children, ...props }) {
  const id = useId()
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <Input id={id} aria-invalid={!!error} aria-describedby={error || hint ? id + 'note' : undefined} {...props}>
        {children}
      </Input>
      {(error || hint) && <p id={id + 'note'} className={error ? 'field-error' : 'field-hint'}>{error || hint}</p>}
    </div>
  )
}

import { useId } from 'react'
import { errorClass, fieldClass, hintClass, labelClass } from './fieldStyles'

export default function Input({ label, error, hint, hideLabel = false, id, className = '', ...props }) {
  const autoId = useId()
  const inputId = id ?? autoId
  const messageId = `${inputId}-message`

  return (
    <div className={className}>
      {label && (
        <label htmlFor={inputId} className={hideLabel ? 'sr-only' : labelClass}>
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? messageId : undefined}
        className={fieldClass(Boolean(error))}
        {...props}
      />
      {error ? (
        <p id={messageId} className={errorClass}>
          {error}
        </p>
      ) : hint ? (
        <p id={messageId} className={hintClass}>
          {hint}
        </p>
      ) : null}
    </div>
  )
}

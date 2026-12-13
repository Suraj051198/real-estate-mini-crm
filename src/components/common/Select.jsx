import { useId } from 'react'
import { errorClass, fieldClass, labelClass } from './fieldStyles'

/**
 * options: ['A', 'B'] or [{ value: 'a', label: 'A' }]
 * placeholder: adds a first option with value "" (e.g. "All statuses").
 */
export default function Select({
  label,
  options,
  placeholder,
  error,
  hideLabel = false,
  id,
  className = '',
  ...props
}) {
  const autoId = useId()
  const selectId = id ?? autoId
  const errorId = `${selectId}-error`

  return (
    <div className={className}>
      {label && (
        <label htmlFor={selectId} className={hideLabel ? 'sr-only' : labelClass}>
          {label}
        </label>
      )}
      <select
        id={selectId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`${fieldClass(Boolean(error))} pr-8`}
        {...props}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((option) => {
          const { value, label: text } =
            typeof option === 'string' ? { value: option, label: option } : option
          return (
            <option key={value} value={value}>
              {text}
            </option>
          )
        })}
      </select>
      {error && (
        <p id={errorId} className={errorClass}>
          {error}
        </p>
      )}
    </div>
  )
}

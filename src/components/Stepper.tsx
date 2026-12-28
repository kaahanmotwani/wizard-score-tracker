interface Props {
  label: string
  value: number | null
  max: number
  onChange: (value: number) => void
}

/** A big-button number picker that's easy to use on a phone. */
export function Stepper({ label, value, max, onChange }: Props) {
  const v = value ?? 0
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" aria-label={`Decrease ${label}`} disabled={value === null || v <= 0} onClick={() => onChange(v - 1)}>
        −
      </button>
      <output aria-live="polite" className={value === null ? 'empty' : ''}>
        {value ?? '?'}
      </output>
      <button type="button" aria-label={`Increase ${label}`} disabled={value !== null && v >= max} onClick={() => onChange(value === null ? 0 : v + 1)}>
        +
      </button>
    </div>
  )
}

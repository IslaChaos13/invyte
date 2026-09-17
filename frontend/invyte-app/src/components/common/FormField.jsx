export default function FormField({
  id,
  label,
  error,
  hint,
  as = 'input',
  className = "",
  labelClassName = "",
  wrapperClassName = "",
  children,
  ...inputProps
}) {
  const Tag = as
return (
    <div className={`form-field ${wrapperClassName}`}>
      <label htmlFor={id} className={labelClassName}>
        {label}
      </label>
      <Tag
        id={id}
        className={className}
        aria-describedby={hint ? `${id}-hint` : undefined}
        aria-invalid={error ? true : undefined}
        {...inputProps}>
        {children}
      </Tag>
      {hint && !error && (
        <span id={`${id}-hint`} className='field-hint'>{hint}</span>
      )}
      {error && <span className='field-error'>{error}</span>}
    </div>
  )
}
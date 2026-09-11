export default function FormField({
  id,
  label,
  error,
  as = 'input',
  className = "",
  labelClassName = "",
  wrapperClassName = "",
  children,
  ...inputProps
}) {
  const Tag = as
  return (
    <div className={`flex flex-col gap-1 ${wrapperClassName}`}>
      <label htmlFor={id} className={`text-info text-sm ${labelClassName}`}>
        <span className='label-text text-primary'>{label}</span>
      </label>
      <Tag
        id={id}
        className={`input input-bordered w-full text-secondary ${className}`}
        {...inputProps}>
        {children}
      </Tag>
      {error && <span className='form-field-error'>{error}</span>}
    </div>
  )
}
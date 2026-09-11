function FormField({ id, label, error, ...inputProps }) {
  return (
    <div className='flex flex-col gap-1'>
      <label htmlFor={id} className='text-info text-sm'><span className='label-text'>{label}</span></label>
      <input className='input input-bordered w-full text-accent ' id={id} {...inputProps} />
      { error && <span className='form-field-error'>{error}</span>}
    </div>
  )
}

export default FormField;
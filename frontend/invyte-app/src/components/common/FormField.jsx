function FormField({ id, label, error, ...inputProps }) {
  return (
    <div className='form-field form-control w-full'>
      <label htmlFor={id}><span className='label-text p-2 text-secondary'>{label}</span></label>
      <input className='input input-bordered w-full p-2' id={id} {...inputProps} />
      { error && <span className='form-field-error'>{error}</span>}
    </div>
  )
}

export default FormField;
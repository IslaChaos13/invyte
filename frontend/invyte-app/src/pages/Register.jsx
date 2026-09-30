import { useState } from 'react';
import { useAuth } from '../context/AuthContext'
import { useNavigate, useSearchParams } from 'react-router-dom';
import FormField from '../components/common/FormField';
import { validateEmail, validatePhone, validatePassword } from '../utils/validation';
import { home, hero } from '../assets/assetindex'

export default function Register({ onClose, onSuccess, isModal = false }) {

  const nav = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || null
  const { register, createUser, user: currentUser } = useAuth();
  const isAdmin = currentUser?.role === 'admin'

  const initialForm = { rank: '', first_name: '', last_name: '', email: '', phone: '', password: '', duty_title: '' };

  const initialFormA = { rank: '', first_name: '', role: '', last_name: '', email: '', phone: '', password: '', duty_title: '' };

  const [form, setForm] = useState(isAdmin ? initialFormA : initialForm);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [formError, setFormError] = useState({ email: '', phone: '' });

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));

    if (name === 'email') setFormError((prev) => ({ ...prev, email: validateEmail(value) }))
    if (name === 'phone') setFormError((prev) => ({ ...prev, phone: validatePhone(value) }))
  }

  async function handleRegister(e) {
    e.preventDefault();
    setError('');

    const emailError = validateEmail(form.email)
    const phoneError = validatePhone(form.phone)
    const passwordError = validatePassword(form.password)

    const errors = [emailError, phoneError, passwordError].filter(Boolean);

    if (errors.length > 0) {
      setError(errors.join(' '));
      return;
    }

    setStatus('submitting');

    try {

      const newUser = isAdmin ? await createUser(form) : await register(form);

      const { password, ...formField } = form;
      const completeUser = { ...formField, ...newUser }

      setStatus('idle');
      setForm(isAdmin ? initialFormA : initialForm);

      if (onSuccess) {
        onSuccess(completeUser);
        return;
      }

      nav(redirectTo || '/');
    } catch (err) {

      setStatus('idle');
      setError(err.message);
    }
  }



  return (
    <div className={isModal ? '' :'create-event'}>
      {!isAdmin && (
        <div className="register-hero">
          <img src={hero} alt="" />
        </div>
      )}

      <div className="register-header">
        {!isAdmin && (
          <>
            <a
              className="register-back-link"
              onClick={() => nav(redirectTo ? `/?redirect=${encodeURIComponent(redirectTo)}` : '/')}
            >
              <img src={home} alt="Back" style={{ width: 40, height: 40, verticalAlign: 'middle' }} />
            </a>
            <h1 className='text-center'>CREATE ACCOUNT</h1>
            <p className="text-center submit-note">Get started with Invyte</p>
          </>
        )}
      </div>

        <form
        className={isModal ? 'flex flex-col gap-5' : 'create-event-form'}
        onSubmit={handleRegister}
      >

        {error && <p className="field-error" style={{ textAlign: 'center' }}>{error}</p>}

        <FormField
          id="rank"
          label="Rank"
          name="rank"
          type="text"
          placeholder="Rank"
          value={form.rank}
          onChange={handleChange}
          required
        />

        <div className="form-row">

          <FormField
            id="first_name"
            label="First Name"
            name="first_name"
            type="text"
            placeholder="First Name"
            value={form.first_name}
            onChange={handleChange}
            required
          />



          <FormField
            id="last_name"
            label="Last Name"
            name="last_name"
            type="text"
            placeholder="Last Name"
            value={form.last_name}
            onChange={handleChange}
            required
          />

        </div>

        {isAdmin && (

          <FormField
            label='Role'
            as='select'
            id='role'
            name='role'
            value={form.role}
            onChange={handleChange}
          >
            <option value='' disabled>Select role</option>
            <option value='user'>User</option>
            <option value='host'>Host</option>
            <option value='admin'>Admin</option>
          </FormField>

        )}

        
          <FormField
            id="duty_title"
            label="Duty Title"
            name="duty_title"
            type="text"
            placeholder="e.g. Event Coordinator"
            value={form.duty_title}
            onChange={handleChange}
          />
    
       
          <FormField
            id="email"
            label="Email"
            name="email"
            type="email"
            placeholder="example@invyte.com"
            value={form.email}
            onChange={handleChange}
          />
          {formError.email && <span className="field-error">{formError.email}</span>}
   

        <div className="form-row">
       
            <FormField
              id="phone"
              label="Phone"
              name="phone"
              type="tel"
              placeholder="(123) 456-7890"
              value={form.phone}
              onChange={handleChange}
            />
            {formError.phone && <span className="field-error">{formError.phone}</span>}
            
            <FormField
              id="password"
              label="Password"
              name="password"
              type="password"
              placeholder="*********"
              value={form.password}
              onChange={handleChange}
              required
            />
    
        </div>

        <button type="submit" className="submit-btn" disabled={status === 'submitting'}>
          {status === 'submitting' ? 'Creating Account' : 'Create Account'}
        </button>

      </form>
    </div>
  );
}
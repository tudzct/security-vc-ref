import { useEffect, useRef, useState, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../../api/auth';
import type { ApiError } from '../../api/types';
import { useAuth } from '../../hooks/useAuth';
import eyeOuter from '../../assets/login/context-002.svg';
import eyeInner from '../../assets/login/context-003.svg';
import google1 from '../../assets/login/context-005.svg';
import google2 from '../../assets/login/context-006.svg';
import google3 from '../../assets/login/context-007.svg';
import google4 from '../../assets/login/context-008.svg';

type Field = 'fullName' | 'email' | 'password' | 'confirmPassword';
type Errors = Partial<Record<Field | 'api', string>>;
const fields: readonly { key: Field; label: string; type: string; placeholder: string; autoComplete: string }[] = [
  { key: 'fullName', label: 'Name', type: 'text', placeholder: 'Tanzir Rahman', autoComplete: 'name' },
  { key: 'email', label: 'Email Address', type: 'email', placeholder: 'hello@example.com', autoComplete: 'email' },
  { key: 'password', label: 'Password', type: 'password', placeholder: '••••••••••••••', autoComplete: 'new-password' },
  { key: 'confirmPassword', label: 'Confirm Password', type: 'password', placeholder: '••••••••••••••', autoComplete: 'new-password' },
];
export function SignUpForm() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const values = { fullName, email, password, confirmPassword };
  const setters = { fullName: setFullName, email: setEmail, password: setPassword, confirmPassword: setConfirmPassword };
  const pending = useRef<AbortController | null>(null);
  const navigate = useNavigate();
  const { signIn } = useAuth();
  useEffect(() => () => { pending.current?.abort(); }, []);
  async function handleSignUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const validation: Errors = {};
    for (const field of fields) if (!values[field.key].trim()) validation[field.key] = `${field.label} cannot be blank.`;
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) validation.email = 'Enter a valid email address.';
    if (fullName.length > 255) validation.fullName = 'Name must not exceed 255 characters.';
    if (email.length > 254) validation.email = 'Email must not exceed 254 characters.';
    if (new TextEncoder().encode(password).length > 72) validation.password = 'Password must not exceed 72 bytes.';
    if (confirmPassword.trim() && password !== confirmPassword) validation.confirmPassword = 'Passwords do not match.';
    setErrors(validation);
    if (Object.keys(validation).length) return;
    const controller = new AbortController();
    pending.current = controller;
    setIsLoading(true);
    try {
      const result = await register({ fullName, email, password, 'confirm Password': confirmPassword }, controller.signal);
      if (controller.signal.aborted) return;
      signIn({ accessToken: result.token, user: result.user }, false);
      navigate('/');
    } catch (error: unknown) {
      if (controller.signal.aborted) return;
      const feedback: Errors = {};
      const message: unknown = isAxiosError<ApiError>(error) ? error.response?.data.message : undefined;
      if (message === 'This email is already registered.') feedback.email = message;
      else if (message === 'Passwords do not match.') feedback.confirmPassword = message;
      else if (Array.isArray(message)) {
        for (const item of message) {
          if (typeof item !== 'string') continue;
          const field = item.startsWith('confirm Password') ? 'confirmPassword' : fields.find((candidate) => item.startsWith(candidate.key))?.key;
          if (field) feedback[field] = item;
        }
      } else if (typeof message === 'string' && message.startsWith('password ')) feedback.password = message;
      if (!Object.keys(feedback).length) feedback.api = 'Unable to sign up. Please try again.';
      setErrors(feedback);
    } finally {
      pending.current = null;
      if (!controller.signal.aborted) setIsLoading(false);
    }
  }
  return <div className="signup-content" data-node-id="611:2614">
    <div className="signup-brand"><h1><strong>FINE</strong><span>bank.</span><strong>IO</strong></h1></div>
    <h2>Create an account</h2>
    <form className="signup-form" noValidate aria-busy={isLoading} onSubmit={(event) => { void handleSignUp(event); }}>
      <div className="signup-fields">
        {fields.map((field) => <div className="signup-field" key={field.key} data-design-element={field.key}>
          <label htmlFor={`signup-${field.key}`}>{field.label}</label>
          <div className="signup-input-wrap">
            <input id={`signup-${field.key}`} type={field.type} autoComplete={field.autoComplete} placeholder={field.placeholder} value={values[field.key]} onChange={(event) => { setters[field.key](event.target.value); }} className={`signup-input signup-${field.key}`} aria-invalid={Boolean(errors[field.key])} aria-describedby={errors[field.key] ? `signup-${field.key}-error` : undefined} />
            {field.key === 'password' && <span className="signup-eye" aria-hidden="true"><img src={eyeOuter} alt="" /><img src={eyeInner} alt="" /></span>}
          </div>
          {errors[field.key] && <p id={`signup-${field.key}-error`} className="signup-error" role="alert">{errors[field.key]}</p>}
        </div>)}
      </div>
      <p className="signup-terms">By continuing, you agree to our <span>terms of service.</span></p>
      {errors.api && <p className="signup-error" role="alert">{errors.api}</p>}
      <button className="signup-primary" type="submit" disabled={isLoading}>{isLoading && <span className="signup-spinner" aria-hidden="true" />}Sign up</button>
    </form>
    <div className="signup-divider"><span>or sign up with</span></div>
    <button type="button" aria-disabled="true" className="signup-google"><span className="signup-google-icon">{[google1, google2, google3, google4].map((asset) => <img key={asset} src={asset} alt="" />)}</span>Continue with Google</button>
    <p className="signup-signin">Already have an account? <Link to="/login">Sign in here</Link></p>
  </div>;
}

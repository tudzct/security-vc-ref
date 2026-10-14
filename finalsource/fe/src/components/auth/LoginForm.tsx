import { useEffect, useRef, useState, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { useNavigate } from 'react-router-dom';
import { login } from '../../api/auth';
import type { ApiError } from '../../api/types';
import { useAuth } from '../../hooks/useAuth';
import tick from '../../assets/login/context-001.svg';
import eyeOuter from '../../assets/login/context-002.svg';
import eyeInner from '../../assets/login/context-003.svg';
import line from '../../assets/login/context-004.svg';
import google1 from '../../assets/login/context-005.svg';
import google2 from '../../assets/login/context-006.svg';
import google3 from '../../assets/login/context-007.svg';
import google4 from '../../assets/login/context-008.svg';
export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; api?: string }>({});
  const pending = useRef<AbortController | null>(null);
  const navigate = useNavigate();
  const { signIn } = useAuth();
  useEffect(() => () => { pending.current?.abort(); }, []);
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const validation: typeof errors = {};
    if (!email.trim()) validation.email = 'Email cannot be blank.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) validation.email = 'Enter a valid email address.';
    if (!password.trim()) validation.password = 'Password cannot be blank.';
    setErrors(validation);
    if (Object.keys(validation).length) return;
    const controller = new AbortController();
    pending.current = controller;
    setIsLoading(true);
    try {
      const result = await login(email, password, controller.signal);
      if (controller.signal.aborted) return;
      signIn(result, rememberMe);
      navigate('/');
    } catch (error: unknown) {
      if (controller.signal.aborted) return;
      let message = 'Unable to sign in. Please try again.';
      if (isAxiosError<ApiError>(error)) {
        if (error.response?.status === 401) message = 'Incorrect email or password.';
        else if (typeof error.response?.data.message === 'string') message = error.response.data.message;
      }
      setErrors({ api: message });
    } finally {
      pending.current = null;
      if (!controller.signal.aborted) setIsLoading(false);
    }
  }
  return (
    <div className="login-content" data-node-id="137:8302">
      <div className="login-main" data-node-id="137:8063">
        <div className="login-brand" data-node-id="137:8062"><h1 data-node-id="137:7957"><strong>FINE</strong><span>bank.</span><strong>IO</strong></h1></div>
        <div className="login-input-section" data-node-id="137:8010">
          <form onSubmit={(event) => { void handleSubmit(event); }} noValidate className="login-form" data-node-id="137:8011" aria-busy={isLoading}>
            <div className="login-fields" data-node-id="137:8012">
              <div className="login-field" data-node-id="137:8013">
                <label htmlFor="login-email" data-node-id="137:8014">Email Address</label>
                <input id="login-email" type="email" autoComplete="email" placeholder="johndoe@email.com" value={email} onChange={(event) => { setEmail(event.target.value); }} className="login-input login-email" data-node-id="402:5206" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} />
                {errors.email && <p id="email-error" className="login-error" role="alert">{errors.email}</p>}
              </div>
              <div className="login-field" data-node-id="137:8016">
                <div className="login-password-heading" data-node-id="137:8017"><label htmlFor="login-password" data-node-id="137:8018">Password</label><a role="link" aria-disabled="true" tabIndex={0} className="login-forgot" data-node-id="137:8019">Forgot Password?</a></div>
                <div className="login-password-wrap" data-node-id="402:5192">
                  <input id="login-password" type="password" autoComplete="current-password" placeholder="●●●●●●●●●●●●●●" value={password} onChange={(event) => { setPassword(event.target.value); }} className="login-input login-password" aria-invalid={Boolean(errors.password || errors.api)} aria-describedby={errors.password ? 'password-error' : errors.api ? 'login-api-error' : undefined} />
                  <span className="login-eye" data-node-id="402:5244" aria-hidden="true"><img src={eyeOuter} alt="" data-node-id="402:5245" /><img src={eyeInner} alt="" data-node-id="402:5246" /></span>
                </div>
                {errors.password && <p id="password-error" className="login-error" role="alert">{errors.password}</p>}
                {errors.api && <p id="login-api-error" className="login-error" role="alert">{errors.api}</p>}
              </div>
            </div>
            <div className="login-actions" data-node-id="137:8021">
              <label className="login-remember" data-node-id="402:5227"><span className="login-checkbox" data-node-id="402:5228"><input type="checkbox" checked={rememberMe} onChange={(event) => { setRememberMe(event.target.checked); }} /><span className={rememberMe ? 'login-checkbox-fill selected' : 'login-checkbox-fill'} data-node-id="I402:5228;73:526">{rememberMe && <img src={tick} alt="" />}</span></span><span data-node-id="402:5229">Keep me signed in</span></label>
              <button type="submit" disabled={isLoading} className="login-primary" data-node-id="402:5240"><span data-node-id="402:5241">{isLoading && <span className="login-spinner" aria-hidden="true" />}Login</span></button>
            </div>
          </form>
          <div className="login-divider" data-node-id="137:8024"><img src={line} alt="" data-node-id="137:8025" /><span data-node-id="137:8026"><span data-node-id="137:8027">or sign in with</span></span></div>
          <button type="button" aria-disabled="true" className="login-google" data-node-id="402:5501"><span className="login-google-icon" data-node-id="I402:5501;402:5235"><span data-node-id="I402:5501;402:5235;9:696">{[google1, google2, google3, google4].map((asset, index) => <img key={asset} src={asset} alt="" data-node-id={`I402:5501;402:5235;9:${697 + index * 4}`} />)}</span></span><span data-node-id="I402:5501;402:5236">Continue with Google</span></button>
        </div>
      </div>
      <a role="link" tabIndex={0} aria-disabled="true" className="login-create-account" data-node-id="137:8301">Create an account</a>
    </div>
  );
}

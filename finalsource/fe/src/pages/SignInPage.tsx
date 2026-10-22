import { Link, useLocation } from 'react-router-dom';
import { CliconAuthLayout } from '../components/layout/CliconAuthLayout';
import eye from '../assets/clicon/63793.svg';
import arrow from '../assets/clicon/f95d5.svg';
import google from '../assets/clicon/8a088.png';
import apple from '../assets/clicon/f78a0.svg';

export function SignInPage() {
  const location = useLocation();
  const message = typeof location.state === 'object' && location.state !== null && 'message' in location.state && typeof location.state.message === 'string' ? location.state.message : '';
  return (
    <CliconAuthLayout trail={['Home', 'User Account', 'Sign In']}>
      <section className="auth-card signin-card">
        <div className="auth-tabs"><span className="active">Sign In</span><Link to="/sign-up">Sign Up</Link></div>
        {message && <div className="form-success" role="status">{message}</div>}
        <div className="signin-placeholder" aria-label="Sign In destination preview">
          <label>Email Address<input disabled /></label><label><span className="label-row"><span>Password</span><span className="policy-text">Forget Password</span></span><span className="password-field"><input type="password" disabled /><button type="button" disabled aria-label="Show password"><img src={eye} alt="" /></button></span></label>
          <button className="primary-button" type="button" disabled>SIGN IN<img src={arrow} alt="" /></button>
        </div>
        <div className="or-divider"><span>or</span></div><button className="social-button" type="button" disabled><img src={google} alt="" />Login with Google</button><button className="social-button" type="button" disabled><img src={apple} alt="" />Login with Apple</button>
      </section>
    </CliconAuthLayout>
  );
}

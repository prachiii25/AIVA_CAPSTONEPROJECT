import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Auth.css';
import flowerSrc from '../../assets/aiva-flower.png';
import wordmarkSrc from '../../assets/aiva-wordmark.png';
import { LANGUAGES as SITE_LANGUAGES, translations } from '../../translations';

/* ─────────────────────────────────────────────
   Shared Icons
───────────────────────────────────────────── */
function IcoEye({ open }) {
  return open ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/>
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/>
      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/>
      <line x1="2" y1="2" x2="22" y2="22"/>
    </svg>
  );
}

function IcoCheck() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  );
}

function IcoSpinner() {
  return (
    <span className="spin">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
      </svg>
    </span>
  );
}

function IcoGoogle() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );
}

function AIVALogo() {
  return (
    <div className="auth-brand__logo">
      <div className="auth-brand__mark">
        <img className="auth-brand__flower" src={flowerSrc} alt="" aria-hidden="true" />
        <img className="auth-brand__wordmark" src={wordmarkSrc} alt="AIVA" />
      </div>
      <div className="auth-brand__tagline">Kala Clay &amp; Textiles</div>
    </div>
  );
}

/* Password strength */
function pwdScore(pwd) {
  if (!pwd) return 0;
  let s = 0;
  if (pwd.length >= 8) s++;
  if (/[A-Z]/.test(pwd)) s++;
  if (/[0-9]/.test(pwd)) s++;
  if (/[^A-Za-z0-9]/.test(pwd)) s++;
  return s;
}
const STRENGTH_LABEL = ['', 'Weak', 'Fair', 'Good', 'Strong'];
const STRENGTH_COLOR = ['', '#C0532A', '#D4A843', '#8FA89B', '#3D6B52'];

function PasswordStrength({ password }) {
  const s = pwdScore(password);
  if (!password) return null;
  return (
    <div className="pwd-strength">
      <div className="pwd-bars">
        {[1,2,3,4].map(n => (
          <div key={n} className="pwd-bar" style={{ background: n <= s ? STRENGTH_COLOR[s] : undefined }} />
        ))}
      </div>
      <div className="pwd-label" style={{ color: STRENGTH_COLOR[s] }}>{STRENGTH_LABEL[s]}</div>
    </div>
  );
}

/* Form validation */
function validate(f) {
  const e = {};
  if (!f.fullName.trim())              e.fullName = 'Full name is required.';
  if (!f.email)                        e.email = 'Email is required.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = 'Enter a valid email.';
  if (!f.phone.trim())                 e.phone = 'Phone number is required.';
  if (!f.password)                     e.password = 'Password is required.';
  else if (f.password.length < 8)      e.password = 'At least 8 characters required.';
  if (!f.confirmPassword)              e.confirmPassword = 'Please confirm your password.';
  else if (f.password !== f.confirmPassword) e.confirmPassword = 'Passwords do not match.';
  if (!f.language)                     e.language = 'Please select a language.';
  if (!f.terms)                        e.terms = 'You must agree to continue.';
  return e;
}

const LANGUAGES = [
  { value: '', label: 'Select preferred language' },
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'हिन्दी (Hindi)' },
  { value: 'ta', label: 'தமிழ் (Tamil)' },
  { value: 'te', label: 'తెలుగు (Telugu)' },
  { value: 'kn', label: 'ಕನ್ನಡ (Kannada)' },
  { value: 'ml', label: 'മലയാളം (Malayalam)' },
  { value: 'mr', label: 'मराठी (Marathi)' },
  { value: 'gu', label: 'ગુજરાતી (Gujarati)' },
  { value: 'bn', label: 'বাংলা (Bengali)' },
  { value: 'pa', label: 'ਪੰਜਾਬੀ (Punjabi)' },
];

/* ═══════════════════════════════════════════════════════════
   SIGN UP PAGE
═══════════════════════════════════════════════════════════ */
export default function SignUp() {
  const navigate = useNavigate();

  const [siteLanguage, setSiteLanguage] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('aiva_demo_language') || 'null') || 'en';
    } catch {
      return 'en';
    }
  });
  const t = translations[siteLanguage] || translations.en;

  const [form, setForm] = useState({
    fullName: '', email: '', phone: '', dialCode: '+91',
    password: '', confirmPassword: '', language: siteLanguage,
    accountType: 'seller', terms: false,
  });

  const handleSiteLanguageChange = (code) => {
    setSiteLanguage(code);
    localStorage.setItem('aiva_demo_language', JSON.stringify(code));
    setForm((f) => ({ ...f, language: code }));
  };
  const [errors, setErrors]       = useState({});
  const [showPwd, setShowPwd]     = useState(false);
  const [showConf, setShowConf]   = useState(false);
  const [loading, setLoading]     = useState(false);
  const [apiErr, setApiErr]       = useState('');
  const [done, setDone]           = useState(false);

  const set = (name, val) => {
    setForm(p => ({ ...p, [name]: val }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }));
  };

  const handleGoogle = () => {
    window.location.href = `/api/auth/google?accountType=${form.accountType}`;
  };

  /* ── Submit registration ── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true); setApiErr('');
    try {
      const res  = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          fullName:    form.fullName,
          email:       form.email,
          phone:       form.dialCode + form.phone,
          password:    form.password,
          language:    form.language,
          accountType: form.accountType,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Registration failed.');
      sessionStorage.removeItem('aiva_demo_seller');
      setDone(true);
      setTimeout(() => navigate('/seller/dashboard'), 1200);
    } catch (err) { setApiErr(err.message); }
    finally { setLoading(false); }
  };

  /* ── Success ── */
  if (done) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-card__stripe" />
          <div className="auth-success">
            <div className="auth-success__icon">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            </div>
            <h2>Welcome to the Guild, {form.fullName.split(' ')[0]}!</h2>
            <p>Your account is ready. Setting up your studio…</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-card__stripe" />

        <div className="auth-card__body">

          {/* ── Language Switcher (syncs with entire website) ── */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8px' }}>
            <select
              value={siteLanguage}
              onChange={(e) => handleSiteLanguageChange(e.target.value)}
              aria-label="Select Language"
              style={{
                fontSize: '12px',
                padding: '5px 10px',
                borderRadius: '8px',
                border: '1px solid #DDD7CE',
                backgroundColor: '#FFFFFF',
                color: '#1B2D4F',
                fontWeight: 500,
                cursor: 'pointer',
                outline: 'none',
              }}
            >
              {SITE_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  🌐 {lang.label}
                </option>
              ))}
            </select>
          </div>

          {/* ── Brand ── */}
          <div className="auth-brand">
            <AIVALogo />
          </div>

          {/* ── Welcome ── */}
          <div className="auth-welcome">
            <div className="auth-welcome__heading">{t.joinHeading}</div>
            <div className="auth-welcome__sub">{t.joinSub}</div>
          </div>

          {/* ── Page tabs ── */}
          <div className="auth-page-tabs">
            <Link to="/sign-in" style={{ flex: 1 }}>
              <button className="auth-page-tab" style={{ width: '100%' }}>{t.signInTab}</button>
            </Link>
            <button className="auth-page-tab auth-page-tab--active">{t.createAccountTab}</button>
          </div>

          {/* ── API error ── */}
          {apiErr && (
            <div className="backend-err">
              {apiErr}
              {apiErr.toLowerCase().includes('fetch') && (
                <span style={{ fontWeight: 400, color: '#7A6E66' }}> — Backend not connected yet.</span>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>

            {/* Full name */}
            <div className="form-field">
              <div className="form-field-row">
                <label className="form-label">Full Name</label>
              </div>
              <input type="text"
                className={`form-input${errors.fullName ? ' is-error' : ''}`}
                placeholder="Your full name"
                value={form.fullName}
                onChange={e => set('fullName', e.target.value)}
                autoComplete="name" />
              {errors.fullName && <div className="field-err">⚠ {errors.fullName}</div>}
            </div>

            {/* Email */}
            <div className="form-field">
              <div className="form-field-row">
                <label className="form-label">Artisan Email Address</label>
              </div>
              <input type="email"
                className={`form-input${errors.email ? ' is-error' : ''}`}
                placeholder="you@studio.com"
                value={form.email}
                onChange={e => set('email', e.target.value)}
                autoComplete="email" />
              {errors.email && <div className="field-err">⚠ {errors.email}</div>}
            </div>

            {/* Phone */}
            <div className="form-field">
              <div className="form-field-row">
                <label className="form-label">Mobile Number</label>
              </div>
              <div className="phone-row">
                <select className="country-select"
                  value={form.dialCode}
                  onChange={e => set('dialCode', e.target.value)}>
                  <option value="+91">🇮🇳 +91</option>
                  <option value="+1">🇺🇸 +1</option>
                  <option value="+44">🇬🇧 +44</option>
                  <option value="+971">🇦🇪 +971</option>
                  <option value="+65">🇸🇬 +65</option>
                </select>
                <input type="tel"
                  className={`form-input${errors.phone ? ' is-error' : ''}`}
                  style={{ flex: 1 }}
                  placeholder="98765 43210"
                  value={form.phone}
                  onChange={e => set('phone', e.target.value.replace(/\D/g, ''))} />
              </div>
              {errors.phone && <div className="field-err">⚠ {errors.phone}</div>}
            </div>

            {/* Password */}
            <div className="form-field">
              <div className="form-field-row">
                <label className="form-label">Studio Key / Password</label>
              </div>
              <div className="input-wrap">
                <input type={showPwd ? 'text' : 'password'}
                  className={`form-input${errors.password ? ' is-error' : ''}`}
                  placeholder="Min. 8 characters"
                  value={form.password}
                  onChange={e => set('password', e.target.value)}
                  autoComplete="new-password" />
                <span className="input-suffix">
                  <button type="button" className="btn-eye" onClick={() => setShowPwd(v => !v)} aria-label="Toggle password">
                    <IcoEye open={showPwd} />
                  </button>
                </span>
              </div>
              {errors.password && <div className="field-err">⚠ {errors.password}</div>}
              <PasswordStrength password={form.password} />
            </div>

            {/* Confirm password */}
            <div className="form-field">
              <div className="form-field-row">
                <label className="form-label">Confirm Password</label>
              </div>
              <div className="input-wrap">
                <input type={showConf ? 'text' : 'password'}
                  className={`form-input${errors.confirmPassword ? ' is-error' : (form.confirmPassword && form.password === form.confirmPassword) ? ' is-success' : ''}`}
                  placeholder="Repeat your password"
                  value={form.confirmPassword}
                  onChange={e => set('confirmPassword', e.target.value)}
                  autoComplete="new-password" />
                <span className="input-suffix">
                  <button type="button" className="btn-eye" onClick={() => setShowConf(v => !v)} aria-label="Toggle confirm password">
                    <IcoEye open={showConf} />
                  </button>
                </span>
              </div>
              {errors.confirmPassword && <div className="field-err">⚠ {errors.confirmPassword}</div>}
              {!errors.confirmPassword && form.confirmPassword && form.password === form.confirmPassword && (
                <div style={{ display:'flex', alignItems:'center', gap:5, marginTop:5, fontSize:12, color:'#3D6B52', fontWeight:600 }}>
                  <IcoCheck /> Passwords match
                </div>
              )}
            </div>

            {/* Language */}
            <div className="form-field">
              <div className="form-field-row">
                <label className="form-label">Preferred Language</label>
              </div>
              <div className="form-select-wrap">
                <select
                  className={`form-select${errors.language ? ' form-select--error' : ''}`}
                  value={form.language}
                  onChange={e => set('language', e.target.value)}>
                  {LANGUAGES.map(l => (
                    <option key={l.value} value={l.value} disabled={!l.value}>{l.label}</option>
                  ))}
                </select>
                <span className="select-caret">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </span>
              </div>
              {errors.language && <div className="field-err">⚠ {errors.language}</div>}
            </div>

            {/* Terms */}
            <div className="terms-row">
              <label className="check-label" style={{ alignItems: 'flex-start' }}>
                <input type="checkbox" checked={form.terms} onChange={e => set('terms', e.target.checked)} />
                <span className="check-box" style={{ marginTop: 1 }}><IcoCheck /></span>
              </label>
              <span className="terms-text">
                I agree to AIVA's <a href="/terms">Terms of Service</a> and <a href="/privacy">Privacy Policy</a>, and consent to AI-powered artisan commerce features.
              </span>
            </div>
            {errors.terms && <div className="field-err" style={{ marginTop: -12, marginBottom: 16 }}>⚠ {errors.terms}</div>}

            {/* Submit */}
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? <><IcoSpinner /> Creating account…</> : 'Create Account'}
            </button>
          </form>

          {/* ── Divider ── */}
          <div className="auth-divider">
            <hr /><span>or continue with</span><hr />
          </div>

          {/* ── Google OAuth ── */}
          <button type="button" className="btn-social" onClick={handleGoogle}>
            <IcoGoogle /> Continue with Google
          </button>

        </div>

        {/* ── Footer ── */}
        <div className="auth-footer">
          Need guild accreditation?{' '}
          <a href="mailto:guild@aiva.in">Apply for jury review</a>
        </div>
      </div>
    </div>
  );
}

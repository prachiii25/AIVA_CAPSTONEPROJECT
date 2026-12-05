import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import './Auth.css';
import flowerSrc from '../../assets/aiva-flower.png';
import wordmarkSrc from '../../assets/aiva-wordmark.png';
import { LANGUAGES, translations } from '../../translations';

/* ─────────────────────────────────────────────
   SVG Icons
───────────────────────────────────────────── */
function IcoEye({ open }) {
  return open ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <line x1="2" y1="2" x2="22" y2="22" />
    </svg>
  );
}

function IcoCheck() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function IcoCheckCircle() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3D6B52" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}

function IcoSpinner() {
  return (
    <span className="spin">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
      </svg>
    </span>
  );
}

function IcoGoogle() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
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

/* Validation helpers */
function validateEmailForm(email, password) {
  const e = {};
  if (!email) e.email = 'Email is required.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email address.';
  if (!password) e.password = 'Password is required.';
  else if (password.length < 6) e.password = 'Must be at least 6 characters.';
  return e;
}

/* ─────────────────────────────────────────────
   SIGN IN PAGE
───────────────────────────────────────────── */
export default function SignIn() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [language, setLanguage] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('aiva_demo_language') || 'null') || 'en';
    } catch {
      return 'en';
    }
  });
  const t = translations[language] || translations.en;

  const handleLanguageChange = (code) => {
    setLanguage(code);
    localStorage.setItem('aiva_demo_language', JSON.stringify(code));
  };

  const [email, setEmail]         = useState('');
  const [password, setPassword]   = useState('');
  const [showPwd, setShowPwd]     = useState(false);
  const [rememberMe, setRemember] = useState(false);
  const [fieldErrs, setFieldErrs] = useState({});

  const [loading, setLoading]     = useState(false);
  const [apiErr, setApiErr]       = useState('');
  const [done, setDone]           = useState(false);

  useEffect(() => {
    const err = searchParams.get('error');
    if (err === 'google_not_configured') {
      setApiErr('Google OAuth is not configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in aiva-backend/.env.');
    } else if (err === 'google_auth_failed') {
      setApiErr('Google sign-in failed. Please try again.');
    }
  }, [searchParams]);

  const handleGoogle = () => {
    window.location.href = '/api/auth/google';
  };

  const clearErr = (field) => setFieldErrs(p => ({ ...p, [field]: '' }));

  /* ── Email sign-in ── */
  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    const errs = validateEmailForm(email, password);
    if (Object.keys(errs).length) { setFieldErrs(errs); return; }
    setLoading(true); setApiErr('');
    try {
      const res = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password, rememberMe }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Sign in failed.');
      sessionStorage.removeItem('aiva_demo_seller');
      setDone(true);
      setTimeout(() => navigate('/seller/dashboard'), 1000);
    } catch (err) {
      setApiErr(err.message);
    } finally { setLoading(false); }
  };

  /* ── Success screen ── */
  if (done) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-card__stripe" />
          <div className="auth-success">
            <div className="auth-success__icon">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h2>Welcome back, Maker.</h2>
            <p>Signed in. Redirecting to your studio…</p>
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
              value={language}
              onChange={(e) => handleLanguageChange(e.target.value)}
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
              {LANGUAGES.map((lang) => (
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

          {/* ── Welcome (clean text, no box) ── */}
          <div className="auth-welcome">
            <div className="auth-welcome__heading">{t.welcomeHeading}</div>
            <div className="auth-welcome__sub">{t.welcomeSub}</div>
          </div>

          {/* ── Page tabs ── */}
          <div className="auth-page-tabs">
            <button className="auth-page-tab auth-page-tab--active">{t.signInTab}</button>
            <Link to="/sign-up" style={{ flex: 1 }}>
              <button className="auth-page-tab" style={{ width: '100%' }}>{t.createAccountTab}</button>
            </Link>
          </div>

          {/* ── API error notice ── */}
          {apiErr && (
            <div className="backend-err">
              {apiErr}
              {apiErr.toLowerCase().includes('fetch') && (
                <span style={{ fontWeight: 400, color: '#7A6E66' }}> — Backend not connected yet.</span>
              )}
            </div>
          )}

          {/* ══ EMAIL FORM ══ */}
          <form onSubmit={handleEmailSubmit} noValidate>

            {/* Email */}
            <div className="form-field">
              <div className="form-field-row">
                <label className="form-label">{t.emailLabel}</label>
              </div>
              <div className="input-wrap">
                <input
                  type="email"
                  className={`form-input${fieldErrs.email ? ' is-error' : email && !fieldErrs.email ? ' is-success' : ''}`}
                  placeholder="clara@terrastudios.com"
                  value={email}
                  onChange={e => { setEmail(e.target.value); clearErr('email'); }}
                  autoComplete="email"
                />
                {email && !fieldErrs.email && (
                  <span className="input-suffix">
                    <span className="icon-success"><IcoCheckCircle /></span>
                  </span>
                )}
              </div>
              {fieldErrs.email && <div className="field-err">⚠ {fieldErrs.email}</div>}
            </div>

            {/* Password */}
            <div className="form-field">
              <div className="form-field-row">
                <label className="form-label">Studio Key / Password</label>
                <Link to="/forgot-password" className="form-label-link">Forgot key?</Link>
              </div>
              <div className="input-wrap">
                <input
                  type={showPwd ? 'text' : 'password'}
                  className={`form-input${fieldErrs.password ? ' is-error' : ''}`}
                  placeholder="Your studio key"
                  value={password}
                  onChange={e => { setPassword(e.target.value); clearErr('password'); }}
                  autoComplete="current-password"
                />
                <span className="input-suffix">
                  <button type="button" className="btn-eye" onClick={() => setShowPwd(v => !v)} aria-label="Toggle password">
                    <IcoEye open={showPwd} />
                  </button>
                </span>
              </div>
              {fieldErrs.password && <div className="field-err">⚠ {fieldErrs.password}</div>}
            </div>

            {/* Remember me */}
            <div className="form-inline-row">
              <label className="check-label">
                <input type="checkbox" checked={rememberMe} onChange={e => setRemember(e.target.checked)} />
                <span className="check-box"><IcoCheck /></span>
                <span className="check-text">{t.rememberMe}</span>
              </label>
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? <><IcoSpinner /> Signing in…</> : t.signInBtn}
            </button>
          </form>

          {/* ── Divider ── */}
          <div className="auth-divider">
            <hr />
            <span>{t.orContinueWith}</span>
            <hr />
          </div>

          {/* ── Google OAuth ── */}
          <button type="button" className="btn-social" onClick={handleGoogle}>
            <IcoGoogle /> {t.googleBtn}
          </button>

          {/* ── Demo Preview (for testing UI without MongoDB) ── */}
          <button
            type="button"
            className="btn-social"
            style={{ marginTop: '10px', borderStyle: 'dashed' }}
            onClick={() => {
              sessionStorage.setItem('aiva_demo_seller', 'true');
              navigate('/seller/dashboard');
            }}
          >
            {t.demoPreviewBtn}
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

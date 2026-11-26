// Shared entry and authentication — Figma section "03 — Authentication Screens" (D1–D15 desktop,
// A1–A15 mobile) and "07 — Entry E1–E7". Demo access is an addition requested for the jury.
import { asset } from '../../components/asset';
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Icon } from '../../components/Icon';
import { signInDemo } from '../../data/api';
import { useDB } from '../../data/store';
import type { Role } from '../../data/types';

const ROLE_LABEL: Record<Role, string> = { mentee: 'Mentee', mentor: 'Mentor', partner: 'Industry Partner' };
const isRole = (r?: string): r is Role => r === 'mentee' || r === 'mentor' || r === 'partner';

function AuthLayout({ children, art = 'people' }: { children: ReactNode; art?: 'people' | 'desk' }) {
  useEffect(() => {
    document.querySelector<HTMLElement>('[data-page-heading]')?.focus({ preventScroll: true });
  }, []);
  return (
    <div className="auth">
      <div className="auth-art" aria-hidden="true">
        <div className="art">
          <div className="shape" />
          <img src={asset(art === 'desk' ? '/figma/illus-desk.png' : '/figma/auth-illus-two-people.png')} alt="" />
        </div>
        <div className="brand"><img src={asset('/figma/uplift-logo.png')} alt="" /><span>UPLIFT</span></div>
        <p className="tagline">Find your path. Grow your way.</p>
      </div>
      <main className="auth-form on-dark">
        <div className="auth-col">
          <div className="auth-mobile-head">
            <div className="brand"><img src={asset('/figma/uplift-logo.png')} alt="" style={{ width: 44, height: 44 }} /><span style={{ fontFamily: 'var(--font-heading)', fontWeight: 600, fontSize: '1.375rem' }}>UPLIFT</span></div>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}

function Legal() {
  return (
    <nav className="legal-links" aria-label="Legal">
      <Link to="/legal/terms">Terms</Link>
      <Link to="/legal/privacy">Privacy</Link>
    </nav>
  );
}

function AuthField({ label, type = 'text', value, onChange, placeholder, error, autoComplete, reveal }: {
  label: string; type?: string; value: string; onChange: (v: string) => void; placeholder?: string; error?: string; autoComplete?: string; reveal?: boolean;
}) {
  const id = useId();
  const [show, setShow] = useState(false);
  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <div className="auth-input" data-invalid={!!error}>
        <input id={id} type={reveal && show ? 'text' : type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
          autoComplete={autoComplete} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} />
        {reveal && (
          <button type="button" onClick={() => setShow((s) => !s)} aria-pressed={show} aria-label={show ? 'Hide password' : 'Show password'}>
            {show ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {error && <p id={`${id}-err`} className="auth-error">{error}</p>}
    </div>
  );
}

const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

function ErrorSummary({ errors }: { errors: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (errors.length) ref.current?.focus(); }, [errors]);
  if (!errors.length) return null;
  return (
    <div ref={ref} tabIndex={-1} role="alert" className="auth-error" style={{ background: 'rgba(255,180,185,.12)', border: '1px solid var(--auth-error)', borderRadius: 12, padding: 12 }}>
      Please check {errors.length === 1 ? 'one thing' : `${errors.length} things`}: {errors.join(' ')}
    </div>
  );
}

function DemoNotice() {
  return (
    <p className="sub" style={{ fontSize: '.8125rem' }}>
      Demonstration sign-in: details are checked for format only, nothing is sent or stored, and no real account is created.
    </p>
  );
}

// ---------- E1 / D1 Choose your account + demo access ----------
export function ChooseAccount() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next');
  const go = (r: Role) => {
    signInDemo(r);
    const mentee = r === 'mentee';
    navigate(next && next.startsWith(`/${r}`) ? next : mentee ? '/mentee' : `/${r}`, { replace: true });
  };
  const roles: { r: Role; icon: 'mentee' | 'people' | 'partner'; bg: string; text: string }[] = [
    { r: 'mentee', icon: 'mentee', bg: 'var(--brand-lime)', text: 'For people exploring careers who want support and to build their skills.' },
    { r: 'mentor', icon: 'people', bg: 'var(--accent-powder)', text: 'For experienced professionals who guide and support mentees.' },
    { r: 'partner', icon: 'partner', bg: 'var(--accent-mustard)', text: 'For organisations offering opportunities and meeting talent who choose to share.' },
  ];
  return (
    <AuthLayout>
      <span className="audience-tag">Get started</span>
      <h1 tabIndex={-1} data-page-heading>Choose your account</h1>
      <p className="sub">Pick the option that fits you. You can change your mind later.</p>
      <a className="auth-link" href="#demo-h" style={{ alignSelf: 'flex-start', padding: 0 }}>Jury demo: continue without an account</a>
      {roles.map(({ r, icon, bg, text }) => (
        <section key={r} className="role-card" aria-labelledby={`role-${r}`}>
          <h2 id={`role-${r}`}><span className="role-icon" style={{ background: bg }}><Icon name={icon} size={22} /></span>{ROLE_LABEL[r]}</h2>
          <p style={{ fontSize: '.9375rem' }}>{text}</p>
          <div className="actions">
            <Link className="auth-btn-outline" to={`/auth/${r}/login`} aria-label={`${ROLE_LABEL[r]} — Log in`}>Log in</Link>
            <Link className="auth-btn-lime" to={`/auth/${r}/signup`} aria-label={`${ROLE_LABEL[r]} — Create account`}>Create account</Link>
          </div>
        </section>
      ))}
      <section className="demo-box" aria-labelledby="demo-h">
        <h2 id="demo-h" tabIndex={-1}>Jury demo access</h2>
        <p>Explore with fictional sample data. No account or password is needed, and nothing leaves this browser.</p>
        <div className="demo-btns">
          <button type="button" onClick={() => go('mentee')}>Continue as Mentee</button>
          <button type="button" onClick={() => go('mentor')}>Continue as Mentor</button>
          <button type="button" onClick={() => go('partner')}>Continue as Industry Partner</button>
        </div>
      </section>
      <Legal />
    </AuthLayout>
  );
}

// ---------- D3/D5/D7 Log in ----------
export function Login() {
  const { role } = useParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [errs, setErrs] = useState<{ email?: string; pw?: string }>({});
  if (!isRole(role)) return <NotFoundAuth />;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const n: typeof errs = {};
    if (!email.trim()) n.email = 'Enter your email address.';
    else if (!emailOk(email)) n.email = 'Enter an email address like name@example.com.';
    if (!pw) n.pw = 'Enter your password.';
    setErrs(n);
    if (Object.keys(n).length) return;
    signInDemo(role);
    navigate(`/${role}`, { replace: true });
  };
  const other = role === 'mentee' ? { q: 'Organisation?', to: '/auth/partner/login', l: 'Partner log in' } : { q: 'Not a ' + ROLE_LABEL[role] + '?', to: '/auth', l: 'Choose another account' };
  return (
    <AuthLayout>
      <span className="audience-tag">{ROLE_LABEL[role]}</span>
      <h1 tabIndex={-1} data-page-heading>Log in</h1>
      <p className="sub">Use the email you registered with.</p>
      <form onSubmit={submit} noValidate className="stack" style={{ gap: 10 }}>
        <ErrorSummary errors={Object.values(errs).filter(Boolean) as string[]} />
        <AuthField label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" autoComplete="email" error={errs.email} />
        <AuthField label="Password" type="password" value={pw} onChange={setPw} placeholder="••••••••" autoComplete="current-password" reveal error={errs.pw} />
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}><Link className="auth-link" to={`/auth/${role}/forgot`}>Forgot password?</Link></div>
        <button className="auth-btn" type="submit">Log in</button>
        <DemoNotice />
      </form>
      <div className="auth-links">
        <p>New to UPLIFT? <Link to={`/auth/${role}/signup`}>Create an account</Link></p>
        <p>{other.q} <Link to={other.to}>{other.l}</Link></p>
      </div>
      <Legal />
    </AuthLayout>
  );
}

// ---------- D2/D4/D6 Create account ----------
export function Signup() {
  const { role } = useParams();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [org, setOrg] = useState('');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [agree, setAgree] = useState(false);
  const [errs, setErrs] = useState<Record<string, string>>({});
  if (!isRole(role)) return <NotFoundAuth />;
  const partner = role === 'partner';
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const n: Record<string, string> = {};
    if (!name.trim()) n.name = partner ? 'Enter your name.' : 'Enter what we should call you.';
    if (partner && !org.trim()) n.org = 'Enter your organisation name.';
    if (!email.trim()) n.email = 'Enter your email address.';
    else if (!emailOk(email)) n.email = 'Enter an email address like name@example.com.';
    if (pw.length < 12) n.pw = 'Use at least 12 characters for your password.';
    if (!agree) n.agree = 'Tick the box to agree to the Terms and Privacy Policy.';
    setErrs(n);
    if (Object.keys(n).length) return;
    signInDemo(role);
    navigate(role === 'mentee' ? '/mentee/onboarding' : `/${role}`, { replace: true });
  };
  const title = partner ? 'Register your organisation' : role === 'mentor' ? 'Join as a mentor' : 'Create your account';
  return (
    <AuthLayout art="desk">
      <span className="audience-tag">{ROLE_LABEL[role]}</span>
      <h1 tabIndex={-1} data-page-heading>{title}</h1>
      <form onSubmit={submit} noValidate className="stack" style={{ gap: 8 }}>
        <ErrorSummary errors={Object.values(errs)} />
        <AuthField label={partner ? 'Your name' : 'What should we call you?'} value={name} onChange={setName} placeholder={partner ? 'Full name' : 'Your first name'} autoComplete="given-name" error={errs.name} />
        {partner && <AuthField label="Organisation name" value={org} onChange={setOrg} placeholder="Organisation" autoComplete="organization" error={errs.org} />}
        <AuthField label={partner ? 'Work email' : 'Email'} type="email" value={email} onChange={setEmail} placeholder="you@example.com" autoComplete="email" error={errs.email} />
        <AuthField label="Password" type="password" value={pw} onChange={setPw} placeholder="At least 12 characters" autoComplete="new-password" reveal error={errs.pw} />
        <label className="consent">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} aria-invalid={!!errs.agree} />
          <span>I agree to the <Link className="auth-link" to="/legal/terms" style={{ display: 'inline', minHeight: 0, padding: 0 }}>Terms</Link> and <Link className="auth-link" to="/legal/privacy" style={{ display: 'inline', minHeight: 0, padding: 0 }}>Privacy Policy</Link></span>
        </label>
        {errs.agree && <p className="auth-error">{errs.agree}</p>}
        <button className="auth-btn" type="submit">{partner ? 'Register organisation' : 'Create account'}</button>
        <DemoNotice />
      </form>
      <div className="auth-links">
        <p>Already have an account? <Link to={`/auth/${role}/login`}>Log in</Link></p>
        {role === 'mentee' && <p>Organisation? <Link to="/auth/partner/signup">Register as a partner</Link></p>}
      </div>
      <Legal />
    </AuthLayout>
  );
}

// ---------- D8–D10 Reset password, D13–D15 Reset link sent ----------
export function Forgot() {
  const { role } = useParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [err, setErr] = useState('');
  if (!isRole(role)) return <NotFoundAuth />;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!emailOk(email)) { setErr(email.trim() ? 'Enter an email address like name@example.com.' : 'Enter your email address.'); return; }
    navigate(`/auth/${role}/reset-sent`, { state: { email } });
  };
  return (
    <AuthLayout>
      <span className="audience-tag">{ROLE_LABEL[role]} recovery</span>
      <h1 tabIndex={-1} data-page-heading>Reset password</h1>
      <p className="sub">Enter your email and we will send a link to reset it. No rush.</p>
      <form onSubmit={submit} noValidate className="stack" style={{ gap: 10 }}>
        <ErrorSummary errors={err ? [err] : []} />
        <AuthField label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" autoComplete="email" error={err} />
        <button className="auth-btn" type="submit">Send reset link</button>
      </form>
      <div className="auth-links"><p>Remembered it? <Link to={`/auth/${role}/login`}>Back to log in</Link></p></div>
      <Legal />
    </AuthLayout>
  );
}

export function ResetSent() {
  const { role } = useParams();
  if (!isRole(role)) return <NotFoundAuth />;
  return (
    <AuthLayout>
      <span className="audience-tag">{ROLE_LABEL[role]} recovery</span>
      <h1 tabIndex={-1} data-page-heading>Check your email</h1>
      <p className="sub" style={{ fontSize: '1rem' }}>
        In the live service, a reset link would arrive in a few minutes. <strong>This is a demonstration: no email was sent.</strong>
      </p>
      <Link className="auth-btn" to={`/auth/${role}/login`} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}>Back to log in</Link>
      <div className="auth-links"><p>Wrong address? <Link to={`/auth/${role}/forgot`}>Try again</Link></p></div>
      <Legal />
    </AuthLayout>
  );
}

// ---------- A11/A12 Terms and Privacy (sample placeholders) ----------
export function LegalPage({ kind }: { kind: 'terms' | 'privacy' }) {
  const navigate = useNavigate();
  return (
    <AuthLayout>
      <span className="audience-tag">Sample placeholder</span>
      <h1 tabIndex={-1} data-page-heading>{kind === 'terms' ? 'Terms' : 'Privacy'}</h1>
      {kind === 'terms' ? (
        <div className="stack sub" style={{ fontSize: '1rem' }}>
          <p>These are placeholder terms for the UPLIFT jury demonstration. They are not a legal agreement.</p>
          <p>The demonstration uses fictional people, organisations and opportunities. Actions such as sending a request or applying are simulated in your browser.</p>
        </div>
      ) : (
        <div className="stack sub" style={{ fontSize: '1rem' }}>
          <p>In this demonstration nothing you enter leaves your browser. Sample data is kept in this browser's local storage so your changes survive a refresh. Use “Reset demo data” to clear them.</p>
          <p>UPLIFT never asks for a diagnosis. Optional self-identification stays private, is never used for recommendations and is never shown to mentors or Industry Partners.</p>
        </div>
      )}
      <button type="button" className="auth-btn" onClick={() => navigate(-1)}>Go back</button>
    </AuthLayout>
  );
}

function NotFoundAuth() {
  return (
    <AuthLayout>
      <h1 tabIndex={-1} data-page-heading>Page not found</h1>
      <p className="sub">That sign-in page does not exist.</p>
      <Link className="auth-btn" to="/auth" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}>Choose your account</Link>
    </AuthLayout>
  );
}

/** Applies stored accessibility preferences to <html>. */
export function PrefsApplier() {
  const prefs = useDB((d) => d.prefs);
  useEffect(() => {
    const r = document.documentElement;
    r.dataset.textSize = prefs.textSize;
    r.dataset.reduceMotion = String(prefs.reduceMotion);
    r.dataset.lineSpacing = prefs.lineSpacing;
    r.dataset.underlineLinks = String(prefs.underlineLinks);
  }, [prefs]);
  return null;
}

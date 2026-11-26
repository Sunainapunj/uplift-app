import { asset } from './asset';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Icon, type IconName } from './Icon';
import { Avatar, Dialog, useNotify } from './ui';
import { useDB, useSession } from '../data/store';
import { markAllRead, resetDemo, signOut } from '../data/api';
import type { Role } from '../data/types';

interface NavDef { to: string; label: string; icon: IconName; end?: boolean }
const NAV: Record<Role, NavDef[]> = {
  mentee: [
    { to: '/mentee', label: 'Home', icon: 'home', end: true },
    { to: '/mentee/mentors', label: 'Mentors', icon: 'people' },
    { to: '/mentee/explore', label: 'Explore', icon: 'compass' },
    { to: '/mentee/growth', label: 'Growth', icon: 'sparkle' },
  ],
  mentor: [
    { to: '/mentor', label: 'Home', icon: 'home', end: true },
    { to: '/mentor/mentees', label: 'Mentees', icon: 'people' },
    { to: '/mentor/teaching', label: 'Teaching & Development', icon: 'compass' },
  ],
  partner: [
    { to: '/partner', label: 'Home', icon: 'home', end: true },
    { to: '/partner/opportunities', label: 'Opportunities', icon: 'people' },
    { to: '/partner/talent', label: 'Talent & Connections', icon: 'compass' },
  ],
};
const PROFILE: Record<Role, { name: string; sub: string; initial: string }> = {
  mentee: { name: 'Alex (sample)', sub: 'Aiming for: product design', initial: 'A' },
  mentor: { name: 'Neha Kapoor (sample)', sub: 'Mentor · product design', initial: 'N' },
  partner: { name: 'Riya Sharma (sample)', sub: 'Mindful Media (sample)', initial: 'R' },
};
const SHORT: Record<Role, string> = { mentee: 'Alex (sample)', mentor: 'Neha (sample)', partner: 'Riya (sample)' };

function titleFor(role: Role, path: string) {
  const items = NAV[role];
  const hit = [...items].reverse().find((n) => (n.end ? path === n.to : path.startsWith(n.to)));
  if (path.includes('/settings')) return 'Settings';
  if (path.includes('/profile')) return 'Profile';
  if (path.includes('/privacy')) return 'Privacy and sharing';
  return hit?.label ?? 'Home';
}

export function AppShell({ role }: { role: Role }) {
  const session = useSession();
  const location = useLocation();
  const navigate = useNavigate();
  const notifications = useDB((d) => d.notifications);
  const mine = notifications.filter((n) => n.role === role);
  const unread = mine.filter((n) => !n.read).length;
  const [menu, setMenu] = useState<'none' | 'account' | 'notif'>('none');
  const [assistant, setAssistant] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const notify = useNotify();
  const p = PROFILE[role];
  const topTitle = titleFor(role, location.pathname);
  const menuRef = useRef<HTMLDivElement>(null);

  // Move focus to the page heading on navigation so screen-reader users hear the new page.
  useEffect(() => {
    setMenu('none');
    const h = document.querySelector<HTMLElement>('[data-page-heading]');
    if (h && location.state !== 'keep-focus') h.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [location.pathname, topTitle, location.state]);

  useEffect(() => {
    if (menu === 'none') return;
    const onDoc = (e: MouseEvent) => { if (!menuRef.current?.contains(e.target as Node)) setMenu('none'); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu('none'); };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey); };
  }, [menu]);

  if (!session) return null;

  const doSignOut = () => { signOut(); navigate('/auth', { replace: true }); };

  return (
    <div className="shell">
      <a href="#main" className="skip-link">Skip to main content</a>
      <aside className="sidebar on-dark" aria-label="Primary">
        <div className="sidebar-panel">
          <Link to={`/${role}`} className="brand" aria-label="UPLIFT home">
            <img src={asset('/figma/uplift-logo.png')} alt="" /><span>UPLIFT</span>
          </Link>
          <div className="profile-card">
            <div className="who"><Avatar text={p.initial} /><div><div className="name">{p.name}</div><div className="sub">{p.sub}</div></div></div>
            <Link to={`/${role}/profile`}>View profile</Link>
          </div>
          <nav aria-label={`${role === 'partner' ? 'Industry Partner' : role === 'mentor' ? 'Mentor' : 'Mentee'} navigation`}>
            <div className="nav-items">
              {NAV[role].map((n) => (
                <NavLink key={n.to} to={n.to} end={n.end} className="nav-item">
                  <Icon name={n.icon} />{n.label}
                </NavLink>
              ))}
            </div>
          </nav>
          <div className="sidebar-spacer" />
          <Link to={`/${role}/privacy`} className="utility-link"><Icon name="eye" />Privacy and sharing</Link>
        </div>
      </aside>

      <div className="main">
        <div className="demo-strip" role="note">
          <span><strong>Demo:</strong> sample data and simulated actions, stored only in this browser. Not a secure sign-in.</span>
          <button type="button" onClick={() => setConfirmReset(true)}>Reset demo data</button>
        </div>
        <header className="topbar">
          <Link to={`/${role}`} className="brand mobile-brand" aria-label="UPLIFT home"><img src={asset('/figma/uplift-logo.png')} alt="" style={{ width: 32, height: 32 }} /><span>UPLIFT</span></Link>
          <p className="t-topbar" aria-hidden="true">{topTitle}</p>
          <div className="topbar-actions" ref={menuRef}>
            <button type="button" className="btn-icon" aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`} aria-expanded={menu === 'notif'} aria-haspopup="true" onClick={() => setMenu(menu === 'notif' ? 'none' : 'notif')} style={{ position: 'relative' }}>
              <Icon name="bell" />{unread > 0 && <span className="notif-dot" aria-hidden="true" />}
            </button>
            <button type="button" className="account-btn" aria-expanded={menu === 'account'} aria-haspopup="true" onClick={() => setMenu(menu === 'account' ? 'none' : 'account')}>
              <Avatar text={p.initial} size="s" /><span className="account-name">{SHORT[role]}</span><Icon name="chevronDown" />
            </button>
            {menu === 'notif' && (
              <div className="menu" role="region" aria-label="Notifications" style={{ minWidth: 320 }}>
                {mine.length === 0 && <p className="t-support muted" style={{ padding: 12 }}>No notifications yet.</p>}
                {mine.slice(0, 6).map((n) => (
                  <Link key={n.id} to={n.href ?? `/${role}`} style={{ alignItems: 'flex-start', padding: 12, height: 'auto' }}>
                    {!n.read && <span className="visually-hidden">Unread: </span>}
                    <span style={{ fontWeight: n.read ? 400 : 600 }}>{n.text}</span>
                  </Link>
                ))}
                {unread > 0 && <><hr /><button type="button" onClick={() => { markAllRead(role); notify('All notifications marked as read.'); }}>Mark all as read</button></>}
              </div>
            )}
            {menu === 'account' && (
              <div className="menu" role="region" aria-label="Account">
                <Link to={`/${role}/profile`}><Icon name="people" size={20} />Profile</Link>
                <Link to={`/${role}/settings`}><Icon name="settings" size={20} />Settings and accessibility</Link>
                <Link to={`/${role}/privacy`}><Icon name="eye" size={20} />Privacy and sharing</Link>
                <hr />
                <Link to="/auth"><Icon name="arrow" size={20} />Switch demo role</Link>
                <button type="button" onClick={() => setConfirmReset(true)}><Icon name="close" size={20} />Reset demo data</button>
                <button type="button" onClick={doSignOut}><Icon name="logout" size={20} />Sign out</button>
              </div>
            )}
          </div>
        </header>
        <main id="main" className="content">
          <Outlet />
        </main>
      </div>

      <div className="assistant-safe" aria-hidden="true" />
      <button type="button" className="assistant-fab" onClick={() => setAssistant(true)} aria-haspopup="dialog">
        <Icon name="sparkle" /><span className="label">Ask the assistant</span>
      </button>

      <nav className="bottom-nav" aria-label="Primary (mobile)">
        {NAV[role].map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end}><Icon name={n.icon} /><span>{n.label === 'Teaching & Development' ? 'Teaching' : n.label === 'Talent & Connections' ? 'Talent' : n.label}</span></NavLink>
        ))}
      </nav>

      {assistant && <AssistantDrawer role={role} onClose={() => setAssistant(false)} />}
      {confirmReset && (
        <Dialog title="Reset demo data?" onClose={() => setConfirmReset(false)}
          labelledActions={
            <div className="btn-row">
              <button type="button" className="btn btn-outline" onClick={() => setConfirmReset(false)}>Keep my changes</button>
              <button type="button" className="btn btn-primary" onClick={() => { resetDemo(); setConfirmReset(false); notify('Demo data reset to the original sample.'); navigate(`/${role}`); }}>Reset demo data</button>
            </div>
          }>
          <p>This puts every sample record back to how it started, for all three roles, in this browser only. You stay signed in to the demo.</p>
        </Dialog>
      )}
    </div>
  );
}

function AssistantDrawer({ role, onClose }: { role: Role; onClose: () => void }) {
  const [text, setText] = useState('');
  const [log, setLog] = useState<{ who: 'you' | 'assistant'; text: string }[]>([]);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('button')?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  const send = () => {
    if (!text.trim()) return;
    setLog((l) => [...l, { who: 'you', text: text.trim() }, { who: 'assistant', text: 'This is a demonstration placeholder. The assistant conversation is designed in a later stage and is not connected to an AI service, so nothing you type here is sent anywhere.' }]);
    setText('');
  };
  const account = role === 'mentee' ? 'Mentee' : role === 'mentor' ? 'Mentor' : 'Industry Partner';
  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} />
      <div className="drawer" role="dialog" aria-modal="true" aria-labelledby="assistant-title" ref={ref}>
        <div className="row between" style={{ flexWrap: 'nowrap' }}>
          <div className="row"><span className="icon-chip" style={{ background: 'var(--brand-forest)', color: 'white', width: 40, height: 40 }}><Icon name="sparkle" /></span><h2 id="assistant-title" className="t-h3" style={{ fontWeight: 600 }}>Assistant</h2></div>
          <button type="button" className="btn-icon" aria-label="Close assistant" onClick={onClose}><Icon name="close" /></button>
        </div>
        <span className="tag tag-mustard" style={{ alignSelf: 'flex-start' }}>Placeholder: conversation designed in a later stage</span>
        <p className="t-support">Works only inside your {account} account and permissions. You stay in control of everything you do on UPLIFT.</p>
        <p className="t-label forest">It can</p>
        <ul className="bullets"><li>Explain UPLIFT features</li><li>Guide you through a task</li><li>Help you explore career options</li><li>Explain why you see a recommendation</li><li>Suggest learning resources</li><li>Draft messages and application content</li><li>Help you prepare for a mentor session</li></ul>
        <p className="t-label forest">It will not do these on its own</p>
        <ul className="bullets"><li>Send messages</li><li>Submit or withdraw applications</li><li>Share your private information</li><li>Change who can see your profile</li><li>Accept or decline mentor requests</li><li>Make recruitment decisions</li></ul>
        <div className="banner banner-success">Suggestions and drafts always wait for your review and confirmation before anything is sent or changed.</div>
        <div aria-live="polite" className="stack">
          {log.map((m, i) => (
            <p key={i} className="t-support" style={{ background: m.who === 'you' ? 'var(--surface-cream)' : 'var(--status-info-bg)', padding: 12, borderRadius: 12 }}>
              <strong>{m.who === 'you' ? 'You' : 'Assistant (placeholder)'}:</strong> {m.text}
            </p>
          ))}
        </div>
        <form className="row" style={{ flexWrap: 'nowrap' }} onSubmit={(e) => { e.preventDefault(); send(); }}>
          <label htmlFor="assistant-input" className="visually-hidden">Write a message</label>
          <input id="assistant-input" className="input" placeholder="Write a message" value={text} onChange={(e) => setText(e.target.value)} />
          <button type="submit" className="btn btn-primary btn-sm">Send</button>
        </form>
      </div>
    </>
  );
}

export function RoleGuard({ role, children }: { role: Role; children: ReactNode }) {
  const session = useSession();
  const location = useLocation();
  if (!session) return <RedirectTo to={`/auth?next=${encodeURIComponent(location.pathname)}`} />;
  if (session.role !== role) return <WrongRole current={session.role} wanted={role} />;
  return <>{children}</>;
}

function RedirectTo({ to }: { to: string }) {
  const navigate = useNavigate();
  useEffect(() => { navigate(to, { replace: true }); }, [navigate, to]);
  return null;
}

function WrongRole({ current, wanted }: { current: Role; wanted: Role }) {
  const label = (r: Role) => (r === 'partner' ? 'Industry Partner' : r === 'mentor' ? 'Mentor' : 'Mentee');
  return (
    <main className="content" style={{ margin: '64px auto' }}>
      <div className="card" style={{ maxWidth: 560 }}>
        <h1 className="t-page" style={{ fontSize: '1.75rem' }}>This page belongs to the {label(wanted)} demo</h1>
        <p>You are signed in to the {label(current)} demo. Switch roles to open it.</p>
        <div className="btn-row">
          <Link className="btn btn-primary" to={`/${current}`}>Back to {label(current)} home</Link>
          <Link className="btn btn-outline" to="/auth">Switch demo role</Link>
        </div>
      </div>
    </main>
  );
}

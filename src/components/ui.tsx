import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon, type IconName } from './Icon';

// ---------- formatting ----------
export const fmtDay = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
export const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
export const fmtDayTime = (iso: string) => `${fmtDay(iso)}, ${fmtTime(iso)}`;
export function relDays(iso: string) {
  const ms = new Date(iso).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0);
  const days = Math.round(ms / 86400000);
  if (days === 0) return 'today';
  if (days === 1) return 'tomorrow';
  if (days === -1) return 'yesterday';
  return days > 0 ? `in ${days} days` : `${-days} days ago`;
}
export const initials = (name: string) => name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();

// ---------- live announcements + toasts ----------
interface ToastCtx { notify: (msg: string) => void }
const Ctx = createContext<ToastCtx>({ notify: () => {} });
export const useNotify = () => useContext(Ctx).notify;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null);
  const [live, setLive] = useState('');
  const timer = useRef<number>();
  const notify = useCallback((m: string) => {
    setMsg(m);
    setLive('');
    window.setTimeout(() => setLive(m), 50);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMsg(null), 6000);
  }, []);
  return (
    <Ctx.Provider value={{ notify }}>
      {children}
      <div className="visually-hidden" role="status" aria-live="polite">{live}</div>
      {msg && (
        <div className="toast" aria-hidden="true">
          <Icon name="check" />
          <span>{msg}</span>
          <button type="button" onClick={() => setMsg(null)} tabIndex={-1}>Dismiss</button>
        </div>
      )}
    </Ctx.Provider>
  );
}

// ---------- primitives ----------
export function SampleBadge({ label = 'Sample data' }: { label?: string }) {
  return <span className="badge-sample">{label}</span>;
}

export function Banner({ icon = 'info', tone = 'info', children }: { icon?: IconName; tone?: 'info' | 'success' | 'sage' | 'warning' | 'error'; children: ReactNode }) {
  return (
    <div className={`banner banner-${tone}`}>
      <Icon name={icon} />
      <div>{children}</div>
    </div>
  );
}

export function PageHead({ title, lead, badge = true, back, children }: { title: string; lead?: ReactNode; badge?: boolean; back?: { to: string; label: string }; children?: ReactNode }) {
  return (
    <div className="page-head">
      {back && <Link className="back-pill" to={back.to}>{back.label}</Link>}
      <h1 className="t-page" tabIndex={-1} data-page-heading>{title}</h1>
      {lead && <p className="lead t-body">{lead}</p>}
      {badge && <div><SampleBadge /></div>}
      {children}
    </div>
  );
}

export function BackLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link className="back-link" to={to}>
      <Icon name="chevronLeft" size={20} /> {children}
    </Link>
  );
}

export function Avatar({ text, size = 'm', color }: { text: string; size?: 's' | 'm' | 'l'; color?: string }) {
  return <span className={`avatar avatar-${size}`} style={color ? { background: color } : undefined} aria-hidden="true">{text}</span>;
}

export function Card({ title, icon, iconBg, sub, children, className = '', as: As = 'section' }: { title?: ReactNode; icon?: IconName; iconBg?: string; sub?: ReactNode; children?: ReactNode; className?: string; as?: 'section' | 'div' | 'article' }) {
  const id = useId();
  return (
    <As className={`card ${className}`} aria-labelledby={title ? id : undefined}>
      {title && (
        <div className="card-head">
          {icon && <span className="icon-chip" style={{ background: iconBg }}><Icon name={icon} /></span>}
          <div className="stack" style={{ gap: 2 }}>
            <h2 className="card-title" id={id}>{title}</h2>
            {sub && <p className="t-support muted">{sub}</p>}
          </div>
        </div>
      )}
      {children}
    </As>
  );
}

export function Progress({ label, value, note }: { label: string; value: number; note?: string }) {
  return (
    <div className="progress">
      <div className="progress-top"><span>{label}</span><span>{value}%</span></div>
      <div className="progress-bar" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${value}%` }} /></div>
      {note && <p className="t-support muted">{note}</p>}
    </div>
  );
}

export type TLState = 'done' | 'current' | 'todo';
export function Timeline({ items }: { items: { title: ReactNode; text?: ReactNode; state: TLState }[] }) {
  return (
    <ol className="timeline">
      {items.map((it, i) => (
        <li key={i}>
          <span className="rail" aria-hidden="true">
            <span className={`node ${it.state}`}>{it.state === 'done' && <Icon name="check" size={16} />}</span>
            <span className="connector" />
          </span>
          <span className="txt">
            <strong>{it.title}<span className="visually-hidden"> — {it.state === 'done' ? 'done' : it.state === 'current' ? 'current step' : 'not yet'}</span></strong>
            {it.text && <span className="muted">{it.text}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}

export function Toggle({ label, desc, checked, onChange }: { label: string; desc?: string; checked: boolean; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <div className="toggle-row">
      <label htmlFor={id} className="stack" style={{ gap: 2, cursor: 'pointer' }}>
        <span className="t-label">{label}</span>
        {desc && <span className="t-support muted">{desc}</span>}
      </label>
      <span className="switch">
        <input id={id} type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="track" aria-hidden="true" />
      </span>
    </div>
  );
}

export function ChipToggle({ options, value, onChange, label }: { options: string[]; value: string[]; onChange: (v: string[]) => void; label: string }) {
  return (
    <div className="chip-row" role="group" aria-label={label}>
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <button key={o} type="button" className="chip" aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])}>
            {on && <Icon name="check" size={16} />}{o}
          </button>
        );
      })}
    </div>
  );
}

export function AddOwn({ label, placeholder, onAdd }: { label: string; placeholder: string; onAdd: (v: string) => void }) {
  const [v, setV] = useState('');
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="row" style={{ flexWrap: 'nowrap' }}>
        <input id={id} className="input" placeholder={placeholder} value={v} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && v.trim()) { e.preventDefault(); onAdd(v.trim()); setV(''); } }} />
        <button type="button" className="btn btn-outline btn-sm" onClick={() => { if (v.trim()) { onAdd(v.trim()); setV(''); } }} disabled={!v.trim()}>Add</button>
      </div>
    </div>
  );
}

export function Dialog({ title, children, onClose, labelledActions }: { title: string; children: ReactNode; onClose: () => void; labelledActions?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const first = ref.current?.querySelector<HTMLElement>('button, a, input, textarea, select');
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && ref.current) {
        const f = Array.from(ref.current.querySelectorAll<HTMLElement>('button:not([disabled]), a, input, textarea, select'));
        if (!f.length) return;
        const [a, b] = [f[0], f[f.length - 1]];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); }
        else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); prev?.focus(); };
  }, [onClose]);
  return (
    <div className="dialog-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby={id} ref={ref}>
        <h2 id={id}>{title}</h2>
        {children}
        {labelledActions}
      </div>
    </div>
  );
}

export function Empty({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="empty">
      <h2 className="t-h4">{title}</h2>
      {children && <p className="t-support muted">{children}</p>}
      {action}
    </div>
  );
}

export function StatusPill({ status }: { status: 'pending' | 'accepted' | 'declined' | 'withdrawn' }) {
  const map = {
    pending: { cls: 'tag tag-info', icon: 'info' as IconName, text: 'Pending · waiting for reply' },
    accepted: { cls: 'tag tag-lime', icon: 'check' as IconName, text: 'Accepted' },
    declined: { cls: 'tag tag-neutral', icon: 'close' as IconName, text: 'Declined' },
    withdrawn: { cls: 'tag tag-neutral', icon: 'close' as IconName, text: 'Withdrawn' },
  }[status];
  return <span className={map.cls}><Icon name={map.icon} size={16} />{map.text}</span>;
}

export function AppStatusPill({ status }: { status: string }) {
  const map: Record<string, { cls: string; icon: IconName; text: string }> = {
    applied: { cls: 'tag tag-pink', icon: 'star', text: 'New' },
    reviewing: { cls: 'tag tag-blue', icon: 'eye', text: 'Reviewing' },
    interview: { cls: 'tag tag-powder', icon: 'calendar', text: 'Interview' },
    offer: { cls: 'tag tag-lime', icon: 'checkCircle', text: 'Offer' },
    'not-progressing': { cls: 'tag tag-sage', icon: 'info', text: 'Not progressing' },
    withdrawn: { cls: 'tag tag-neutral', icon: 'close', text: 'Withdrawn' },
  };
  const m = map[status] ?? map.applied;
  return <span className={m.cls}><Icon name={m.icon} size={16} />{m.text}</span>;
}

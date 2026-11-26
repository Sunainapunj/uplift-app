// Mentee mentorship — Figma 03B (Mentors Overview 479:1338, Discover 480:1510, Profile 482:1965)
// and 03B Part 2 (Request flow 513:8059–8243, Requests 513:8266, My mentors 513:8382, Sessions 513:8475).
import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Icon } from '../../components/Icon';
import { Avatar, BackLink, Banner, Card, Dialog, Empty, SampleBadge, StatusPill, Timeline, fmtDate, fmtDay, fmtDayTime, fmtTime, relDays, useNotify } from '../../components/ui';
import { cancelSession, endMentorship, requestNewTime, sendRequest, signalsOf, simulateMentorReply, withdrawRequest } from '../../data/api';
import { recommendMentors, isLimited } from '../../data/recommend';
import { useDB } from '../../data/store';
import type { Mentor, SharedFields } from '../../data/types';

function MentorTabs() {
  const { pathname } = useLocation();
  const tabs = [['Requests', '/mentee/mentors/requests'], ['My mentors', '/mentee/mentors/my'], ['Sessions', '/mentee/mentors/sessions']];
  return (
    <nav className="segmented" aria-label="Manage your mentorship">
      {tabs.map(([l, to]) => <Link key={to} to={to} aria-current={pathname.startsWith(to) ? 'page' : undefined}>{l}</Link>)}
    </nav>
  );
}

export function MentorsOverview() {
  const d = useDB((x) => x);
  const rels = d.relationships.filter((r) => r.active);
  const primary = rels.find((r) => r.kind === 'primary');
  const pm = d.mentors.find((m) => m.id === primary?.mentorId);
  const specialists = rels.filter((r) => r.kind === 'specialist');
  const next = d.sessions.filter((s) => s.menteeId === 'alex' && s.status === 'upcoming').sort((a, b) => a.start.localeCompare(b.start))[0];
  const nm = d.mentors.find((m) => m.id === next?.mentorId);
  const pending = d.requests.filter((r) => r.status === 'pending');
  return (
    <>
      <div className="page-head">
        <h1 className="t-page" tabIndex={-1} data-page-heading>Mentors</h1>
        <p className="lead">A mentor is an experienced professional who shares how they work, what they have learned and how to take your next career step. You choose who to ask, and each mentor decides whether to accept.</p>
        <p className="t-label">Manage your mentorship</p>
        <div className="btn-row">
          <Link className="btn btn-secondary" style={{ minWidth: 176, minHeight: 48 }} to="/mentee/mentors/requests">Requests</Link>
          <Link className="btn btn-secondary" style={{ minWidth: 176, minHeight: 48 }} to="/mentee/mentors/my">My mentors</Link>
          <Link className="btn btn-secondary" style={{ minWidth: 176, minHeight: 48 }} to="/mentee/mentors/sessions">Sessions</Link>
        </div>
      </div>
      <div className="grid-main-aside wide-gap">
        <div className="stack">
          <p className="t-label forest">Your primary mentor (sample data)</p>
          {pm ? (
            <section className="card" aria-label="Primary mentor">
              <div className="row between"><span className="tag tag-forest">Primary mentor</span><SampleBadge /></div>
              <div className="row"><Avatar text={pm.initials} size="l" /><div><p className="t-h3" style={{ fontWeight: 600 }}>{pm.name} (sample)</p><p className="t-support muted">{pm.title} · {pm.industry} (sample)</p></div></div>
              <dl className="kv"><dt>Expertise</dt><dd>{pm.mentorsIn.join(', ')}</dd><dt>Format</dt><dd>{pm.formats.join(', ')}</dd><dt>Mentoring with you</dt><dd>Started with an accepted request (sample)</dd></dl>
              <Link className="btn btn-outline btn-sm" style={{ alignSelf: 'flex-start' }} to={`/mentee/mentors/profile/${pm.id}`}>View profile</Link>
            </section>
          ) : (
            <Empty title="No primary mentor yet" action={<Link className="btn btn-primary" to="/mentee/mentors/discover">Discover mentors</Link>}>A primary mentor supports your overall direction. You choose who to ask.</Empty>
          )}
        </div>
        <div className="stack">
          <p className="t-label forest">Next session (sample data)</p>
          {next && nm ? (
            <section className="card" aria-label="Next session" style={{ padding: 20 }}>
              <div className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}><div className="date-block"><small>{fmtDay(next.start).split(' ')[0]}</small><strong>{new Date(next.start).getDate()}</strong></div><div><p className="t-h4">{next.title}</p><p className="t-support muted">With {nm.name} (sample) · {next.minutes} minutes · {next.format.toLowerCase()}</p></div></div>
              <p className="t-label">Starts {relDays(next.start)} (sample)</p>
              <SampleBadge />
              <Link className="btn btn-secondary" to={`/mentee/mentors/sessions/${next.id}`}>Open session</Link>
            </section>
          ) : <Empty title="No upcoming sessions">Sessions appear here once a mentor confirms a time.</Empty>}
        </div>
      </div>
      <section className="stack" aria-labelledby="spec-h">
        <h2 id="spec-h" className="t-section">Specialist mentors</h2>
        <p className="t-support muted">A specialist mentor helps with one focus area. You can add as many as are useful to you; there is no fixed limit.</p>
        <div className="grid-aside-left wide-gap">
          <div className="stack">
            {specialists.length === 0 && <p className="t-support muted">No specialist mentors yet.</p>}
            {specialists.map((s) => { const m = d.mentors.find((x) => x.id === s.mentorId)!; return (
              <Link key={s.mentorId} to={`/mentee/mentors/my/${m.id}`} className="card row" style={{ flexDirection: 'row', padding: 16, textDecoration: 'none', color: 'inherit', flexWrap: 'nowrap' }}><Avatar text={m.initials} /><span className="stack" style={{ gap: 4 }}><span className="t-label">{m.name} (sample)</span><span className="t-support muted">{s.focus} (sample)</span><span className="tag tag-powder" style={{ border: '1px solid var(--border-strong)', alignSelf: 'flex-start' }}>Specialist mentor</span></span></Link>
            ); })}
          </div>
          <div className="card">
            <p className="t-label forest">How primary and specialist mentors differ</p>
            <p className="t-support">Primary mentor: one person who supports your overall direction over time.</p>
            <p className="t-support">Specialist mentors: focused help in one area, such as data storytelling or interview practice.</p>
            <p className="t-support muted">You choose each mentor and send each request. Nobody is assigned to you automatically.</p>
          </div>
        </div>
      </section>
      <section className="card card-sage row between" style={{ flexDirection: 'row', padding: '28px 32px' }} aria-labelledby="disc-h">
        <div className="stack" style={{ maxWidth: 700, gap: 6 }}><h2 id="disc-h" className="t-section">Discover mentors</h2><p className="t-support">Browse mentors by expertise, industry, skills, language, availability or format. UPLIFT can suggest mentors, and you always decide who to ask.</p></div>
        <Link className="btn btn-primary" to="/mentee/mentors/discover">Discover mentors</Link>
      </section>
      <section className="stack" aria-labelledby="req-h">
        <h2 id="req-h" className="t-section">Mentorship requests</h2>
        <p className="t-support muted">A short preview. Sending a request does not share your private profile information.</p>
        <div className="grid-3">
          {pending.length === 0 && <p className="t-support muted">No pending requests.</p>}
          {pending.map((r) => { const m = d.mentors.find((x) => x.id === r.mentorId)!; return (
            <Link key={r.id} to={`/mentee/mentors/requests/${r.id}`} className="card" style={{ textDecoration: 'none', color: 'inherit', padding: 20 }}><StatusPill status="pending" /><span className="t-h4 forest">Request to {m.name} (sample), {r.focus.toLowerCase()}</span><span className="t-support muted">You chose to send this request. The mentor accepts or declines, and you will be told here.</span></Link>
          ); })}
        </div>
      </section>
    </>
  );
}

const FILTER_GROUPS: { key: keyof Mentor; label: string }[] = [
  { key: 'expertise', label: 'Professional expertise' }, { key: 'industry', label: 'Industry' }, { key: 'skills', label: 'Skills taught' },
  { key: 'mentorsIn', label: 'Mentoring areas' }, { key: 'stages', label: 'Career stage supported' }, { key: 'languages', label: 'Language' },
  { key: 'availability', label: 'Availability' }, { key: 'formats', label: 'Mentoring format' },
];
const values = (m: Mentor, k: keyof Mentor) => { const v = m[k]; return Array.isArray(v) ? (v as string[]) : [String(v)]; };

export function DiscoverMentors() {
  const d = useDB((x) => x);
  const [q, setQ] = useState('');
  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const [open, setOpen] = useState<string | null>('formats');
  const [sort, setSort] = useState<'recommended' | 'name'>('recommended');
  const [showFilters, setShowFilters] = useState(false);
  const signals = signalsOf(d.mentee);
  const limited = isLimited(signals);
  const recs = useMemo(() => recommendMentors(signals, d.mentors), [d.mentors, signals.interests.join(), signals.skills.join(), signals.goals.join(), signals.strengths.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  const active = Object.entries(filters).filter(([, v]) => v.length);
  const results = recs.filter(({ item: m }) => {
    const hay = [m.name, m.title, m.industry, ...m.mentorsIn, ...m.skills, ...m.expertise].join(' ').toLowerCase();
    if (q && !q.toLowerCase().split(/\s+/).every((w) => hay.includes(w))) return false;
    return active.every(([k, v]) => values(m, k as keyof Mentor).some((x) => v.includes(x)));
  }).sort((a, b) => sort === 'name' ? a.item.name.localeCompare(b.item.name) : (a.group === 'matched' ? 0 : 1) - (b.group === 'matched' ? 0 : 1));
  const toggle = (k: string, v: string) => setFilters((f) => { const cur = f[k] ?? []; return { ...f, [k]: cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v] }; });
  const optionsFor = (k: keyof Mentor) => Array.from(new Set(d.mentors.flatMap((m) => values(m, k)))).sort();

  const filterPanel = (
    <aside className="card" style={{ padding: 16, gap: 0 }} aria-label="Filters">
      <div className="row between" style={{ paddingBottom: 8 }}><h2 className="t-h4">Filters</h2><button type="button" className="btn btn-text btn-sm" onClick={() => setFilters({})} disabled={!active.length}>Clear all</button></div>
      {FILTER_GROUPS.map((g) => (
        <div key={g.key} style={{ borderTop: '1px solid var(--border-default)' }}>
          <button type="button" className="row between" style={{ width: '100%', background: 'none', border: 0, minHeight: 48, fontWeight: 600, fontSize: '.875rem', padding: 0 }} aria-expanded={open === g.key} onClick={() => setOpen(open === g.key ? null : g.key)}>
            <span>{g.label}{(filters[g.key]?.length ?? 0) > 0 && ` (${filters[g.key].length})`}</span><Icon name="chevronDown" style={{ transform: open === g.key ? 'rotate(180deg)' : undefined }} />
          </button>
          {open === g.key && (
            <div className="stack" style={{ gap: 0, paddingBottom: 8 }}>
              {optionsFor(g.key).map((o) => (
                <label key={o} className="row" style={{ minHeight: 40, gap: 10, flexWrap: 'nowrap', fontSize: '.875rem', cursor: 'pointer' }}><input type="checkbox" style={{ width: 20, height: 20, accentColor: 'var(--brand-forest)' }} checked={filters[g.key]?.includes(o) ?? false} onChange={() => toggle(g.key, o)} />{o}</label>
              ))}
            </div>
          )}
        </div>
      ))}
    </aside>
  );

  return (
    <>
      <BackLink to="/mentee/mentors">Back to Mentors</BackLink>
      <div className="page-head">
        <h1 className="t-page" tabIndex={-1} data-page-heading>Discover mentors</h1>
        <p className="lead">Browse mentors by what they can help with. UPLIFT may suggest some based on what you have added to your profile, but you always choose who to ask.</p>
      </div>
      <div className="grid-filters">
        <div className="desktop-only-filters">{filterPanel}</div>
        <div className="stack-lg">
          <div className="search"><Icon name="search" /><label htmlFor="mentor-search" className="visually-hidden">Search mentors</label><input id="mentor-search" className="input" type="search" placeholder="Search mentors by name, expertise or skill" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <div className="row between">
            <p className="t-support muted" role="status" aria-live="polite">{active.length ? `${active.length} filter group${active.length > 1 ? 's' : ''} applied` : 'No filters applied'} · {results.length} sample mentor{results.length === 1 ? '' : 's'}</p>
            <div className="row">
              <button type="button" className="btn btn-outline btn-sm mobile-only" onClick={() => setShowFilters(true)}>Filters{active.length ? ` (${active.length})` : ''}</button>
              <label className="row t-support" style={{ gap: 8 }}>Sort by <select className="select" style={{ minHeight: 44, width: 'auto' }} value={sort} onChange={(e) => setSort(e.target.value as 'recommended' | 'name')}><option value="recommended">Suggested first</option><option value="name">Name A–Z</option></select></label>
            </div>
          </div>
          <div className="stack" style={{ gap: 4 }}>
            <h2 className="t-section">{limited ? 'Browse all mentors' : 'Recommended for you'}</h2>
            {limited ? (
              <Banner tone="warning">There is not enough in your profile to personalise suggestions, so this is broad discovery. <Link to="/mentee/profile">Add interests or skills</Link> if you would like suggestions.</Banner>
            ) : (
              <p className="t-support muted">Suggested by comparing what mentors offer with what you added: interests ({d.mentee.interests.join(', ') || 'none'}), skills ({d.mentee.skills.join(', ') || 'none'}) and goals ({d.mentee.goals.join(', ') || 'none'}). Nothing from your private profile, diagnosis or personal experiences is used, and no match score is calculated. Each reason is shown.</p>
            )}
          </div>
          {results.length === 0 ? (
            <Empty title="No mentors match these filters" action={<button type="button" className="btn btn-primary" onClick={() => { setFilters({}); setQ(''); }}>Clear search and filters</button>}>Try removing a filter or searching for a broader term.</Empty>
          ) : (
            <div className="grid-2">
              {results.map(({ item: m, group, reason }) => (
                <article key={m.id} className="card" style={{ padding: 20 }}>
                  <div className="row between"><SampleBadge />{group === 'matched' && <span className="tag tag-info">Suggested</span>}</div>
                  <div className="row" style={{ flexWrap: 'nowrap' }}><Avatar text={m.initials} /><div><h3 className="t-h4">{m.name} (sample)</h3><p className="t-support muted">{m.title} · {m.industry} (sample)</p></div></div>
                  <p className="t-support">{m.bio} Sample profile.</p>
                  <dl className="kv" style={{ gridTemplateColumns: '90px 1fr', fontSize: '.8125rem' }}><dt>Mentors in</dt><dd>{m.mentorsIn.join(', ')}</dd><dt>Skills</dt><dd>{m.skills.join(', ')}</dd><dt>Format</dt><dd>{m.formats.join(', ')}</dd><dt>Languages</dt><dd>{m.languages.join(', ')}</dd></dl>
                  <p className="t-support" style={{ background: 'var(--accent-sage-tint)', padding: 10, borderRadius: 10 }}><strong>Why shown:</strong> {reason}</p>
                  <Link className="btn btn-outline btn-sm" to={`/mentee/mentors/profile/${m.id}`}>View profile<span className="visually-hidden"> of {m.name}</span></Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
      {showFilters && <Dialog title="Filters" onClose={() => setShowFilters(false)} labelledActions={<button type="button" className="btn btn-primary btn-block" onClick={() => setShowFilters(false)}>Show {results.length} mentors</button>}>{filterPanel}</Dialog>}
    </>
  );
}

export function MentorProfile() {
  const { mentorId } = useParams();
  const d = useDB((x) => x);
  const m = d.mentors.find((x) => x.id === mentorId);
  if (!m) return <Empty title="Mentor not found" action={<Link className="btn btn-primary" to="/mentee/mentors/discover">Back to mentor discovery</Link>} />;
  const rel = d.relationships.find((r) => r.mentorId === m.id && r.active);
  const pending = d.requests.find((r) => r.mentorId === m.id && r.status === 'pending');
  const first = m.name.split(' ')[0];
  return (
    <>
      <BackLink to="/mentee/mentors/discover">Back to mentor discovery</BackLink>
      <div className="grid-main-aside">
        <div className="stack-lg">
          <section className="card">
            <div className="row between"><span className="tag tag-info">Sample mentor</span><SampleBadge /></div>
            <div className="row" style={{ flexWrap: 'nowrap' }}><Avatar text={m.initials} size="l" /><div><h1 className="t-page" tabIndex={-1} data-page-heading style={{ color: 'var(--text-charcoal)' }}>{m.name} (sample)</h1><p className="t-label">{m.title}</p><p className="t-support muted">Industry: {m.industry} (sample)</p></div></div>
            <p>{m.bio} This is a sample profile written for the prototype.</p>
          </section>
          <Card title="Professional background">
            <p className="banner banner-info" style={{ padding: 10 }}>Written by the mentor (sample). UPLIFT does not claim that credentials or experience are verified.</p>
            <h3 className="t-label">Work experience</h3>
            {m.experience.map((e) => <div key={e.role} style={{ borderLeft: '2px solid var(--border-default)', paddingLeft: 10 }}><p className="t-support">{e.role}</p><p className="t-support muted">{e.years}. {e.note}</p></div>)}
            <h3 className="t-label">Areas of expertise</h3><div className="chip-row" style={{ gap: 8 }}>{m.expertise.map((x) => <span key={x} className="pill pill-sage">{x}</span>)}</div>
            <h3 className="t-label">Relevant skills</h3><div className="chip-row" style={{ gap: 8 }}>{m.skills.map((x) => <span key={x} className="pill pill-sage">{x}</span>)}</div>
            <dl className="kv"><dt>Languages</dt><dd>{m.languages.join(', ')}</dd><dt>Availability</dt><dd>{m.availability.join(', ')} (sample)</dd><dt>Format</dt><dd>{m.formats.join(', ')}</dd></dl>
          </Card>
        </div>
        <div className="stack-lg">
          <section className="card">
            <h2 className="t-h4">Ask {first} to be your mentor</h2>
            {rel ? <p className="t-support">{first} is already your {rel.kind} mentor.</p> : pending ? <p className="t-support">You already have a pending request to {first}.</p> : <p className="t-support muted">You decide whether to send a request. {first} will decide whether to accept.</p>}
            {rel ? <Link className="btn btn-primary" to={`/mentee/mentors/my/${m.id}`}>Manage mentorship</Link>
              : pending ? <Link className="btn btn-primary" to={`/mentee/mentors/requests/${pending.id}`}>View request</Link>
              : <Link className="btn btn-primary" to={`/mentee/mentors/profile/${m.id}/request`}>Request mentorship</Link>}
            <Link className="btn btn-outline" to="/mentee/mentors/discover">Back to mentor discovery</Link>
          </section>
          <section className="card card-sage" style={{ padding: 16 }}>
            <h2 className="t-label forest">What a request shares</h2>
            <p className="t-support">Sending a request does not give a mentor access to your profile, onboarding answers, diagnosis or personal experiences. The mentor sees only what you choose to include in the next steps. Nobody is assigned to you automatically.</p>
          </section>
        </div>
      </div>
    </>
  );
}

const ASSISTANT_DRAFT = (m: Mentor, focus: string) => `Hello ${m.name.split(' ')[0]}, I am looking for help with ${focus.toLowerCase()}. I saw that you mentor by ${m.formats[0].toLowerCase()}${m.availability[0] ? ` at ${m.availability[0].toLowerCase()}` : ''}, which suits me. I would be grateful for a chance to talk. Thank you.`;

export function RequestFlow() {
  const { mentorId } = useParams();
  const d = useDB((x) => x);
  const notify = useNotify();
  const m = d.mentors.find((x) => x.id === mentorId);
  const hasPrimary = d.relationships.some((r) => r.kind === 'primary' && r.active);
  const [step, setStep] = useState(1);
  const [focus, setFocus] = useState(m?.mentorsIn[0] ?? '');
  const [message, setMessage] = useState('');
  const [source, setSource] = useState<'none' | 'own' | 'assistant'>('none');
  const [shared, setShared] = useState<SharedFields>({ interests: false, skills: false, strengths: false, goal: false });
  const [error, setError] = useState(false);
  const [sentId, setSentId] = useState<string | null>(null);
  if (!m) return <Empty title="Mentor not found" />;
  const first = m.name.split(' ')[0];
  const kind = hasPrimary ? 'specialist' : 'primary';
  const me = d.mentee;
  const sees = [
    `Your display name: ${me.name} (sample)`,
    `That you sent a request for a ${kind} mentor`,
    shared.interests && me.interests.length ? `Career interests: ${me.interests.join(', ')}` : null,
    shared.skills && me.skills.length ? `Skills: ${me.skills.join(', ')}` : null,
    shared.strengths && me.strengths.length ? `Strengths: ${me.strengths.join(', ')}` : null,
    shared.goal && me.goals.length ? `Career goal: ${me.goals.join(', ')}` : null,
  ].filter(Boolean) as string[];
  const heading = ['', `Ask ${m.name} to be your mentor`, 'Add a message (optional)', 'Choose what to share', 'Review your request'][step];
  const stepLabel = ['', 'Review mentor', 'Add a message (optional)', 'Choose what to share', 'Review and send'][step];
  const go = (n: number) => { setStep(n); window.setTimeout(() => document.querySelector<HTMLElement>('[data-page-heading]')?.focus(), 0); };

  if (sentId) {
    return (
      <>
        <BackLink to="/mentee/mentors">Back to Mentors</BackLink>
        <div className="page-head"><StatusPill status="pending" /><h1 className="t-page" tabIndex={-1} data-page-heading>Your request was sent to {m.name}</h1><p className="lead">In this demo the request is saved in your browser; no real mentor receives it. {first} will accept or decline, and you will see the reply under Requests. Nobody was assigned to you automatically.</p></div>
        <div className="grid-main-aside">
          <Card title="What you shared"><ul className="bullets">{sees.map((s) => <li key={s}>{s}</li>)}<li>Your message: {source === 'none' || !message ? 'none' : source === 'assistant' ? 'Assistant draft, kept by you' : 'Written by you'}</li></ul></Card>
          <Card title="Changing your mind"><p className="t-support">You can withdraw this request while it is pending. Withdrawing is always your choice and the assistant cannot do it for you.</p></Card>
        </div>
        <div className="btn-row"><Link className="btn btn-primary" to={`/mentee/mentors/requests/${sentId}`}>View my request</Link><Link className="btn btn-outline" to="/mentee/mentors">Back to Mentors</Link></div>
      </>
    );
  }

  return (
    <>
      {step === 1 ? <BackLink to={`/mentee/mentors/profile/${m.id}`}>Back to profile</BackLink> : <button type="button" className="back-link" style={{ background: 'none', border: 0 }} onClick={() => go(step - 1)}><Icon name="chevronLeft" size={20} /> Back</button>}
      <div className="page-head">
        <h1 className="t-page" tabIndex={-1} data-page-heading>{heading}</h1>
        <p className="t-body">{['', `You choose who to ask. ${first} decides whether to accept. Nothing is sent until you confirm at the end.`, `A short note helps ${first} understand what you are looking for. You can skip it.`, `Nothing is shared unless you tick it. ${first} always sees your display name and that you sent this request, so ${first} knows who is asking.`, 'Check everything below. Nothing is sent until you press Send request.'][step]}</p>
        <p className="t-label forest">Step {step} of 4: {stepLabel}</p>
        <div className="stepper" aria-hidden="true">{[1, 2, 3, 4].map((i) => <span key={i} className={i <= step ? 'done' : ''} />)}</div>
      </div>
      <div className="grid-main-aside">
        <div className="stack-lg">
          {step === 1 && (
            <>
              <section className="card">
                <div className="row"><Avatar text={m.initials} size="l" /><div><p className="t-h4">{m.name} (sample)</p><p className="t-support">{m.title} · {m.industry}</p><SampleBadge /></div></div>
                <dl className="stack-kv" style={{ borderTop: '1px solid var(--border-default)', paddingTop: 12 }}><dt>Mentoring areas</dt><dd>{m.mentorsIn.join(', ')}</dd><dt>Format</dt><dd>{m.formats.join(', ')}</dd><dt>Languages</dt><dd>{m.languages.join(', ')}</dd><dt>Availability</dt><dd>{m.availability.join(', ')} (sample)</dd></dl>
              </section>
              <Card title="What you are asking for">
                <p className="t-support">{hasPrimary ? `Additional specialist mentor. You already have a primary mentor. You can add specialist mentors whenever they help you; there is no fixed limit.` : `Primary mentor: one person who supports your overall direction over time.`}</p>
                <label className="field"><span className="label">Focus area</span><select className="select" value={focus} onChange={(e) => setFocus(e.target.value)}>{m.mentorsIn.map((x) => <option key={x}>{x}</option>)}</select></label>
              </Card>
              <div className="btn-row"><button type="button" className="btn btn-primary" onClick={() => go(2)}>Continue</button><Link className="btn btn-outline" to={`/mentee/mentors/profile/${m.id}`}>Cancel</Link></div>
            </>
          )}
          {step === 2 && (
            <>
              <label className="field"><span className="label">Message to {first} (optional)</span>
                <textarea className="textarea" value={message} onChange={(e) => { setMessage(e.target.value); setSource(e.target.value ? (source === 'assistant' ? 'assistant' : 'own') : 'none'); }} aria-describedby="msg-hint" maxLength={800} />
                <span id="msg-hint" className="hint">Only {first} will see this message. Leave out anything you do not want {first} to read. {message.length}/800</span>
              </label>
              {source === 'assistant' && <Banner>This draft was suggested by the assistant. It has not been sent. Edit it, replace it or delete it. You decide what is sent.</Banner>}
              <div className="btn-row">
                <button type="button" className="btn btn-primary" onClick={() => go(3)}>Continue</button>
                {source !== 'assistant' ? <button type="button" className="btn btn-text" onClick={() => { setMessage(ASSISTANT_DRAFT(m, focus)); setSource('assistant'); }}>Ask the assistant for a draft</button>
                  : <button type="button" className="btn btn-text" onClick={() => { setMessage(''); setSource('none'); }}>Use my own words</button>}
                <button type="button" className="btn btn-outline" onClick={() => go(1)}>Back</button>
              </div>
            </>
          )}
          {step === 3 && (
            <>
              <fieldset className="card" style={{ margin: 0 }}>
                <legend className="t-h4" style={{ float: 'left', marginBottom: 8 }}>Optional information from your profile</legend>
                {([['interests', 'Career interests', me.interests], ['skills', 'Skills', me.skills], ['strengths', 'Strengths you listed', me.strengths], ['goal', 'Career goal', me.goals]] as const).map(([k, l, v]) => (
                  <label key={k} className="check-row" style={{ clear: 'both' }}><input type="checkbox" checked={shared[k]} disabled={!v.length} onChange={(e) => setShared({ ...shared, [k]: e.target.checked })} /><span><strong className="t-label">{l}</strong><br /><span className="t-support muted">{v.length ? `${v.join(', ')} (sample)` : 'Nothing added yet'}</span></span></label>
                ))}
              </fieldset>
              <div className="btn-row"><button type="button" className="btn btn-primary" onClick={() => go(4)}>Continue</button><button type="button" className="btn btn-outline" onClick={() => go(2)}>Back</button></div>
            </>
          )}
          {step === 4 && (
            <>
              <Card title="Who you are asking"><div className="row"><Avatar text={m.initials} /><div><p className="t-label">{m.name} (sample)</p><p className="t-support">{kind === 'primary' ? 'Primary mentor' : 'Additional specialist mentor'} · {focus.toLowerCase()}</p></div></div></Card>
              <Card title={`What ${first} will see`}><ul className="bullets">{sees.map((s) => <li key={s}>{s}</li>)}</ul></Card>
              <Card title="Your message">{message ? <p className="t-support" style={{ background: 'var(--surface-cream)', padding: 12, borderRadius: 10 }}>{message}</p> : <p className="t-support muted">No message. That is fine.</p>}<button type="button" className="btn btn-text btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => go(2)}>Edit message</button></Card>
              <div className="btn-row">
                <button type="button" className="btn btn-primary" onClick={() => {
                  if (!navigator.onLine) { setError(true); return; }
                  const id = sendRequest({ mentorId: m.id, kind, focus, message, messageSource: message ? source : 'none', shared });
                  notify(`Request saved and marked as sent to ${m.name} (demo).`);
                  setSentId(id);
                }}>Send request</button>
                <button type="button" className="btn btn-outline" onClick={() => go(3)}>Back</button>
              </div>
            </>
          )}
        </div>
        <aside className="stack-lg">
          {step === 1 && <Card title="Before you start"><p className="t-support">You choose who to ask and you confirm the request at the end.</p><p className="t-support">Nothing is shared unless you choose it on the next steps.</p><p className="t-support">Private notes, learning records and personal experiences are never shared from a request.</p></Card>}
          {step === 2 && <Card title="Your message"><p className="t-support">The message is optional. It is sent only when you confirm on the last step.</p></Card>}
          {step === 3 && <><Card title={`What ${first} will see`}><ul className="bullets" aria-live="polite">{sees.map((s) => <li key={s}>{s}</li>)}</ul><p className="t-caption muted">This list updates as you choose.</p></Card><Card title="Never shared from a request"><p className="t-support">Private notes, personal experiences, self-identification and anything you have not ticked above. The assistant cannot share information for you.</p></Card></>}
          {step === 4 && <Card title="What happens next"><p className="t-support">{first} accepts or declines. You will see the reply under Requests.</p><p className="t-support">You can withdraw the request while it is pending.</p><p className="t-support">You are never assigned a mentor automatically.</p></Card>}
        </aside>
      </div>
      {error && <Dialog title="Your request could not be sent" onClose={() => setError(false)} labelledActions={<div className="btn-row"><button className="btn btn-primary" type="button" onClick={() => setError(false)}>Try again</button></div>}><p>You appear to be offline. Nothing was sent and your choices are kept.</p></Dialog>}
    </>
  );
}

export function Requests() {
  const d = useDB((x) => x);
  const waiting = d.requests.filter((r) => r.status === 'pending');
  const replies = d.requests.filter((r) => r.status !== 'pending');
  const row = (r: (typeof d.requests)[number]) => {
    const m = d.mentors.find((x) => x.id === r.mentorId)!;
    return (
      <li key={r.id} className="card row between" style={{ flexDirection: 'row', padding: 16 }}>
        <div className="row" style={{ flexWrap: 'nowrap' }}><Avatar text={m.initials} /><div className="stack" style={{ gap: 4 }}><span className="t-label">{m.name} (sample)</span><span className="t-support muted">{r.focus} · {r.status === 'pending' ? `sent ${relDays(r.createdAt)}` : `${r.status} ${relDays(r.decidedAt ?? r.createdAt)}`} (sample)</span><StatusPill status={r.status} /></div></div>
        <Link className="btn btn-outline btn-sm" to={`/mentee/mentors/requests/${r.id}`}>{r.status === 'pending' ? 'View request' : 'View reply'}<span className="visually-hidden"> — {m.name}</span></Link>
      </li>
    );
  };
  return (
    <>
      <BackLink to="/mentee/mentors">Back to Mentors</BackLink>
      <div className="page-head"><h1 className="t-page" tabIndex={-1} data-page-heading>Mentorship requests</h1><p className="lead">Requests you have sent and the replies you received. Each mentor accepts or declines; nobody is assigned to you.</p><MentorTabs /></div>
      <section className="stack" aria-labelledby="wait-h"><div className="row"><h2 id="wait-h" className="t-h4 forest">Waiting for a reply</h2><SampleBadge /></div>
        {waiting.length ? <ul className="stack" style={{ listStyle: 'none', padding: 0 }}>{waiting.map(row)}</ul> : <Empty title="No requests yet" action={<Link className="btn btn-primary" to="/mentee/mentors/discover">Discover mentors</Link>}>When you ask a mentor, the request appears here until they reply.</Empty>}
      </section>
      <section className="stack" aria-labelledby="rep-h"><h2 id="rep-h" className="t-h4 forest">Replies</h2>
        {replies.length ? <ul className="stack" style={{ listStyle: 'none', padding: 0 }}>{replies.map(row)}</ul> : <p className="t-support muted">No replies yet.</p>}
      </section>
    </>
  );
}

export function RequestDetails() {
  const { id } = useParams();
  const d = useDB((x) => x);
  const notify = useNotify();
  const [confirm, setConfirm] = useState(false);
  const r = d.requests.find((x) => x.id === id);
  if (!r) return <Empty title="Request not found" action={<Link className="btn btn-primary" to="/mentee/mentors/requests">Back to requests</Link>} />;
  const m = d.mentors.find((x) => x.id === r.mentorId)!;
  const first = m.name.split(' ')[0];
  const me = d.mentee;
  const sharedLines = [`Your display name: ${me.name} (sample)`, `That you sent a request for a ${r.kind} mentor`, r.shared.interests && `Career interests: ${me.interests.join(', ')}`, r.shared.skills && `Skills: ${me.skills.join(', ')}`, r.shared.strengths && `Strengths: ${me.strengths.join(', ')}`, r.shared.goal && `Career goal: ${me.goals.join(', ')}`].filter(Boolean) as string[];
  const tl = [
    { title: 'Request sent (sample)', text: `Sent ${relDays(r.createdAt)}. You chose what to include.`, state: 'done' as const },
    { title: r.status === 'withdrawn' ? 'Withdrawn by you' : `Waiting for ${first}`, text: r.status === 'pending' ? `${first} accepts or declines. You will be told here.` : r.status === 'withdrawn' ? 'Nothing more will happen with this request.' : 'Reply received.', state: r.status === 'pending' ? ('current' as const) : ('done' as const) },
    { title: `${first}'s decision`, text: r.status === 'accepted' ? `Accepted. ${first} is now one of your ${r.kind} mentors.` : r.status === 'declined' ? (r.declineNote ?? 'Declined.') : r.status === 'withdrawn' ? 'Not needed.' : `If ${first} accepts, they become one of your ${r.kind} mentors.`, state: r.status === 'accepted' || r.status === 'declined' ? ('done' as const) : ('todo' as const) },
  ];
  return (
    <>
      <BackLink to="/mentee/mentors/requests">Back to requests</BackLink>
      <div className="page-head"><StatusPill status={r.status} /><h1 className="t-page" tabIndex={-1} data-page-heading>Request to {m.name}</h1><p className="t-body">{r.kind === 'primary' ? 'Primary' : 'Additional specialist'} mentor · {r.focus.toLowerCase()}. {first} accepts or declines.</p></div>
      <div className="grid-main-aside">
        <div className="stack-lg">
          <Card title="Progress"><Timeline items={tl} /></Card>
          <Card title="What you shared"><ul className="bullets">{sharedLines.map((s) => <li key={s}>{s}</li>)}</ul></Card>
          <Card title="Your message">{r.message ? <p className="t-support">{r.message}</p> : <p className="t-support muted">You did not add a message.</p>}</Card>
        </div>
        <aside className="stack-lg">
          <section className="card">
            <h2 className="t-h4">Your options</h2>
            {r.status === 'pending' ? <><p className="t-support">You can withdraw this request while it is pending. Only you can withdraw it; the assistant cannot.</p><button type="button" className="btn btn-outline" onClick={() => setConfirm(true)}>Withdraw request</button></>
              : r.status === 'accepted' ? <Link className="btn btn-primary" to={`/mentee/mentors/my/${m.id}`}>Manage mentorship</Link>
              : r.status === 'declined' ? <><p className="t-support">A decline is not a judgement of you. You can ask another mentor any time.</p><Link className="btn btn-primary" to="/mentee/mentors/discover">Discover mentors</Link></>
              : <Link className="btn btn-primary" to={`/mentee/mentors/profile/${m.id}`}>View {first}'s profile</Link>}
            <Link className="btn btn-text" to="/mentee/mentors/requests">Back to requests</Link>
          </section>
          {r.status === 'pending' && (
            <section className="card" style={{ border: '1px dashed var(--border-strong)' }} aria-labelledby="sim-h">
              <h2 id="sim-h" className="t-label">Demo control</h2>
              <p className="t-support muted">Not part of the product. Simulate the mentor's reply to see how it appears.</p>
              <div className="btn-row"><button type="button" className="btn btn-tertiary btn-sm" onClick={() => { simulateMentorReply(r.id, true); notify(`Simulated: ${first} accepted.`); }}>Simulate accept</button><button type="button" className="btn btn-tertiary btn-sm" onClick={() => { simulateMentorReply(r.id, false); notify(`Simulated: ${first} declined.`); }}>Simulate decline</button></div>
            </section>
          )}
        </aside>
      </div>
      {confirm && <Dialog title="Withdraw request?" onClose={() => setConfirm(false)} labelledActions={<div className="btn-row"><button className="btn btn-primary" type="button" onClick={() => setConfirm(false)}>Keep request</button><button className="btn btn-outline" type="button" onClick={() => { withdrawRequest(r.id); setConfirm(false); notify(`Request to ${m.name} withdrawn.`); }}>Withdraw request</button></div>}><p>{first} will no longer see this request. You can send a new one later if you change your mind.</p></Dialog>}
    </>
  );
}

export function MyMentors() {
  const d = useDB((x) => x);
  const rels = d.relationships.filter((r) => r.active);
  const primary = rels.find((r) => r.kind === 'primary');
  const specs = rels.filter((r) => r.kind === 'specialist');
  const nextFor = (id: string) => d.sessions.filter((s) => s.menteeId === 'alex' && s.mentorId === id && s.status === 'upcoming').sort((a, b) => a.start.localeCompare(b.start))[0];
  const card = (r: (typeof rels)[number]) => {
    const m = d.mentors.find((x) => x.id === r.mentorId)!;
    const n = nextFor(m.id);
    return (
      <section key={m.id} className="card" aria-label={m.name}>
        <div className="row" style={{ flexWrap: 'nowrap' }}><Avatar text={m.initials} size="l" /><div className="stack" style={{ gap: 4 }}><p className="t-label">{m.name} (sample)</p><p className="t-support">{m.title} · {r.focus}</p><span className={`tag ${r.kind === 'primary' ? 'tag-forest' : 'tag-powder'}`} style={{ alignSelf: 'flex-start' }}>{r.kind === 'primary' ? 'Primary mentor' : 'Specialist mentor'}</span></div></div>
        <p className="t-support muted">Mentoring with you since an accepted request (sample).{n ? ` Next session: ${n.title}, ${fmtDay(n.start)}.` : ' No session booked.'}</p>
        <div className="btn-row"><Link className="btn btn-outline btn-sm" to={`/mentee/mentors/my/${m.id}`}>Manage<span className="visually-hidden"> {m.name}</span></Link><Link className="btn btn-text btn-sm" to={`/mentee/mentors/profile/${m.id}`}>View profile</Link></div>
      </section>
    );
  };
  return (
    <>
      <BackLink to="/mentee/mentors">Back to Mentors</BackLink>
      <div className="page-head"><h1 className="t-page" tabIndex={-1} data-page-heading>My mentors</h1><p className="lead">Your primary mentor supports your overall direction. Specialist mentors help with one focus area. You choose each one and send each request.</p><MentorTabs /></div>
      <div className="grid-main-aside">
        <div className="stack-lg">
          <h2 className="t-h4 forest">Primary mentor</h2>
          {primary ? card(primary) : <Empty title="No primary mentor yet" action={<Link className="btn btn-primary" to="/mentee/mentors/discover">Discover mentors</Link>} />}
          <h2 className="t-h4 forest">Specialist mentors ({specs.length})</h2>
          {specs.length ? specs.map(card) : <Empty title="No specialist mentors yet">Add one whenever focused help would be useful.</Empty>}
        </div>
        <aside className="stack-lg">
          <Card title="Add another specialist mentor"><p className="t-support">You can add as many specialist mentors as are useful to you. There is no fixed limit, and each mentor accepts or declines your request.</p><Link className="btn btn-primary" to="/mentee/mentors/discover">Discover mentors</Link></Card>
          <Card title="How the roles differ"><p className="t-support">Primary: one person who supports your overall direction.</p><p className="t-support">Specialist: focused help in one area. You can have as many as are useful.</p></Card>
        </aside>
      </div>
    </>
  );
}

export function ManageMentor() {
  const { mentorId } = useParams();
  const d = useDB((x) => x);
  const navigate = useNavigate();
  const notify = useNotify();
  const [confirm, setConfirm] = useState(false);
  const m = d.mentors.find((x) => x.id === mentorId);
  const rel = d.relationships.find((r) => r.mentorId === mentorId && r.active);
  if (!m || !rel) return <Empty title="This mentorship is not active" action={<Link className="btn btn-primary" to="/mentee/mentors/my">Back to my mentors</Link>} />;
  const sessions = d.sessions.filter((s) => s.menteeId === 'alex' && s.mentorId === m.id);
  const first = m.name.split(' ')[0];
  return (
    <>
      <BackLink to="/mentee/mentors/my">Back to my mentors</BackLink>
      <div className="page-head"><span className={`tag ${rel.kind === 'primary' ? 'tag-forest' : 'tag-powder'}`} style={{ alignSelf: 'flex-start' }}>{rel.kind === 'primary' ? 'Primary mentor' : 'Specialist mentor'}</span><h1 className="t-page" tabIndex={-1} data-page-heading>Manage mentor — {m.name}</h1><p className="lead">Focus: {rel.focus}. You can end this mentorship at any time.</p></div>
      <div className="grid-main-aside">
        <div className="stack-lg">
          <Card title="Sessions">
            {sessions.length === 0 && <p className="t-support muted">No sessions yet.</p>}
            {sessions.map((s) => <div key={s.id} className="list-row"><div className="grow"><span className="row-title">{s.title}</span><span className="t-support muted">{fmtDayTime(s.start)} · {s.status}</span></div><Link className="btn btn-outline btn-sm" to={`/mentee/mentors/sessions/${s.id}`}>Open</Link></div>)}
          </Card>
          <Card title={`What ${first} can see`}><p className="t-support">Only what you chose in your request, plus session topics you choose. Your private notes, learning records and self-identification are never shared.</p><Link className="btn btn-text btn-sm" style={{ alignSelf: 'flex-start' }} to="/mentee/privacy">Privacy and sharing</Link></Card>
        </div>
        <aside className="card"><h2 className="t-h4">End mentorship</h2><p className="t-support">Ending is your choice. Upcoming sessions with {first} are cancelled. You can ask again later.</p><button type="button" className="btn btn-danger" onClick={() => setConfirm(true)}>End mentorship</button></aside>
      </div>
      {confirm && <Dialog title="End mentorship?" onClose={() => setConfirm(false)} labelledActions={<div className="btn-row"><button className="btn btn-primary" type="button" onClick={() => setConfirm(false)}>Keep mentorship</button><button className="btn btn-danger" type="button" onClick={() => { endMentorship(m.id); notify(`Mentorship with ${m.name} ended (demo).`); navigate('/mentee/mentors/my'); }}>End mentorship</button></div>}><p>{first} will be told the mentorship has ended. Nothing else is shared. Upcoming sessions will be cancelled.</p></Dialog>}
    </>
  );
}

export function Sessions() {
  const d = useDB((x) => x);
  const [tab, setTab] = useState<'upcoming' | 'history'>('upcoming');
  const list = d.sessions.filter((s) => s.menteeId === 'alex' && (tab === 'upcoming' ? s.status === 'upcoming' || s.status === 'proposed' : s.status === 'completed' || s.status === 'cancelled')).sort((a, b) => (tab === 'upcoming' ? a.start.localeCompare(b.start) : b.start.localeCompare(a.start)));
  return (
    <>
      <BackLink to="/mentee/mentors">Back to Mentors</BackLink>
      <div className="page-head"><h1 className="t-page" tabIndex={-1} data-page-heading>Sessions</h1><p className="t-body">Plan, join and look back at sessions with your mentors.</p><MentorTabs /></div>
      <div className="row" role="group" aria-label="Session list">
        <button type="button" className="chip" aria-pressed={tab === 'upcoming'} onClick={() => setTab('upcoming')}>Upcoming</button>
        <button type="button" className="chip" aria-pressed={tab === 'history'} onClick={() => setTab('history')}>History</button>
      </div>
      <div className="grid-main-aside">
        <div className="stack-lg">
          {list.length === 0 && (tab === 'upcoming' ? <Empty title="No upcoming sessions" action={<Link className="btn btn-primary" to="/mentee/mentors/my">Go to my mentors</Link>}>Sessions appear here when a mentor confirms a time.</Empty> : <Empty title="No session history yet">Past sessions appear here.</Empty>)}
          {list.map((s) => { const m = d.mentors.find((x) => x.id === s.mentorId); return (
            <section key={s.id} className="card" aria-label={s.title}>
              <div className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}><div className="date-block"><small>{fmtDay(s.start).split(' ')[0]}</small><strong>{new Date(s.start).getDate()}</strong></div><div><h2 className="t-h4">{s.title}</h2><p className="t-support muted">With {m?.name ?? 'a mentor'} (sample) · {s.minutes} minutes · {s.format.toLowerCase()}</p></div></div>
              <p className="t-label">{s.status === 'upcoming' ? `Starts ${relDays(s.start)} (sample)` : s.status === 'proposed' ? 'Waiting for a time to be confirmed' : s.status === 'cancelled' ? 'Cancelled' : `Completed ${relDays(s.start)}`}</p>
              <SampleBadge />
              <Link className={`btn ${tab === 'upcoming' ? 'btn-secondary' : 'btn-outline'}`} to={`/mentee/mentors/sessions/${s.id}`}>View details<span className="visually-hidden"> — {s.title}</span></Link>
            </section>
          ); })}
        </div>
        <aside className="card"><h2 className="t-h4">About sessions</h2><p className="t-support">You choose whether a session is text, voice or video. A mentor sees only what you choose to share for a session.</p></aside>
      </div>
    </>
  );
}

export function SessionDetails() {
  const { id } = useParams();
  const d = useDB((x) => x);
  const notify = useNotify();
  const [confirm, setConfirm] = useState(false);
  const s = d.sessions.find((x) => x.id === id && x.menteeId === 'alex');
  if (!s) return <Empty title="Session not found" action={<Link className="btn btn-primary" to="/mentee/mentors/sessions">Back to sessions</Link>} />;
  const m = d.mentors.find((x) => x.id === s.mentorId);
  const rel = d.relationships.find((r) => r.mentorId === s.mentorId);
  const end = new Date(new Date(s.start).getTime() + s.minutes * 60000).toISOString();
  return (
    <>
      <BackLink to="/mentee/mentors/sessions">Back to sessions</BackLink>
      <div className="page-head"><SampleBadge /><h1 className="t-page" tabIndex={-1} data-page-heading>{s.title}</h1><p className="t-body">{s.status === 'upcoming' ? `Starts ${relDays(s.start)} (sample)` : s.status === 'completed' ? 'Completed (sample)' : s.status === 'cancelled' ? 'Cancelled' : 'Time not confirmed yet'}</p></div>
      <div className="grid-main-aside">
        <div className="stack-lg">
          <Card title="Session details"><dl className="stack-kv"><dt>When</dt><dd>{fmtDay(s.start)} · {fmtTime(s.start)} to {fmtTime(end)} (sample)</dd><dt>With</dt><dd>{m?.name} (sample){rel ? `, your ${rel.kind} mentor` : ''}</dd><dt>Format</dt><dd>You choose when you join: {s.format.toLowerCase()}</dd>{s.topic && <><dt>Topic you chose</dt><dd>{s.topic}</dd></>}</dl></Card>
          {s.status === 'upcoming' && (
            <>
              <div className="btn-row"><button type="button" className="btn" disabled aria-describedby="join-note">Join session</button><button type="button" className="btn btn-outline" onClick={() => { requestNewTime(s.id); notify('Request to move this session saved (simulated message to your mentor).'); }}>Ask to move the time</button><button type="button" className="btn btn-text" onClick={() => setConfirm(true)}>Cancel session</button></div>
              <p id="join-note" className="t-caption muted">Joining opens at the session time. It is not active in this demo.</p>
            </>
          )}
          {s.status === 'completed' && <Card title="After the session"><p className="t-support">{s.mentorNotes ?? 'Your mentor has not added notes yet.'}</p></Card>}
          <Link className="btn btn-outline" style={{ alignSelf: 'flex-start' }} to="/mentee/mentors/sessions">Back to sessions</Link>
        </div>
        <aside className="card"><h2 className="t-h4">What {m?.name.split(' ')[0]} can see</h2><p className="t-support">The topic you chose{s.topic ? `: ${s.topic.toLowerCase()}` : ''}. Your private notes and learning records are not shared.</p></aside>
      </div>
      {confirm && <Dialog title="Cancel this session?" onClose={() => setConfirm(false)} labelledActions={<div className="btn-row"><button className="btn btn-primary" type="button" onClick={() => setConfirm(false)}>Keep session</button><button className="btn btn-outline" type="button" onClick={() => { cancelSession(s.id); setConfirm(false); notify('Session cancelled (demo).'); }}>Cancel session</button></div>}><p>Your mentor will be told it is cancelled. You can arrange another time later.</p></Dialog>}
      <span className="visually-hidden">{fmtDate(s.start)}</span>
    </>
  );
}

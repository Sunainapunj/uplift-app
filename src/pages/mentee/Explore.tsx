// Explore — Opportunities 572:37909, Limited profile 573:38084, Learning 573:38242, Opportunity details 573:39629,
// Why overlay 573:39794. Growth — Overview 575:38923, Application details 575:40482/40708, Mentorship 575:40937,
// Saved 575:41182, empty states 575:41399/41585.
import { useMemo, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Icon } from '../../components/Icon';
import { BackLink, Banner, Card, Dialog, Empty, PageHead, Progress, SampleBadge, Timeline, fmtDate, fmtDayTime, useNotify } from '../../components/ui';
import { OppCard, WhyDialog } from './Home';
import { STATUS_LABEL, addActivity, applyTo, chooseInterviewTime, oppRecommendations, removeActivity, signalsOf, toggleSaved, toggleSavedLearning, updateActivity, withdrawApplication } from '../../data/api';
import { isLimited } from '../../data/recommend';
import { useDB } from '../../data/store';

function ExploreTabs() {
  const { pathname } = useLocation();
  return (
    <nav className="segmented" aria-label="Explore sections">
      <Link to="/mentee/explore" aria-current={pathname === '/mentee/explore' ? 'page' : undefined}>Opportunities</Link>
      <Link to="/mentee/explore/learning" aria-current={pathname.startsWith('/mentee/explore/learning') ? 'page' : undefined}>Learning</Link>
    </nav>
  );
}

const FILTERS = ['All', 'Internships', 'Jobs', 'Remote', 'Hybrid', 'On site', 'Saved'] as const;

export function Explore() {
  const d = useDB((x) => x);
  const [q, setQ] = useState('');
  const [f, setF] = useState<(typeof FILTERS)[number]>('All');
  const [sort, setSort] = useState<'grouped' | 'closing' | 'title'>('grouped');
  const recs = useMemo(() => oppRecommendations(), [d]); // eslint-disable-line react-hooks/exhaustive-deps
  const limited = isLimited(signalsOf(d.mentee));
  const filtered = recs.filter(({ item: o }) => {
    const hay = [o.title, o.org, ...o.skills, ...o.topics].join(' ').toLowerCase();
    if (q && !q.toLowerCase().split(/\s+/).every((w) => hay.includes(w))) return false;
    if (f === 'Internships') return o.type === 'internship';
    if (f === 'Jobs') return o.type === 'job';
    if (f === 'Remote') return o.mode === 'remote';
    if (f === 'Hybrid') return o.mode === 'hybrid';
    if (f === 'On site') return o.mode === 'on site';
    if (f === 'Saved') return d.saved.includes(o.id);
    return true;
  });
  const sorted = [...filtered].sort((a, b) => sort === 'closing' ? a.item.closes.localeCompare(b.item.closes) : sort === 'title' ? a.item.title.localeCompare(b.item.title) : 0);
  const groups = [
    { g: 'matched', title: 'Matched to you', tag: 'tag-lime', note: 'Based on interests, strengths, skills and goals you have added.' },
    { g: 'grow', title: 'Opportunities to grow', tag: 'tag-powder', note: 'Builds on a strength and asks you to stretch a little.' },
    { g: 'broad', title: 'Discover beyond your interests', tag: 'tag-mustard', note: 'Broad discovery. This is not a personal match.' },
  ] as const;
  return (
    <>
      <div className="page-head">
        <h1 className="t-page" tabIndex={-1} data-page-heading>Explore</h1>
        <p className="lead">Browse opportunities when you are ready. Nothing here is a task, and nothing is shared with an organisation unless you choose to share it.</p>
      </div>
      <ExploreTabs />
      <div className="search"><Icon name="search" /><label htmlFor="opp-search" className="visually-hidden">Search opportunities</label><input id="opp-search" type="search" className="input" placeholder="Search sample roles, skills or organisations" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <div className="row between">
        <div className="chip-row" role="group" aria-label="Filter opportunities">
          {FILTERS.map((x) => <button key={x} type="button" className="chip" aria-pressed={f === x} onClick={() => setF(x)}>{f === x && <Icon name="check" size={16} />}{x}</button>)}
        </div>
        <label className="row t-support" style={{ gap: 8 }}>Sort <select className="select" style={{ minHeight: 44, width: 'auto' }} value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}><option value="grouped">By recommendation group</option><option value="closing">Closing soonest</option><option value="title">Title A–Z</option></select></label>
      </div>
      {limited ? (
        <Banner tone="warning">You have added only a little to your profile, so these are broad discovery options, not personal matches. UPLIFT does not guess missing interests. <Link to="/mentee/profile">Add interests, skills or goals</Link> if you would like suggestions.</Banner>
      ) : (
        <Banner tone="sage">Personal recommendations use only the interests, strengths, skills and goals you have added. They never use a diagnosis, symptoms, working preferences or support needs.</Banner>
      )}
      <p className="t-support muted" role="status" aria-live="polite">{sorted.length} sample opportunit{sorted.length === 1 ? 'y' : 'ies'}{f !== 'All' ? ` · filter: ${f}` : ''}{q ? ` · search: “${q}”` : ''}</p>
      {sorted.length === 0 ? (
        <Empty title={f === 'Saved' ? 'Nothing saved yet' : 'No opportunities match'} action={<button type="button" className="btn btn-primary" onClick={() => { setF('All'); setQ(''); }}>Show all opportunities</button>}>{f === 'Saved' ? 'Use the bookmark on any opportunity to save it for later. Only you can see what you save.' : 'Try a different search or filter.'}</Empty>
      ) : sort === 'grouped' ? (
        <div className="grid-3">
          {groups.map((g) => {
            const items = sorted.filter((r) => r.group === g.g);
            return (
              <section key={g.g} className="stack" aria-labelledby={`g-${g.g}`}>
                <h2 id={`g-${g.g}`} className={`tag ${g.tag}`} style={{ alignSelf: 'flex-start' }}>{g.title}</h2>
                <p className="t-support muted">{g.note}</p>
                {items.length === 0 && <p className="t-support muted">None right now.</p>}
                {items.map((r) => <OppCardNoTag key={r.item.id} rec={r} saved={d.saved.includes(r.item.id)} />)}
              </section>
            );
          })}
        </div>
      ) : (
        <div className="grid-3">{sorted.map((r) => <OppCard key={r.item.id} rec={r} saved={d.saved.includes(r.item.id)} />)}</div>
      )}
    </>
  );
}

function OppCardNoTag(props: Parameters<typeof OppCard>[0]) {
  return <div className="opp-no-tag"><OppCard {...props} /></div>;
}

export function ExploreLearning() {
  const d = useDB((x) => x);
  const notify = useNotify();
  const [q, setQ] = useState('');
  const [f, setF] = useState('All');
  const tags = ['All', 'Under 30 minutes', 'Self-paced', 'Portfolio', 'Interview preparation'];
  const items = d.learning.filter((l) => (f === 'All' || l.tags.includes(f)) && (!q || `${l.title} ${l.summary} ${l.kind}`.toLowerCase().includes(q.toLowerCase())));
  return (
    <>
      <div className="page-head"><h1 className="t-page" tabIndex={-1} data-page-heading>Explore</h1><p className="lead">Browse opportunities when you are ready. Nothing here is a task, and nothing is shared with an organisation unless you choose to share it.</p></div>
      <ExploreTabs />
      <div className="search"><Icon name="search" /><label htmlFor="learn-search" className="visually-hidden">Search learning pathways</label><input id="learn-search" type="search" className="input" placeholder="Search sample learning pathways" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <div className="chip-row" role="group" aria-label="Filter learning">{tags.map((t) => <button key={t} type="button" className="chip" aria-pressed={f === t} onClick={() => setF(t)}>{f === t && <Icon name="check" size={16} />}{t}</button>)}</div>
      <Banner tone="sage">Learning suggestions are optional. UPLIFT does not add anything to your learning plan for you, and learning is separate from job applications.</Banner>
      <h2 className="t-section" style={{ fontSize: '1.25rem' }}>Suggested learning pathways (sample)</h2>
      <p className="t-support muted" role="status" aria-live="polite">{items.length} pathway{items.length === 1 ? '' : 's'}</p>
      {items.length === 0 ? <Empty title="No pathways match" action={<button type="button" className="btn btn-primary" onClick={() => { setF('All'); setQ(''); }}>Show all</button>} /> : (
        <div className="grid-3">
          {items.map((l) => {
            const inPlan = d.activities.some((a) => a.title === l.title);
            const saved = d.savedLearning.includes(l.id);
            return (
              <article key={l.id} className="stack">
                <SampleBadge />
                <div className="card" style={{ padding: 20 }}>
                  <div className="row" style={{ flexWrap: 'nowrap' }}><span className="icon-chip" style={{ background: 'var(--accent-mustard)' }}><Icon name="sparkle" /></span><div><h3 className="t-h4">Sample: {l.title}</h3><p className="t-support muted">{l.kind} · sample</p></div></div>
                  <p className="t-support">{l.summary}</p>
                  <div className="chip-row" style={{ gap: 8 }}><span className="pill pill-sage">About {l.minutes} min</span>{l.tags.filter((t) => t !== 'Under 30 minutes').map((t) => <span key={t} className="pill pill-sage">{t}</span>)}</div>
                  <div className="btn-row">
                    <button type="button" className="btn btn-primary btn-sm" disabled={inPlan} onClick={() => { addActivity(l.title); notify(`Added “${l.title}” to your learning. You can pause or remove it in Growth.`); }}>{inPlan ? 'In your learning' : 'Add to my learning'}</button>
                    <button type="button" className="btn-icon" aria-pressed={saved} aria-label={saved ? `Remove ${l.title} from saved` : `Save ${l.title}`} onClick={() => { toggleSavedLearning(l.id); notify(saved ? 'Removed from saved learning.' : 'Saved for later.'); }}><Icon name="bookmark" /></button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}

export function OpportunityDetails() {
  const { oppId } = useParams();
  const d = useDB((x) => x);
  const notify = useNotify();
  const [why, setWhy] = useState(false);
  const recs = useMemo(() => oppRecommendations(), [d]); // eslint-disable-line react-hooks/exhaustive-deps
  const rec = recs.find((r) => r.item.id === oppId);
  const o = d.opportunities.find((x) => x.id === oppId);
  if (!o) return <Empty title="Opportunity not found" action={<Link className="btn btn-primary" to="/mentee/explore">Back to Explore</Link>} />;
  const saved = d.saved.includes(o.id);
  const app = d.applications.find((a) => a.oppId === o.id && a.candidateId === 'alex' && a.status !== 'withdrawn');
  const label = rec ? { matched: 'Matched to you', grow: 'Opportunities to grow', broad: 'Discover beyond your interests' }[rec.group] : 'Explore';
  return (
    <>
      <BackLink to="/mentee/explore">Back to Explore</BackLink>
      <PageHead title={`Sample: ${o.title}`} lead={`${o.org} · ${o.mode} · ${o.pattern} (sample) · closes ${fmtDate(o.closes)}`} />
      <div className="grid-main-aside">
        <div className="stack-lg">
          <section className="stack"><h2 className="t-h4" style={{ fontSize: '1.25rem' }}>About this role (sample)</h2><p>{o.summary}</p></section>
          {o.supports.length > 0 && <section className="stack"><h2 className="t-h4" style={{ fontSize: '1.25rem' }}>Stated by the organisation (sample)</h2><ul>{o.supports.map((s) => <li key={s}>{s}</li>)}</ul></section>}
          <section className="stack"><h2 className="t-h4" style={{ fontSize: '1.25rem' }}>Skills the role mentions (sample)</h2><p>{o.skills.join(' · ')}</p></section>
        </div>
        <aside className="card card-strong">
          <h2 className="t-h4">Your choices</h2>
          <button type="button" className="btn btn-primary" aria-pressed={saved} onClick={() => { const now = toggleSaved(o.id); notify(now ? 'Saved for later. Only you can see this.' : 'Removed from saved.'); }}>{saved ? 'Saved — remove' : 'Save for later'}</button>
          <button type="button" className="btn btn-secondary" onClick={() => setWhy(true)}>Why am I seeing this?</button>
          {app ? <Link className="btn btn-outline" to={`/mentee/growth/applications/${app.id}`}>View your application</Link> : <Link className="btn btn-outline" to={`/mentee/explore/${o.id}/apply`}>Apply or express interest</Link>}
          <p className="t-caption muted" style={{ fontSize: '.8125rem', lineHeight: 1.4 }}>Saving keeps this to yourself. Nothing is shared with the organisation unless you choose to apply, and you will review what would be shared first. Applying and tracking applications happen in Growth.</p>
        </aside>
      </div>
      {why && <WhyDialog group={label} reason={rec?.reason ?? ''} onClose={() => setWhy(false)} />}
    </>
  );
}

export function Apply() {
  const { oppId } = useParams();
  const d = useDB((x) => x);
  const navigate = useNavigate();
  const notify = useNotify();
  const o = d.opportunities.find((x) => x.id === oppId);
  const me = d.mentee;
  const [skills, setSkills] = useState<string[]>(me.skills);
  const [interests, setInterests] = useState<string[]>([]);
  const [goals, setGoals] = useState<string[]>([]);
  const [portfolio, setPortfolio] = useState(false);
  const [cover, setCover] = useState('');
  const [adjust, setAdjust] = useState('');
  const [review, setReview] = useState(false);
  const [err, setErr] = useState('');
  if (!o) return <Empty title="Opportunity not found" />;
  const toggle = (list: string[], set: (v: string[]) => void, v: string) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!skills.length && !cover.trim() && !portfolio) { setErr('Choose at least one thing to share, such as a skill, your portfolio or a short note, so the organisation can consider you.'); document.getElementById('apply-err')?.focus(); return; }
    setErr('');
    setReview(true);
  };
  const group = (title: string, opts: string[], val: string[], set: (v: string[]) => void) => (
    <fieldset className="card" style={{ margin: 0 }}><legend className="t-label" style={{ float: 'left' }}>{title}</legend>
      {opts.length === 0 && <p className="t-support muted" style={{ clear: 'both' }}>Nothing added to your profile yet.</p>}
      {opts.map((x) => <label key={x} className="check-row" style={{ clear: 'both' }}><input type="checkbox" checked={val.includes(x)} onChange={() => toggle(val, set, x)} />{x}</label>)}
    </fieldset>
  );
  return (
    <>
      <BackLink to={`/mentee/explore/${o.id}`}>Back to the role</BackLink>
      <PageHead title={`Apply: ${o.title}`} lead="Choose exactly what to share with this organisation. Nothing is sent until you confirm. Diagnosis, private notes and working preferences are never included." />
      <form className="grid-main-aside" onSubmit={submit} noValidate>
        <div className="stack-lg">
          {err && <p id="apply-err" tabIndex={-1} role="alert" className="banner banner-error">{err}</p>}
          {group('Skills to share', me.skills, skills, setSkills)}
          {group('Interests to share', me.interests, interests, setInterests)}
          {group('Career goals to share', me.goals, goals, setGoals)}
          <label className="check-row card" style={{ flexDirection: 'row' }}><input type="checkbox" checked={portfolio} onChange={(e) => setPortfolio(e.target.checked)} /><span><strong className="t-label">Include my portfolio link (sample)</strong></span></label>
          <label className="field"><span className="label">A short note (optional)</span><textarea className="textarea" value={cover} maxLength={600} onChange={(e) => setCover(e.target.value)} placeholder="What interests you about this role?" /></label>
          <label className="field"><span className="label">An adjustment you would like for the process (optional)</span><input className="input" value={adjust} onChange={(e) => setAdjust(e.target.value)} placeholder="e.g. Interview questions in writing beforehand" /><span className="hint">You choose the words. Only this text is shared, never a reason or diagnosis.</span></label>
          <div className="btn-row"><button type="submit" className="btn btn-primary">Review what will be shared</button><Link className="btn btn-outline" to={`/mentee/explore/${o.id}`}>Cancel</Link></div>
        </div>
        <aside className="card"><h2 className="t-h4">Never shared</h2><p className="t-support">Self-identification, private notes, personal experiences, working preferences and learning records.</p></aside>
      </form>
      {review && (
        <Dialog title="Send this application?" onClose={() => setReview(false)} labelledActions={
          <div className="btn-row"><button className="btn btn-outline" type="button" onClick={() => setReview(false)}>Go back and edit</button>
            <button className="btn btn-primary" type="button" onClick={() => { const id = applyTo(o.id, { skills, interests, goals, portfolio, coverNote: cover.trim(), adjustment: adjust.trim() }); notify('Application saved as sent (demo). Track it in Growth.'); navigate(`/mentee/growth/applications/${id}`); }}>Send application</button></div>}>
          <p className="t-support">{o.org} (sample) will see:</p>
          <ul className="bullets"><li>Your display name: {me.name} (sample)</li>{skills.length > 0 && <li>Skills: {skills.join(', ')}</li>}{interests.length > 0 && <li>Interests: {interests.join(', ')}</li>}{goals.length > 0 && <li>Goals: {goals.join(', ')}</li>}{portfolio && <li>Portfolio link (sample)</li>}{cover.trim() && <li>Your note</li>}{adjust.trim() && <li>Adjustment: {adjust.trim()}</li>}</ul>
          <p className="t-caption muted">Demo: the application is stored in this browser and appears in the sample Industry Partner portal. No real organisation receives it.</p>
        </Dialog>
      )}
    </>
  );
}

// ---------------- Growth ----------------
function GrowthTabs() {
  const { pathname } = useLocation();
  const t = [['Overview', '/mentee/growth'], ['Mentorship', '/mentee/growth/mentorship'], ['Saved', '/mentee/growth/saved']];
  return <nav className="segmented" aria-label="Growth sections">{t.map(([l, to]) => <Link key={to} to={to} aria-current={pathname === to ? 'page' : undefined}>{l}</Link>)}</nav>;
}

export function Growth() {
  const d = useDB((x) => x);
  const apps = d.applications.filter((a) => a.candidateId === 'alex');
  const active = apps.filter((a) => a.status !== 'withdrawn');
  const empty = !apps.length && !d.activities.length && !d.saved.length;
  return (
    <>
      <div className="page-head"><h1 className="t-page" tabIndex={-1} data-page-heading>Growth</h1><p className="lead">Learning and employment are tracked separately. Everything here is sample data, and you decide what to add.</p></div>
      <GrowthTabs />
      {empty ? <Empty title="Nothing here yet" action={<Link className="btn btn-primary" to="/mentee/explore">Open Explore</Link>}>When you add learning, save an opportunity or apply for one, it appears here.</Empty> : (
        <div className="grid-2">
          <section className="card" aria-labelledby="lsd">
            <div className="row"><h2 id="lsd" className="t-card forest">Learning and Skill Development</h2><SampleBadge /></div>
            <p className="t-label forest">Learning activities</p>
            {d.activities.length === 0 && <p className="t-support muted">No learning added. <Link to="/mentee/explore/learning">Browse learning</Link></p>}
            {d.activities.map((a) => <Progress key={a.id} label={a.title} value={a.progress} note={`${a.source === 'you' ? 'Chosen by you' : 'Assigned by mentor'} · ${a.paused ? 'paused' : 'you can change or pause this any time'}`} />)}
            <Link className="btn btn-tertiary btn-sm" to="/mentee/growth/mentorship">Manage learning</Link>
          </section>
          <section className="card" aria-labelledby="cep">
            <div className="row"><h2 id="cep" className="t-card forest">Career and Employment Progress</h2><SampleBadge /></div>
            <div className="row" style={{ flexWrap: 'nowrap' }}>
              <Link to="/mentee/growth/saved" className="card" style={{ background: 'var(--surface-cream)', padding: '12px 16px', flex: 1, gap: 0, textDecoration: 'none', color: 'inherit' }}><strong className="t-h3 forest" style={{ fontSize: '1.75rem' }}>{d.saved.length}</strong><span className="t-support muted">Saved opportunities (sample)</span></Link>
              <div className="card" style={{ background: 'var(--surface-cream)', padding: '12px 16px', flex: 1, gap: 0 }}><strong className="t-h3 forest" style={{ fontSize: '1.75rem' }}>{active.length}</strong><span className="t-support muted">Submitted applications (sample)</span></div>
            </div>
            <p className="t-label forest">Your applications (sample) · open one to see its status updates</p>
            <div className="stack" style={{ gap: 2 }}><p className="t-label forest">Interview preparation</p><p className="t-support">Practice questions are available whenever you want them. Optional. <Link to="/mentee/explore/learning">Browse preparation</Link></p></div>
            <div className="stack" style={{ gap: 2 }}><p className="t-label forest">Career milestones</p><p className="t-support">Marked by you: updated CV (sample).</p></div>
            {apps.length === 0 && <p className="t-support muted">No applications yet.</p>}
            {apps.map((a) => { const o = d.opportunities.find((x) => x.id === a.oppId)!; return (
              <Link key={a.id} to={`/mentee/growth/applications/${a.id}`} className="card" style={{ padding: 16, textDecoration: 'none', color: 'inherit' }}>
                <span className="t-h4 forest">Sample: {o.title}</span><span className="t-label muted">{o.org}</span>
                <span className="tag tag-powder" style={{ alignSelf: 'flex-start', fontSize: '.875rem', padding: '6px 12px' }}><Icon name="info" size={16} />{a.status === 'interview' ? (a.interview?.chosen ? 'Interview scheduled' : 'Interview invitation') : STATUS_LABEL[a.status]}</span>
              </Link>
            ); })}
          </section>
        </div>
      )}
    </>
  );
}

export function GrowthMentorship() {
  const d = useDB((x) => x);
  const notify = useNotify();
  const done = d.sessions.filter((s) => s.menteeId === 'alex' && s.status === 'completed');
  return (
    <>
      <div className="page-head"><h1 className="t-page" tabIndex={-1} data-page-heading>Growth</h1><p className="lead">Mentorship progress and learning activity. You can change, pause or remove anything you chose.</p></div>
      <GrowthTabs />
      <div className="grid-2">
        <Card title="Learning activities">
          {d.activities.length === 0 && <Empty title="No learning yet" action={<Link className="btn btn-primary" to="/mentee/explore/learning">Browse learning</Link>} />}
          {d.activities.map((a) => (
            <div key={a.id} className="stack" style={{ borderBottom: '1px solid var(--border-default)', paddingBottom: 12 }}>
              <Progress label={a.title} value={a.progress} note={`${a.source === 'you' ? 'Chosen by you' : 'Assigned by mentor'}${a.paused ? ' · paused' : ''}`} />
              <div className="btn-row">
                <button type="button" className="btn btn-tertiary btn-sm" disabled={a.paused || a.progress >= 100} onClick={() => { updateActivity(a.id, { progress: Math.min(100, a.progress + 20) }); notify(`Progress on “${a.title}” updated.`); }}>Log progress (+20%)</button>
                <button type="button" className="btn btn-text btn-sm" onClick={() => { updateActivity(a.id, { paused: !a.paused }); notify(a.paused ? 'Resumed.' : 'Paused. Nothing is lost.'); }}>{a.paused ? 'Resume' : 'Pause'}</button>
                {a.source === 'you' && <button type="button" className="btn btn-text btn-sm" onClick={() => { removeActivity(a.id); notify(`Removed “${a.title}”.`); }}>Remove</button>}
              </div>
            </div>
          ))}
        </Card>
        <Card title="Mentorship progress">
          <Timeline items={[
            ...done.map((s) => ({ title: `${s.title} (sample)`, text: `${fmtDate(s.start)} · with ${d.mentors.find((m) => m.id === s.mentorId)?.name}`, state: 'done' as const })),
            ...d.sessions.filter((s) => s.menteeId === 'alex' && s.status === 'upcoming').slice(0, 2).map((s) => ({ title: `${s.title} (sample)`, text: `${fmtDayTime(s.start)} · upcoming`, state: 'current' as const })),
          ]} />
          <Link className="btn btn-tertiary btn-sm" to="/mentee/mentors/sessions">Open sessions</Link>
        </Card>
      </div>
    </>
  );
}

export function GrowthSaved() {
  const d = useDB((x) => x);
  const notify = useNotify();
  const saved = d.opportunities.filter((o) => d.saved.includes(o.id));
  const savedL = d.learning.filter((l) => d.savedLearning.includes(l.id));
  return (
    <>
      <div className="page-head"><h1 className="t-page" tabIndex={-1} data-page-heading>Growth</h1><p className="lead">Things you saved for later. Only you can see these.</p></div>
      <GrowthTabs />
      {saved.length === 0 && savedL.length === 0 ? <Empty title="Nothing saved yet" action={<Link className="btn btn-primary" to="/mentee/explore">Open Explore</Link>}>Use the bookmark on an opportunity or learning pathway to keep it here.</Empty> : (
        <div className="stack-lg">
          <h2 className="t-h4 forest">Saved opportunities ({saved.length})</h2>
          <div className="grid-3">{saved.map((o) => (
            <article key={o.id} className="card" style={{ padding: 20 }}><SampleBadge /><h3 className="t-h4">Sample: {o.title}</h3><p className="t-support muted">{o.org} · {o.mode}</p>
              <div className="btn-row"><Link className="btn btn-primary btn-sm" to={`/mentee/explore/${o.id}`}>View role</Link><button type="button" className="btn btn-text btn-sm" onClick={() => { toggleSaved(o.id); notify(`Removed “${o.title}” from saved.`); }}>Remove</button></div></article>
          ))}</div>
          {savedL.length > 0 && <><h2 className="t-h4 forest">Saved learning ({savedL.length})</h2><div className="grid-3">{savedL.map((l) => <article key={l.id} className="card"><h3 className="t-h4">{l.title}</h3><button type="button" className="btn btn-text btn-sm" onClick={() => toggleSavedLearning(l.id)}>Remove</button></article>)}</div></>}
        </div>
      )}
    </>
  );
}

export function ApplicationDetails() {
  const { id } = useParams();
  const d = useDB((x) => x);
  const notify = useNotify();
  const [confirm, setConfirm] = useState(false);
  const a = d.applications.find((x) => x.id === id && x.candidateId === 'alex');
  if (!a) return <Empty title="Application not found" action={<Link className="btn btn-primary" to="/mentee/growth">Back to Growth</Link>} />;
  const o = d.opportunities.find((x) => x.id === a.oppId)!;
  const order = ['saved', 'applied', 'reviewing', 'interview', 'offer'];
  const cur = a.status === 'not-progressing' || a.status === 'withdrawn' ? -1 : order.indexOf(a.status);
  const items = order.map((s, i) => {
    const h = a.history.find((x) => x.status === s);
    const isInterview = s === 'interview' && a.interview;
    return {
      title: s === 'interview' ? (a.interview?.chosen ? 'Interview scheduled' : 'Interview') : s === 'offer' ? 'Decision received' : STATUS_LABEL[s as keyof typeof STATUS_LABEL],
      text: isInterview && a.interview?.chosen ? `${fmtDayTime(a.interview.chosen)}, online (sample) · you decide whether to attend` : h ? `${h.note} · ${fmtDate(h.at)} (sample)` : s === 'offer' ? 'Not yet. You will see it here when the organisation shares it' : 'Not yet',
      state: (i < cur || (h && i !== cur) ? 'done' : i === cur ? 'current' : 'todo') as 'done' | 'current' | 'todo',
    };
  });
  return (
    <>
      <BackLink to="/mentee/growth">Back to Growth</BackLink>
      <PageHead title={`Sample: ${o.title}`} lead={`${o.org} · ${o.mode} (sample)`} />
      <div className="grid-main-aside">
        <div className="stack-lg">
          <section className="stack"><h2 className="t-section" style={{ fontSize: '1.25rem' }}>Status updates</h2>
            {a.status === 'withdrawn' ? <Banner tone="warning">You withdrew this application. The organisation can no longer see it.</Banner> : a.status === 'not-progressing' ? <Banner tone="info">The organisation is not progressing this application (sample). This is not a judgement of you.</Banner> : <Timeline items={items} />}
          </section>
          {a.partnerMessage && <Card title="Latest update from the organisation (sample)"><p className="t-support">{a.partnerMessage}</p></Card>}
          {a.status === 'interview' && a.interview && (
            <Card title={a.interview.chosen ? 'Your interview time' : 'Choose an interview time'}>
              {a.interview.chosen ? <p>{fmtDayTime(a.interview.chosen)} · online (sample). <span className="muted">You can ask to change it.</span></p> : <p className="t-support">Pick a time that suits you. Interview preparation is optional.</p>}
              <div className="chip-row" role="radiogroup" aria-label="Interview times">
                {a.interview.options.map((t) => <button key={t} type="button" role="radio" aria-checked={a.interview?.chosen === t} className="chip" onClick={() => { chooseInterviewTime(a.id, t); notify(`Interview time chosen: ${fmtDayTime(t)} (simulated).`); }}>{fmtDayTime(t)}</button>)}
              </div>
              <Link className="btn btn-text btn-sm" style={{ alignSelf: 'flex-start' }} to="/mentee/explore/learning">Optional: practise interview questions</Link>
            </Card>
          )}
          {a.status !== 'withdrawn' && a.status !== 'not-progressing' && <button type="button" className="btn btn-outline" style={{ alignSelf: 'flex-start' }} onClick={() => setConfirm(true)}>Withdraw application</button>}
        </div>
        <aside className="card card-strong"><h2 className="t-h4">What you shared</h2>
          <p className="t-support">Shared with this organisation: {[a.shared.skills.length && 'skills', a.shared.interests.length && 'interests', a.shared.goals.length && 'career goals', a.shared.portfolio && 'portfolio link', a.shared.coverNote && 'a short note', a.shared.adjustment && 'an adjustment request'].filter(Boolean).join(', ') || 'your display name only'} (sample).</p>
          <p className="t-support">Not shared: personal experiences, support needs, self-identification and anything you kept private.</p>
          <p className="t-support">Nothing else is shared unless you choose to share it.</p>
        </aside>
      </div>
      {confirm && <Dialog title="Withdraw this application?" onClose={() => setConfirm(false)} labelledActions={<div className="btn-row"><button className="btn btn-primary" type="button" onClick={() => setConfirm(false)}>Keep application</button><button className="btn btn-outline" type="button" onClick={() => { withdrawApplication(a.id); setConfirm(false); notify('Application withdrawn (demo).'); }}>Withdraw</button></div>}><p>The organisation will no longer see your application. You can apply again while the role is open.</p></Dialog>}
    </>
  );
}

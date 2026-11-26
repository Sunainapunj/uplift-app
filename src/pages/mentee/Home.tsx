// Mentee Home — Desktop 464:688, Mobile 465:904. Profile — PR1 136:1041.
import { asset } from '../../components/asset';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../../components/Icon';
import { AddOwn, Avatar, Banner, Card, ChipToggle, Dialog, PageHead, Progress, SampleBadge, Toggle, fmtDay, relDays, useNotify } from '../../components/ui';
import { oppRecommendations, signalsOf, toggleSaved, updateMentee } from '../../data/api';
import { recommendOpportunities } from '../../data/recommend';
import { useDB } from '../../data/store';
import { SELF_ID_LABELS } from '../../data/privacy';
import type { MenteeProfile } from '../../data/types';

export function Home() {
  const d = useDB((x) => x);
  const m = d.mentee;
  const [activity, setActivity] = useState<null | 'strengths' | 'field'>(null);
  const recs = useMemo(() => recommendOpportunities(signalsOf(m), d.opportunities), [m, d.opportunities]);
  const pick = (g: string) => recs.find((r) => r.group === g);
  const preview = [pick('matched'), pick('grow'), pick('broad')].filter(Boolean) as typeof recs;
  const primary = d.relationships.find((r) => r.kind === 'primary' && r.active);
  const primaryMentor = d.mentors.find((x) => x.id === primary?.mentorId);
  const next = d.sessions.filter((s) => s.menteeId === 'alex' && s.status === 'upcoming').sort((a, b) => a.start.localeCompare(b.start))[0];
  const nextMentor = d.mentors.find((x) => x.id === next?.mentorId);
  const pending = d.requests.filter((r) => r.status === 'pending');
  const apps = d.applications.filter((a) => a.candidateId === 'alex' && a.status !== 'withdrawn');
  const needsOnboarding = !m.onboarding.completed;

  return (
    <>
      <h1 className="visually-hidden" tabIndex={-1} data-page-heading>Home</h1>
      {needsOnboarding && (
        <Banner icon="sparkle" tone="warning">
          <span>Your profile is not set up yet. It is optional, and suggestions stay broad until you add something. <Link to="/mentee/onboarding"><strong>Set up my profile</strong></Link></span>
        </Banner>
      )}
      <section className="card-hero" aria-labelledby="welcome">
        <div className="row" style={{ alignItems: 'center', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap-reverse' }}>
          <div className="stack" style={{ flex: '1 1 420px', gap: 16 }}>
            <div className="row"><h2 id="welcome" className="t-h3" style={{ fontSize: '2.25rem', lineHeight: '2.75rem', fontWeight: 600 }}>Welcome back{m.name ? `, ${m.name}` : ''}</h2><SampleBadge /></div>
            <p className="t-body" style={{ fontSize: '1.0625rem', maxWidth: 620 }}>This is your space to explore careers at your own pace. Nothing here is required, and you decide what to share and with whom.</p>
            <div className="banner banner-sage" style={{ flexDirection: 'column', gap: 4, maxWidth: 632 }}>
              <strong className="t-label forest">Your journey so far (sample data)</strong>
              <span>You have {primary ? 'a primary mentor' : 'no mentor yet'}, {d.sessions.filter((s) => s.menteeId === 'alex' && s.status === 'upcoming').length} session{d.sessions.filter((s) => s.menteeId === 'alex' && s.status === 'upcoming').length === 1 ? '' : 's'} coming up, {d.activities.filter((a) => !a.paused).length} learning activities in progress and {d.saved.length} saved opportunit{d.saved.length === 1 ? 'y' : 'ies'}.</span>
            </div>
          </div>
          <div className="hero-art"><img src={asset('/figma/illus-desk.png')} alt="" style={{ mixBlendMode: 'multiply' }} /></div>
        </div>
      </section>

      <section className="card" aria-labelledby="career-profile" style={{ padding: 24, gap: 20 }}>
        <div className="row between">
          <div className="stack" style={{ gap: 2 }}>
            <h2 id="career-profile" className="t-section" style={{ color: 'var(--brand-forest)' }}>Your career profile</h2>
            <p className="t-support muted">Only what you have chosen to add. Diagnosis and personal experiences are never shown here.</p>
          </div>
          <div className="btn-row">
            <Link className="btn btn-outline btn-sm" to="/mentee/profile">Edit profile</Link>
            <Link className="btn btn-sm" style={{ border: '1px solid var(--border-strong)', color: 'var(--brand-forest)' }} to="/mentee/privacy"><Icon name="eye" />Privacy and sharing</Link>
          </div>
        </div>
        <div className="grid-3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
          {([['Interests', m.interests], ['Strengths', m.strengths], ['Skills', m.skills]] as const).map(([t, list]) => (
            <div key={t} className="stack"><h3 className="t-label">{t}</h3>{list.length ? <div className="chip-row" style={{ gap: 8 }}>{list.map((x) => <span key={x} className="pill">{x}</span>)}</div> : <p className="t-support muted">Nothing added yet.</p>}</div>
          ))}
          <div className="stack"><h3 className="t-label">Career goals</h3>
            {m.goals.length ? <div className="chip-row" style={{ gap: 8 }}>{m.goals.map((g) => <span key={g} className="pill">{g}</span>)}</div> : <><p className="t-support muted">Nothing added yet. That is fine; suggestions below work without it.</p><Link to="/mentee/profile#goals" className="t-label" style={{ color: 'var(--brand-blue-ink)' }}>Add a goal, if you like</Link></>}
          </div>
        </div>
        <Banner icon="info" tone="sage">Personal experiences are private by default. You decide what is shared, with whom and for what purpose. Employers never see this automatically.</Banner>
      </section>

      <section className="stack" aria-labelledby="next-steps">
        <h2 id="next-steps" className="t-section">Your next steps</h2>
        <p className="t-support muted">Suggestions only. Explore when you are ready, or skip them. Nothing here is required.</p>
        <div className="grid-3">
          {[
            { icon: 'sparkle' as const, bg: 'var(--brand-lime)', t: 'Recognise your strengths', d: 'Put words to what you already do well, with a short reflection.', act: () => setActivity('strengths') },
            { icon: 'compass' as const, bg: 'var(--accent-powder)', t: 'Discover a new career field', d: 'Browse fields you may not have thought about yet.', act: () => setActivity('field') },
            { icon: 'book' as const, bg: 'var(--accent-mustard)', t: 'Explore a learning opportunity', d: 'Pick a short course or resource that suits your pace.', to: '/mentee/explore/learning' },
          ].map((c) => (
            <article key={c.t} className="card" style={{ gap: 12 }}>
              <div className="row between"><span className="icon-chip" style={{ background: c.bg }}><Icon name={c.icon} /></span><span className="tag tag-neutral">Optional</span></div>
              <h3 className="t-h4">{c.t}</h3>
              <p className="t-support">{c.d}</p>
              {c.to ? <Link className="btn btn-outline btn-sm" to={c.to}>Start</Link> : <button type="button" className="btn btn-outline btn-sm" onClick={c.act}>Start</button>}
            </article>
          ))}
        </div>
      </section>

      <section className="stack" aria-labelledby="mentorship-h">
        <h2 id="mentorship-h" className="t-section">Mentorship</h2>
        <p className="t-support muted">You choose who to request. A mentor accepts or declines, and you can have one primary mentor and specialist mentors.</p>
        <div className="grid-3">
          <Card title="Your mentors (sample data)">
            {primaryMentor ? (
              <div className="row"><Avatar text={primaryMentor.initials} /><div><p className="t-label">{primaryMentor.name} (sample)</p><p className="t-support muted">{primary?.focus}</p><span className="tag tag-forest">Primary mentor</span></div></div>
            ) : <p className="t-support muted">No mentor yet.</p>}
            <Link className="btn btn-tertiary btn-sm" to="/mentee/mentors/discover">Discover specialist mentors</Link>
          </Card>
          <Card title="Next session (sample data)">
            {next ? (
              <>
                <div className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
                  <div className="date-block"><small>{fmtDay(next.start).split(' ')[0]}</small><strong>{new Date(next.start).getDate()}</strong></div>
                  <div><p className="t-h4">{next.title}</p><p className="t-support muted">With {nextMentor?.name} (sample) · {next.minutes} minutes · {next.format.toLowerCase()}</p></div>
                </div>
                <p className="t-label">Starts {relDays(next.start)}</p>
                <Link className="btn btn-secondary btn-sm" to={`/mentee/mentors/sessions/${next.id}`}>Open session</Link>
              </>
            ) : <p className="t-support muted">No sessions booked.</p>}
          </Card>
          <Card title="Mentor requests (sample data)">
            {pending.length ? pending.slice(0, 2).map((r) => {
              const mm = d.mentors.find((x) => x.id === r.mentorId);
              return <Link key={r.id} to={`/mentee/mentors/requests/${r.id}`} className="stack" style={{ textDecoration: 'none', color: 'inherit', gap: 6 }}><span className="tag tag-info" style={{ alignSelf: 'flex-start' }}><Icon name="info" size={16} />Pending · waiting for reply</span><span className="t-label">Request to {mm?.name} (sample), {r.focus.toLowerCase()}</span></Link>;
            }) : <p className="t-support muted">No pending requests.</p>}
            <p className="t-support muted">The mentor accepts or declines, and you will be told here.</p>
          </Card>
        </div>
      </section>

      <section className="stack" aria-labelledby="explore-h">
        <div className="row between"><div><h2 id="explore-h" className="t-section">Explore opportunities</h2><p className="t-support muted">A short preview. Open Explore for the full list.</p></div><Link className="btn btn-primary btn-sm" to="/mentee/explore">Open Explore</Link></div>
        <Banner tone="sage">Personal recommendations use only the interests, strengths, skills and goals you have added. They never use a diagnosis, symptoms, working preferences or support needs.</Banner>
        <div className="grid-3">
          {preview.map((r) => <OppCard key={r.item.id} rec={r} saved={d.saved.includes(r.item.id)} />)}
        </div>
      </section>

      <section className="stack" aria-labelledby="growth-h">
        <h2 id="growth-h" className="t-section">Growth snapshot</h2>
        <p className="t-support muted">Learning and employment are tracked separately. Nothing in your learning is shared with employers.</p>
        <div className="grid-2">
          <Card title="Learning and Skill Development">
            {d.activities.map((a) => <Progress key={a.id} label={a.title} value={a.progress} note={`${a.source === 'you' ? 'Chosen by you' : 'Assigned by mentor'} · ${a.paused ? 'paused' : 'you can change or pause this any time'}`} />)}
            <Link className="btn btn-tertiary btn-sm" to="/mentee/growth/mentorship">Open learning</Link>
          </Card>
          <Card title="Career and Employment Progress">
            <div className="row">
              <div className="card" style={{ background: 'var(--surface-cream)', padding: 16, flex: 1, gap: 0 }}><strong className="t-h3 forest">{d.saved.length}</strong><span className="t-support muted">Saved opportunities (sample)</span></div>
              <div className="card" style={{ background: 'var(--surface-cream)', padding: 16, flex: 1, gap: 0 }}><strong className="t-h3 forest">{apps.length}</strong><span className="t-support muted">Submitted applications (sample)</span></div>
            </div>
            <Link className="btn btn-tertiary btn-sm" to="/mentee/growth">Open Growth</Link>
          </Card>
        </div>
      </section>

      {activity === 'strengths' && <StrengthsActivity m={m} onClose={() => setActivity(null)} />}
      {activity === 'field' && <FieldActivity m={m} onClose={() => setActivity(null)} />}
    </>
  );
}

export function OppCard({ rec, saved }: { rec: ReturnType<typeof oppRecommendations>[number]; saved: boolean }) {
  const notify = useNotify();
  const [why, setWhy] = useState(false);
  const o = rec.item;
  const label = { matched: ['Matched to you', 'tag-lime'], grow: ['Opportunities to grow', 'tag-powder'], broad: ['Discover beyond your interests', 'tag-mustard'] }[rec.group];
  return (
    <article className="stack">
      <span className={`tag ${label[1]}`} style={{ alignSelf: 'flex-start' }}>{label[0]}</span>
      <div className="card" style={{ padding: 20 }}>
        <SampleBadge />
        <h3 className="t-h4">Sample: {o.title}</h3>
        <p className="t-support muted">{o.org} · {o.mode} (sample)</p>
        {o.supports[0] && <p className="t-support">Stated by the organisation (sample): {o.supports[0].charAt(0).toLowerCase() + o.supports[0].slice(1)}.</p>}
        <div className="row" style={{ flexWrap: 'nowrap' }}>
          <button type="button" className="btn-icon" style={{ minWidth: 52, minHeight: 52 }} aria-pressed={saved} aria-label={saved ? `Remove ${o.title} from saved` : `Save ${o.title}`}
            onClick={() => { const now = toggleSaved(o.id); notify(now ? `Saved “${o.title}”. Only you can see this.` : `Removed “${o.title}” from saved.`); }}>
            <Icon name="bookmark" />
          </button>
          <Link className="btn btn-primary" style={{ flex: 1 }} to={`/mentee/explore/${o.id}`}>View role</Link>
        </div>
      </div>
      <button type="button" className="banner banner-sage" style={{ border: 0, textAlign: 'left', flexDirection: 'column', gap: 6 }} onClick={() => setWhy(true)} aria-haspopup="dialog">
        <span className="row t-label forest"><Icon name="info" />Why am I seeing this?</span>
        <span style={{ fontSize: '.8125rem' }}>{rec.reason}</span>
      </button>
      {why && <WhyDialog reason={rec.reason} group={label[0]} onClose={() => setWhy(false)} />}
    </article>
  );
}

export function WhyDialog({ reason, group, onClose }: { reason: string; group: string; onClose: () => void }) {
  return (
    <Dialog title="Why am I seeing this?" onClose={onClose} labelledActions={<button type="button" className="btn btn-primary btn-block" onClick={onClose}>Close</button>}>
      <p>This opportunity is shown in “{group}”. {reason}</p>
      <p>UPLIFT only uses the interests, strengths, skills and career goals you added. It does not use diagnosis, support needs or working preferences.</p>
      <p>You can change what you have added at any time from your <Link to="/mentee/profile">profile</Link>.</p>
    </Dialog>
  );
}

function StrengthsActivity({ m, onClose }: { m: MenteeProfile; onClose: () => void }) {
  const [picked, setPicked] = useState<string[]>(m.strengths);
  const [reflection, setReflection] = useState('');
  const notify = useNotify();
  const opts = Array.from(new Set(['Careful listening', 'Spotting patterns', 'Clear writing', 'Deep focus', 'Following through', 'Solving problems', 'Creative ideas', 'Explaining things simply', ...m.strengths]));
  return (
    <Dialog title="Recognise your strengths" onClose={onClose} labelledActions={
      <div className="btn-row"><button className="btn btn-outline" type="button" onClick={onClose}>Not now</button><button className="btn btn-primary" type="button" onClick={() => { updateMentee({ strengths: picked }); notify('Strengths saved to your profile.'); onClose(); }}>Save to my profile</button></div>}>
      <p className="t-support">Think of a time something went well. Which of these helped? Choose any that fit. This is optional and private until you share it.</p>
      <label className="field"><span className="label">A short reflection (just for you)</span><textarea className="textarea" style={{ minHeight: 90 }} value={reflection} onChange={(e) => setReflection(e.target.value)} placeholder="e.g. I noticed a pattern in survey answers that others missed." /></label>
      <ChipToggle label="Strengths" options={opts} value={picked} onChange={setPicked} />
      <AddOwn label="Add your own" placeholder="Type a strength" onAdd={(v) => setPicked((p) => Array.from(new Set([...p, v])))} />
    </Dialog>
  );
}

const FIELDS = [
  { n: 'Service design', d: 'Shaping how a service works from start to finish.' },
  { n: 'Accessibility', d: 'Making products usable by more people.' },
  { n: 'Data', d: 'Turning numbers into clear decisions and stories.' },
  { n: 'Community', d: 'Bringing people together around shared goals.' },
  { n: 'Product design', d: 'Designing digital tools people use every day.' },
];
function FieldActivity({ m, onClose }: { m: MenteeProfile; onClose: () => void }) {
  const [picked, setPicked] = useState<string[]>([]);
  const notify = useNotify();
  const navigate = useNavigate();
  return (
    <Dialog title="Discover a new career field" onClose={onClose} labelledActions={
      <div className="btn-row"><button className="btn btn-outline" type="button" onClick={onClose}>Close</button><button className="btn btn-primary" type="button" disabled={!picked.length} onClick={() => { updateMentee({ interests: Array.from(new Set([...m.interests, ...picked])) }); notify(`Added ${picked.join(', ')} to your interests.`); onClose(); navigate('/mentee/explore'); }}>Add to interests and explore</button></div>}>
      <p className="t-support">Browse a few fields. Adding one as an interest changes your suggestions, and you can remove it any time.</p>
      <div className="stack">
        {FIELDS.map((f) => (
          <label key={f.n} className="check-row"><input type="checkbox" checked={picked.includes(f.n) || m.interests.includes(f.n)} disabled={m.interests.includes(f.n)} onChange={(e) => setPicked((p) => (e.target.checked ? [...p, f.n] : p.filter((x) => x !== f.n)))} /><span><strong className="t-label">{f.n}</strong>{m.interests.includes(f.n) && <span className="t-support muted"> · already in your interests</span>}<br /><span className="t-support muted">{f.d}</span></span></label>
        ))}
      </div>
    </Dialog>
  );
}

// ---------------- Profile (PR1) with editing ----------------
export function Profile() {
  const m = useDB((d) => d.mentee);
  const [draft, setDraft] = useState(m);
  const [dirty, setDirty] = useState(false);
  const notify = useNotify();
  const set = <K extends keyof MenteeProfile>(k: K, v: MenteeProfile[K]) => { setDraft((d) => ({ ...d, [k]: v })); setDirty(true); };
  const save = () => {
    if (!draft.name.trim()) { notify('Add a name before saving, or keep the current one.'); return; }
    updateMentee({ ...draft, name: draft.name.trim() });
    setDirty(false);
    notify('Profile saved. Changes are stored in this browser.');
  };
  const list = (k: 'interests' | 'strengths' | 'skills' | 'goals', label: string, ph: string) => (
    <Card title={label}>
      <div className="chip-row" style={{ gap: 8 }}>
        {draft[k].length === 0 && <p className="t-support muted">Nothing added yet.</p>}
        {draft[k].map((x) => (
          <span key={x} className="pill" style={{ gap: 6 }}>{x}<button type="button" aria-label={`Remove ${x}`} onClick={() => set(k, draft[k].filter((y) => y !== x))} style={{ border: 0, background: 'transparent', minHeight: 32, minWidth: 32, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="close" size={16} /></button></span>
        ))}
      </div>
      <AddOwn label={`Add to ${label.toLowerCase()}`} placeholder={ph} onAdd={(v) => set(k, Array.from(new Set([...draft[k], v])))} />
    </Card>
  );
  return (
    <>
      <PageHead title="Your profile" badge={false} lead="Edit what you have added. Only you can see this page. Sharing is decided separately, one mentor or application at a time." />
      <div className="row between card" style={{ flexDirection: 'row' }}>
        <div className="row"><Avatar text={(draft.name || 'A')[0]} size="l" /><div><p className="t-h3 forest">{draft.name || 'No name added'} (sample)</p><p className="t-support muted">{draft.location || 'Location not added'}</p></div></div>
        <Link className="btn btn-tertiary btn-sm" to="/mentee/onboarding">Revisit guided set-up</Link>
      </div>
      <div className="grid-2">
        <Card title="About you">
          <label className="field"><span className="label">Preferred name</span><input className="input" value={draft.name} onChange={(e) => set('name', e.target.value)} aria-required="true" /></label>
          <label className="field"><span className="label">Where are you based? (optional)</span><input className="input" value={draft.location} onChange={(e) => set('location', e.target.value)} placeholder="City or region" /></label>
          <label className="field"><span className="label">Aiming for (optional)</span><input className="input" value={draft.aimingFor} onChange={(e) => set('aimingFor', e.target.value)} /></label>
        </Card>
        {list('interests', 'Interests', 'Type an interest')}
        {list('strengths', 'Strengths', 'Type a strength')}
        {list('skills', 'Skills', 'Type a skill')}
        <div id="goals">{list('goals', 'Career goals', 'e.g. Move into a user research role')}</div>
        <Card title="Working preferences (private)">
          <p className="t-support muted">Used for session logistics only, never for recommendations. Shared with mentors only if you turn that on in Privacy and sharing.</p>
          <Toggle label="Written instructions" checked={draft.workingPrefs.written} onChange={(v) => set('workingPrefs', { ...draft.workingPrefs, written: v })} />
          <Toggle label="Quiet space" checked={draft.workingPrefs.quiet} onChange={(v) => set('workingPrefs', { ...draft.workingPrefs, quiet: v })} />
          <Toggle label="Flexible hours" checked={draft.workingPrefs.flexible} onChange={(v) => set('workingPrefs', { ...draft.workingPrefs, flexible: v })} />
          <Toggle label="Camera optional" checked={draft.workingPrefs.cameraOptional} onChange={(v) => set('workingPrefs', { ...draft.workingPrefs, cameraOptional: v })} />
        </Card>
      </div>
      <section id="private" className="card" aria-labelledby="private-h">
        <h2 id="private-h" className="card-title">Private to you</h2>
        <p className="t-support muted">Optional. Never used for recommendations and never shown to mentors or Industry Partners.</p>
        <label className="field" style={{ maxWidth: 420 }}><span className="label">Neurodivergence self-identification (optional)</span>
          <select className="select" value={draft.selfId ?? ''} onChange={(e) => set('selfId', (e.target.value || null) as MenteeProfile['selfId'])}>
            <option value="">Not added</option>
            {Object.entries(SELF_ID_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <label className="field"><span className="label">Personal experiences or notes</span><textarea className="textarea" value={draft.privateNotes} onChange={(e) => set('privateNotes', e.target.value)} /></label>
      </section>
      <div className="btn-row" style={{ position: 'sticky', bottom: 80, background: 'var(--surface-cream)', padding: '12px 0', zIndex: 5 }}>
        <button type="button" className="btn btn-primary" onClick={save} disabled={!dirty}>Save changes</button>
        <button type="button" className="btn btn-outline" onClick={() => { setDraft(m); setDirty(false); }} disabled={!dirty}>Discard changes</button>
        {dirty && <span className="t-support" role="status">You have unsaved changes.</span>}
      </div>
    </>
  );
}

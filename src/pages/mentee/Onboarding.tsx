// Phase 3 — Onboarding (Figma page 05a, frames O1–O9 desktop 133:255 … 133:778).
import { asset } from '../../components/asset';
import { useEffect, useId, useState, type ReactNode } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Icon } from '../../components/Icon';
import { AddOwn, ChipToggle, Toggle } from '../../components/ui';
import { updateMentee } from '../../data/api';
import { useDB } from '../../data/store';
import type { MenteeProfile, SelfIdentification, StepStatus } from '../../data/types';

const STEPS = [
  { key: 'intro', title: 'Personal introduction', desc: 'What you would like us to call you.' },
  { key: 'journey', title: 'Career journey', desc: 'Where you are and where you want to go.' },
  { key: 'strengths', title: 'Strengths', desc: 'What you are good at, in your words.' },
  { key: 'skills', title: 'Skills', desc: 'What you can do and want to learn.' },
  { key: 'working', title: 'Working preferences', desc: 'What helps you work well. Private by default.' },
] as const;
type StepKey = (typeof STEPS)[number]['key'];

function Frame({ side, children }: { side: { title: string; text: string }; children: ReactNode }) {
  useEffect(() => { document.querySelector<HTMLElement>('[data-page-heading]')?.focus({ preventScroll: true }); window.scrollTo(0, 0); }, [side.title]);
  return (
    <div className="onb">
      <aside className="onb-side on-dark">
        <p className="eyebrow">UPLIFT</p>
        <p className="t-h3" style={{ color: 'white', fontSize: '2rem', lineHeight: '2.5rem', fontWeight: 600 }}>{side.title}</p>
        <p>{side.text}</p>
        <p className="t-support" style={{ marginTop: 'auto', opacity: .9 }}>Demo: answers are saved only in this browser.</p>
      </aside>
      <main className="onb-main"><div className="onb-col">{children}</div></main>
    </div>
  );
}

export function OnboardingEntry() {
  const m = useDB((d) => d.mentee);
  const firstOpen = STEPS.find((s) => m.onboarding[s.key] === 'not-started') ?? STEPS[0];
  const label = (s: StepStatus, current: boolean) => (current ? 'In progress' : s === 'added' ? 'Added' : s === 'skipped' ? 'Skipped' : 'Next');
  return (
    <Frame side={{ title: 'Your profile, at your pace', text: 'Five short steps, all optional. Skip any of them and come back later.' }}>
      <h1 tabIndex={-1} data-page-heading>Let us set up your profile</h1>
      <p className="muted">Five short steps. Every step is optional, and you can skip any of them.</p>
      <div className="banner banner-success"><Icon name="eye" /><span>You never need to share a diagnosis to use UPLIFT. Everything here is private until you choose to share it.</span></div>
      <ol className="onb-steps">
        {STEPS.map((s) => {
          const st = m.onboarding[s.key];
          const current = s.key === firstOpen.key && st === 'not-started';
          return (
            <li key={s.key}>
              <Link to={`/mentee/onboarding/${s.key}`} className={`onb-step ${current ? 'current' : ''} ${st === 'added' ? 'done' : ''}`}>
                <span className="circle" aria-hidden="true"><Icon name={st === 'added' ? 'check' : current ? 'info' : 'arrow'} /></span>
                <span className="grow"><strong>{s.title}</strong><span className="t-support muted">{s.desc}</span></span>
                <span className={`tag ${current ? 'tag-mustard' : 'tag-neutral'}`}>{label(st, current)}</span>
              </Link>
            </li>
          );
        })}
      </ol>
      <Link to={`/mentee/onboarding/${firstOpen.key}`} className="btn btn-primary btn-block">Start my profile</Link>
      <FinishLater />
    </Frame>
  );
}

function FinishLater() {
  const navigate = useNavigate();
  return (
    <button type="button" className="btn btn-text" onClick={() => navigate('/mentee')}>Finish for now / Save and exit</button>
  );
}

function StepShell({ idx, title, lead, side, onContinue, onSkip, children }: {
  idx: number; title: string; lead: string; side: { title: string; text: string }; onContinue: () => void; onSkip: () => void; children: ReactNode;
}) {
  const navigate = useNavigate();
  const step = STEPS[idx];
  return (
    <Frame side={side}>
      <div className="row">
        <button type="button" className="onb-back" aria-label="Back" onClick={() => navigate(idx === 0 ? '/mentee/onboarding' : `/mentee/onboarding/${STEPS[idx - 1].key}`)}><Icon name="chevronLeft" /></button>
        <span className="t-label muted">Step {idx + 1} of 5 · optional</span>
      </div>
      <div className="onb-progress" role="progressbar" aria-label="Onboarding progress" aria-valuenow={idx + 1} aria-valuemin={1} aria-valuemax={5}><span style={{ width: `${((idx + 1) / 5) * 100}%` }} /></div>
      <p className="t-label muted">{step.title} · {idx + 1} of 5</p>
      <h1 tabIndex={-1} data-page-heading>{title}</h1>
      <p className="muted">{lead}</p>
      <form className="stack-lg" onSubmit={(e) => { e.preventDefault(); onContinue(); }}>
        {children}
        <div className="stack">
          <button type="submit" className="btn btn-primary btn-block">Continue</button>
          <button type="button" className="btn btn-secondary btn-block" onClick={onSkip}>Skip this step</button>
          <FinishLater />
        </div>
      </form>
    </Frame>
  );
}

const ACHIEVE = ['Find a role', 'Discover my strengths', 'Develop my skills', 'Explore possibilities'];
const INDUSTRIES = ['Technology', 'Finance', 'Health', 'Education', 'Creative', 'Sustainability', 'Media'];
const INTERESTS = ['User research', 'Storytelling', 'Sustainability', 'Product design', 'Service design', 'Accessibility', 'Community', 'Data'];
const STRENGTHS = ['Spotting patterns', 'Careful checking', 'Deep focus', 'Creative ideas', 'Clear writing', 'Following through', 'Solving problems', 'Learning quickly', 'Careful listening'];
const SKILLS = ['Figma basics', 'Survey writing', 'Plain language writing', 'Usability testing', 'Spreadsheet analysis', 'Prototyping', 'Note taking', 'Data visualisation'];
const SELF_ID: { v: Exclude<SelfIdentification, null>; l: string }[] = [
  { v: 'adhd', l: 'ADHD' }, { v: 'autism', l: 'Autism' }, { v: 'both', l: 'Both' }, { v: 'unsure', l: 'Unsure' }, { v: 'prefer-not', l: 'Prefer not to say' },
];

export function OnboardingStep() {
  const { step } = useParams();
  const navigate = useNavigate();
  const m = useDB((d) => d.mentee);
  const [draft, setDraft] = useState<MenteeProfile>(m);
  const nameId = useId();
  const locId = useId();
  const goalId = useId();
  const notesId = useId();

  if (step === 'review') return <Review />;
  if (step === 'welcome') return <Welcome />;
  const idx = STEPS.findIndex((s) => s.key === step);
  if (idx < 0) return <Navigate to="/mentee/onboarding" replace />;
  const key = STEPS[idx].key as StepKey;
  const nextPath = idx === 4 ? '/mentee/onboarding/review' : `/mentee/onboarding/${STEPS[idx + 1].key}`;
  const save = (status: StepStatus, patch: Partial<MenteeProfile> = {}) => {
    updateMentee({ ...patch, onboarding: { ...m.onboarding, [key]: status } });
    navigate(nextPath);
  };
  const set = <K extends keyof MenteeProfile>(k: K, v: MenteeProfile[K]) => setDraft((d) => ({ ...d, [k]: v }));

  if (key === 'intro') return (
    <StepShell idx={0} title="What should we call you?" lead="Optional. A first name or nickname is plenty." side={{ title: 'Start with a name', text: 'Only what you want to share. Nothing here is shared with anyone.' }}
      onContinue={() => save('added', { name: draft.name.trim() || m.name, location: draft.location })} onSkip={() => save('skipped')}>
      <div className="field"><label htmlFor={nameId}>Preferred name</label><input id={nameId} className="input" placeholder="e.g. Sam" value={draft.name} onChange={(e) => set('name', e.target.value)} autoComplete="given-name" /></div>
      <div className="field"><label htmlFor={locId}>Where are you based? (optional)</label><input id={locId} className="input" placeholder="City or region" value={draft.location} onChange={(e) => set('location', e.target.value)} /></div>
      <div className="banner banner-success"><Icon name="eye" /><span>Only you can see this. We never require a diagnosis or ID.</span></div>
    </StepShell>
  );

  if (key === 'journey') return (
    <StepShell idx={1} title="Where are you on your path?" lead="Pick what fits. You can change it any time." side={{ title: 'Your direction, your words', text: 'We use your goals to suggest mentors and roles, and always say why.' }}
      onContinue={() => save('added', { stage: draft.stage, achieve: draft.achieve, industries: draft.industries, interests: draft.interests, goals: draft.goals })} onSkip={() => save('skipped')}>
      <fieldset className="stack" style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className="visually-hidden">Career stage</legend>
        {([['starting', 'Starting out', 'Looking for a first role or experience.'], ['changing', 'Changing direction', 'Moving into something new.'], ['returning', 'Returning to work', 'Coming back after a break.'], ['growing', 'Growing where I am', 'Building skills for the next step.']] as const).map(([v, t, d]) => (
          <label key={v} className="radio-card"><input type="radio" name="stage" checked={draft.stage === v} onChange={() => set('stage', v)} /><span><strong className="t-label">{t}</strong><br /><span className="t-support muted">{d}</span></span></label>
        ))}
      </fieldset>
      <div className="field"><span className="label">What would you like to achieve?</span><ChipToggle label="What would you like to achieve?" options={ACHIEVE} value={draft.achieve} onChange={(v) => set('achieve', v)} /></div>
      <div className="field"><span className="label">Industries that interest you</span><ChipToggle label="Industries that interest you" options={INDUSTRIES} value={draft.industries} onChange={(v) => set('industries', v)} /></div>
      <div className="field"><span className="label">Topics you are interested in</span><ChipToggle label="Topics you are interested in" options={Array.from(new Set([...INTERESTS, ...draft.interests]))} value={draft.interests} onChange={(v) => set('interests', v)} /></div>
      <div className="field"><label htmlFor={goalId}>A career goal, if you have one (optional)</label><input id={goalId} className="input" placeholder="e.g. Move into a user research role" value={draft.goals[0] ?? ''} onChange={(e) => set('goals', e.target.value.trim() ? [e.target.value] : [])} /></div>
    </StepShell>
  );

  if (key === 'strengths') return (
    <StepShell idx={2} title="What are you good at?" lead="Choose the ones that sound like you, or add your own. Nobody else labels you." side={{ title: 'Strengths in your words', text: 'Nobody labels you. You choose what describes you.' }}
      onContinue={() => save('added', { strengths: draft.strengths })} onSkip={() => save('skipped')}>
      <div className="field"><span className="label">Strengths</span><ChipToggle label="Strengths" options={Array.from(new Set([...STRENGTHS, ...draft.strengths]))} value={draft.strengths} onChange={(v) => set('strengths', v)} /></div>
      <AddOwn label="Add your own" placeholder="Type a strength" onAdd={(v) => set('strengths', Array.from(new Set([...draft.strengths, v])))} />
    </StepShell>
  );

  if (key === 'skills') return (
    <StepShell idx={3} title="What can you do, and what would you like to learn?" lead="Pick skills you already use. You can add more any time." side={{ title: 'Skills you have and want', text: 'Skills help us suggest learning and roles, and we always explain why.' }}
      onContinue={() => save('added', { skills: draft.skills })} onSkip={() => save('skipped')}>
      <div className="field"><span className="label">Skills</span><ChipToggle label="Skills" options={Array.from(new Set([...SKILLS, ...draft.skills]))} value={draft.skills} onChange={(v) => set('skills', v)} /></div>
      <AddOwn label="Add your own" placeholder="Type a skill" onAdd={(v) => set('skills', Array.from(new Set([...draft.skills, v])))} />
    </StepShell>
  );

  // working preferences + optional private self-identification
  const wp = draft.workingPrefs;
  return (
    <StepShell idx={4} title="What helps you work well?" lead="These shape session logistics. They are not about any condition, they are never used for recommendations, and they stay private unless you share them." side={{ title: 'What helps you work well', text: 'Private by default. Shared only if you choose, one mentor at a time.' }}
      onContinue={() => save('added', { workingPrefs: draft.workingPrefs, availability: draft.availability, selfId: draft.selfId, privateNotes: draft.privateNotes })} onSkip={() => save('skipped')}>
      <div className="stack">
        <Toggle label="Written instructions" desc="Clear steps I can come back to." checked={wp.written} onChange={(v) => set('workingPrefs', { ...wp, written: v })} />
        <Toggle label="Quiet space" desc="Fewer interruptions while I work." checked={wp.quiet} onChange={(v) => set('workingPrefs', { ...wp, quiet: v })} />
        <Toggle label="Flexible hours" desc="Choose when I do the work." checked={wp.flexible} onChange={(v) => set('workingPrefs', { ...wp, flexible: v })} />
        <Toggle label="Camera optional" desc="Text or voice is fine for sessions." checked={wp.cameraOptional} onChange={(v) => set('workingPrefs', { ...wp, cameraOptional: v })} />
      </div>
      <div className="field"><span className="label">When are you usually free for sessions?</span><ChipToggle label="When are you usually free for sessions?" options={['Weekday mornings', 'Weekday evenings', 'Weekends']} value={draft.availability} onChange={(v) => set('availability', v)} /></div>
      <details className="card" style={{ gap: 12 }}>
        <summary className="t-label" style={{ cursor: 'pointer', minHeight: 44, display: 'flex', alignItems: 'center' }}>Optional and private: how you identify, and personal experiences</summary>
        <p className="t-support muted">Entirely optional. Only you can see this. It is never used for recommendations and is never shown to mentors or Industry Partners.</p>
        <fieldset className="stack" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="t-label" style={{ marginBottom: 8 }}>Do you identify as neurodivergent?</legend>
          {SELF_ID.map((o) => (
            <label key={o.v} className="radio-card"><input type="radio" name="selfid" checked={draft.selfId === o.v} onChange={() => set('selfId', o.v)} /><span>{o.l}</span></label>
          ))}
          {draft.selfId && <button type="button" className="btn btn-text" style={{ alignSelf: 'flex-start' }} onClick={() => set('selfId', null)}>Clear my answer</button>}
        </fieldset>
        <div className="field"><label htmlFor={notesId}>Personal experiences or notes (private)</label><textarea id={notesId} className="textarea" value={draft.privateNotes} onChange={(e) => set('privateNotes', e.target.value)} placeholder="Anything you want to remember for yourself" /></div>
      </details>
    </StepShell>
  );
}

function Review() {
  const m = useDB((d) => d.mentee);
  const navigate = useNavigate();
  const label = (s: StepStatus) => (s === 'added' ? 'Added' : s === 'skipped' ? 'Skipped for now' : 'Not started');
  return (
    <Frame side={{ title: 'Nothing is shared yet', text: 'You decide who sees what later, mentor by mentor.' }}>
      <h1 tabIndex={-1} data-page-heading>Review what you added</h1>
      <p className="muted">Nothing is shared with anyone yet. You decide later, one mentor and one application at a time.</p>
      <ul className="onb-steps">
        {STEPS.map((s) => (
          <li key={s.key}><Link to={`/mentee/onboarding/${s.key}`} className="onb-step" style={{ padding: '12px 16px' }}><span className="grow t-label">{s.title}</span><span className="t-support muted">{label(m.onboarding[s.key])}</span></Link></li>
        ))}
      </ul>
      <div className="banner banner-success"><Icon name="eye" /><span>Private by default. Mentors, employers and other people see nothing unless you turn sharing on.</span></div>
      <button type="button" className="btn btn-primary btn-block" onClick={() => { updateMentee({ onboarding: { ...m.onboarding, completed: true } }); navigate('/mentee/onboarding/welcome'); }}>Save and continue</button>
      <Link className="btn btn-secondary btn-block" to="/mentee/onboarding/intro">Go back and edit</Link>
      <FinishLater />
    </Frame>
  );
}

function Welcome() {
  const m = useDB((d) => d.mentee);
  return (
    <Frame side={{ title: 'You are all set', text: 'Your portal is ready. Explore at your own pace.' }}>
      <div style={{ borderRadius: 16, background: 'var(--surface-sage-soft)', padding: 12 }}><img src={asset('/figma/illus-desk.png')} alt="" style={{ maxHeight: 240, margin: '0 auto', mixBlendMode: 'multiply' }} /></div>
      <h1 tabIndex={-1} data-page-heading>Welcome to your portal{m.name ? `, ${m.name}` : ''}</h1>
      <p className="muted">You can change anything you added from your profile. Suggestions will explain why you see them.</p>
      <Link className="btn btn-primary btn-block" to="/mentee">Go to my home</Link>
    </Frame>
  );
}

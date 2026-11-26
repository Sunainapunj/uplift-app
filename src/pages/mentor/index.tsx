// Mentor Workspace — Figma section "05 — Mentor Dashboard": Home 585:40073, Mentees 585:41365,
// Request details 585:41576 (+ decline overlay 585:42996), Mentee overview 585:41813, Schedule 585:42059,
// Learning plan 585:42295, Feedback 585:42543, Teaching & Development 585:42766.
// Mentors only ever read MentorMentee.shared — fields the mentee chose to share.
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Icon } from '../../components/Icon';
import { Avatar, Banner, Card, ChipToggle, Dialog, Empty, PageHead, Timeline, Toggle, fmtDate, fmtDayTime, relDays, useNotify } from '../../components/ui';
import {
  menteeIdFor, mmIdFor,
  addPlanStep, assignTask, mentorAccept, mentorCompleteSession, mentorConfirmTime, mentorDecline, mentorProposeSession, mentorReschedule,
  sendFeedback, setProgrammeStatus, togglePlanStep, updateMentorSettings,
} from '../../data/api';
import { useDB } from '../../data/store';

const isoIn = (days: number, h: number) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(h, 0, 0, 0); return d.toISOString(); };

function Status({ text }: { text: string }) {
  return <span className="tag tag-outline">{text}</span>;
}

export function Home() {
  const d = useDB((x) => x);
  const requested = d.mentorMentees.filter((m) => m.status === 'requested');
  const active = d.mentorMentees.filter((m) => m.status === 'active');
  const mine = d.sessions.filter((s) => s.mentorId === 'neha' && (s.status === 'upcoming' || s.status === 'proposed'));
  const submitted = d.tasks.filter((t) => t.status === 'submitted');
  return (
    <>
      <PageHead title="Mentor home" lead="Sample data. You only see what each mentee has chosen to share with you." />
      <Banner icon="eye" tone="success">Mentors only see information the mentee has authorised.</Banner>
      <section className="card card-strong row" style={{ flexDirection: 'row', padding: '20px 24px', gap: 24 }} aria-label="Summary">
        {[[requested.length, 'Pending request'], [active.length, 'Active mentees'], [mine.length, 'Sessions coming up']].map(([n, l]) => (
          <div key={l as string} className="stack" style={{ flex: 1, gap: 4, minWidth: 140 }}><strong className="t-h3" style={{ fontSize: '2rem', color: 'var(--text-charcoal)' }}>{n}</strong><span className="t-support muted">{l}</span></div>
        ))}
      </section>
      <div className="grid-2">
        <div className="stack-lg">
          <Card title="Pending mentorship requests" className="card-strong">
            {requested.length === 0 && <p className="t-support muted">No requests waiting.</p>}
            {requested.map((m) => (
              <div key={m.id} className="list-row"><div className="grow"><span className="row-title">{m.displayName} (sample)</span><span className="t-support muted">{m.request?.goal} · received {relDays(m.request?.received ?? '')}</span><Status text="Needs your reply" /></div><Link className="btn btn-primary" to={`/mentor/requests/${m.id}`}>Review request</Link></div>
            ))}
          </Card>
          <Card title="Upcoming sessions" className="card-strong">
            {mine.length === 0 && <p className="t-support muted">No sessions booked.</p>}
            {mine.map((s) => { const mm = d.mentorMentees.find((x) => x.id === mmIdFor(s.menteeId)); return (
              <div key={s.id} className="list-row"><div className="grow"><span className="row-title">{mm?.displayName ?? 'Mentee'} (sample) · {s.status === 'proposed' ? 'times offered' : fmtDayTime(s.start)}</span><span className="t-support muted">Online · {s.title.toLowerCase()}</span></div><Link className="btn btn-outline btn-sm" to={`/mentor/sessions/${s.id}`}>Manage</Link></div>
            ); })}
          </Card>
          <Card title="Activities requiring attention" className="card-strong">
            {submitted.map((t) => { const mm = d.mentorMentees.find((x) => x.id === t.menteeId); return (
              <div key={t.id} className="list-row"><div className="grow"><span className="row-title">{mm?.displayName} (sample): task submitted</span><span className="t-support muted">Feedback due before the next session</span><Status text="Feedback due" /></div><Link className="btn btn-secondary btn-sm" to={`/mentor/mentees/${t.menteeId}/feedback`}>Give feedback</Link></div>
            ); })}
            <div className="list-row"><div className="grow"><span className="row-title">Jordan (sample): learning plan updated</span><span className="t-support muted">Optional: read the changes</span><Status text="Optional" /></div></div>
          </Card>
        </div>
        <div className="stack-lg">
          <Card title="Recent mentoring activity" className="card-strong">
            <Timeline items={[
              { title: 'Session with Sam completed (sample)', text: '26 Nov · notes shared with Sam', state: 'done' },
              { title: 'Feedback sent to Jordan (sample)', text: '24 Nov · visible to Jordan only', state: 'done' },
              ...requested.map((m) => ({ title: `Request from ${m.displayName} received (sample)`, text: `${fmtDate(m.request?.received ?? '')} · waiting for your reply`, state: 'current' as const })),
            ]} />
          </Card>
          <Card title="Shared learning goals" sub="Goals mentees chose to share with you." className="card-strong">
            {active.map((m) => <div key={m.id} className="list-row"><div className="grow"><span className="row-title">{m.displayName} (sample): {m.learningGoal?.toLowerCase()}</span><span className="t-support muted">Chosen by {m.displayName} · shared with you</span></div></div>)}
          </Card>
          <Card title="Teaching programmes" className="card-strong">
            <div className="list-row"><div className="grow"><span className="row-title">{d.programmes[0].title} (sample)</span><span className="t-support muted">{d.programmes[0].meta}</span></div><Link className="btn btn-secondary btn-sm" to="/mentor/teaching">Open Teaching & Development</Link></div>
          </Card>
        </div>
      </div>
    </>
  );
}

export function Mentees() {
  const d = useDB((x) => x);
  const requested = d.mentorMentees.filter((m) => m.status === 'requested');
  const active = d.mentorMentees.filter((m) => m.status === 'active');
  const past = d.mentorMentees.filter((m) => m.status === 'declined' || m.status === 'ended');
  return (
    <>
      <PageHead title="Mentees" lead="Requests waiting and mentees you are working with. Sample data." />
      <Banner icon="eye" tone="success">You only see what each mentee has chosen to share.</Banner>
      <div className="grid-2">
        <Card title={`Requests waiting (${requested.length})`} className="card-strong">
          {requested.length === 0 && <p className="t-support muted">No requests waiting.</p>}
          {requested.map((m) => <div key={m.id} className="list-row"><div className="grow"><span className="row-title">{m.displayName} (sample)</span><span className="t-support muted">Wants a {m.request?.goal.toLowerCase()}</span><Status text="New request" /></div><Link className="btn btn-primary" to={`/mentor/requests/${m.id}`}>Review request<span className="visually-hidden"> from {m.displayName}</span></Link></div>)}
        </Card>
        <Card title={`Active mentees (${active.length})`} className="card-strong">
          {active.length === 0 && <p className="t-support muted">No active mentees yet.</p>}
          {active.map((m) => <div key={m.id} className="list-row"><div className="grow"><span className="row-title">{m.displayName} (sample)</span><span className="t-support muted">{m.shared[0]?.value}</span><Status text="Active" /></div><Link className="btn btn-outline btn-sm" to={`/mentor/mentees/${m.id}`}>Open<span className="visually-hidden"> {m.displayName}</span></Link></div>)}
        </Card>
      </div>
      {past.length > 0 && <Card title="Past requests"><ul className="bullets">{past.map((m) => <li key={m.id}>{m.displayName} (sample) · {m.status}</li>)}</ul></Card>}
    </>
  );
}

export function RequestDetails() {
  const { id } = useParams();
  const d = useDB((x) => x);
  const navigate = useNavigate();
  const notify = useNotify();
  const [confirm, setConfirm] = useState(false);
  const m = d.mentorMentees.find((x) => x.id === id);
  if (!m || !m.request) return <Empty title="Request not found" action={<Link className="btn btn-primary" to="/mentor/mentees">Back to Mentees</Link>} />;
  const done = m.status !== 'requested';
  return (
    <>
      <PageHead title={`Request from ${m.displayName} (sample)`} back={{ to: '/mentor/mentees', label: 'Back to Mentees' }} lead={`Review what ${m.displayName} has shared before you decide. Nothing changes until you choose.`} />
      <Banner icon="eye" tone="success">You only see what {m.displayName} chose to share for this mentorship.</Banner>
      <div className="grid-2">
        <Card title={`${m.displayName}’s request`} className="card-strong">
          <dl className="stack-kv"><dt>Message (sample)</dt><dd>“{m.request.message}”</dd><dt>Goal</dt><dd>{m.request.goal}</dd><dt>Format</dt><dd>{m.request.format}</dd></dl>
        </Card>
        <Card title={`Information ${m.displayName} shared with you`} className="card-strong">
          {m.shared.map((s) => <div key={s.label} className="list-row"><div className="grow"><span className="row-title" style={{ fontSize: '.9375rem' }}>{s.label}</span><span className="t-support muted">{s.value}</span><Status text="Shared" /></div></div>)}
          <div className="list-row"><div className="grow"><span className="row-title" style={{ fontSize: '.9375rem' }}>Profile details and CV</span><Status text="Not shared" /></div></div>
          <p className="t-caption muted">Diagnosis, self-identification and private notes are never shared with mentors.</p>
        </Card>
      </div>
      {done ? (
        <Banner tone={m.status === 'active' ? 'success' : 'info'}>{m.status === 'active' ? `You accepted. ${m.displayName} has been told (simulated).` : `You declined. ${m.displayName} has been told you cannot take this on right now (simulated).`}</Banner>
      ) : (
        <div className="btn-row">
          <button type="button" className="btn btn-primary" onClick={() => { mentorAccept(m.id); notify(`You accepted ${m.displayName}'s request. In this demo, the mentee portal shows a simulated notification.`); navigate(`/mentor/mentees/${m.id}`); }}>Accept request</button>
          <button type="button" className="btn btn-outline" onClick={() => setConfirm(true)}>Decline request</button>
        </div>
      )}
      {confirm && (
        <Dialog title="Decline this request?" onClose={() => setConfirm(false)} labelledActions={
          <div className="btn-row"><button className="btn btn-primary" type="button" onClick={() => setConfirm(false)}>Keep reviewing</button><button className="btn btn-outline" type="button" onClick={() => { mentorDecline(m.id); setConfirm(false); notify(`Request from ${m.displayName} declined (simulated).`); }}>Decline request</button></div>}>
          <p>{m.displayName} will be told you cannot take this on right now. Nothing else is shared.</p>
        </Dialog>
      )}
    </>
  );
}

export function MenteeOverview() {
  const { id } = useParams();
  const d = useDB((x) => x);
  const m = d.mentorMentees.find((x) => x.id === id);
  if (!m) return <Empty title="Mentee not found" action={<Link className="btn btn-primary" to="/mentor/mentees">Back to Mentees</Link>} />;
  if (m.status !== 'active') return <Empty title={`${m.displayName}'s mentorship is not active`} action={<Link className="btn btn-primary" to={`/mentor/requests/${m.id}`}>View request</Link>}>Accept the request first to plan sessions together.</Empty>;
  const sessions = d.sessions.filter((s) => s.mentorId === 'neha' && s.menteeId === menteeIdFor(m.id));
  const task = d.tasks.find((t) => t.menteeId === m.id && t.status === 'submitted');
  return (
    <>
      <PageHead title={`${m.displayName} (sample)`} back={{ to: '/mentor/mentees', label: 'Back to Mentees' }} lead={`Mentorship started. You can see what ${m.displayName} shared and plan next steps together.`} />
      <Banner icon="eye" tone="success">Shared by {m.displayName}: {m.shared.map((s) => s.label.toLowerCase()).join(', ')}. {m.displayName} can change this at any time.</Banner>
      <div className="grid-2">
        <Card title="Shared with you" className="card-strong">
          <dl className="stack-kv">{m.shared.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}{m.learningGoal && <div><dt>Shared learning goal</dt><dd>{m.learningGoal}</dd></div>}</dl>
        </Card>
        <Card title="Next steps" className="card-strong">
          <div className="list-row"><div className="grow"><span className="row-title" style={{ fontSize: '.9375rem' }}>Schedule a session</span><span className="t-support muted">Offer times {m.displayName} can choose from</span></div><Link className="btn btn-primary btn-sm" to={`/mentor/mentees/${m.id}/schedule`}>Schedule session</Link></div>
          <div className="list-row"><div className="grow"><span className="row-title" style={{ fontSize: '.9375rem' }}>Create a learning plan and assign a task</span><span className="t-support muted">Plan together with {m.displayName}</span></div><Link className="btn btn-secondary btn-sm" to={`/mentor/mentees/${m.id}/plan`}>Open learning plan</Link></div>
          {task && <div className="list-row"><div className="grow"><span className="row-title" style={{ fontSize: '.9375rem' }}>Task submitted (sample)</span><span className="t-support muted">{m.displayName} sent an outline for your feedback</span></div><Link className="btn btn-secondary btn-sm" to={`/mentor/mentees/${m.id}/feedback`}>Give feedback</Link></div>}
        </Card>
      </div>
      <Card title="Mentorship activity">
        {sessions.length === 0 && <p className="t-support muted">No sessions yet.</p>}
        {sessions.map((s) => <div key={s.id} className="list-row"><div className="grow"><span className="row-title">{s.title}</span><span className="t-support muted">{s.status === 'proposed' ? `Times offered: ${s.proposedTimes?.map(fmtDayTime).join(' · ')}` : `${fmtDayTime(s.start)} · ${s.status}`}</span></div><Link className="btn btn-outline btn-sm" to={`/mentor/sessions/${s.id}`}>Manage</Link></div>)}
      </Card>
    </>
  );
}

export function Schedule() {
  const { id } = useParams();
  const d = useDB((x) => x);
  const navigate = useNavigate();
  const notify = useNotify();
  const m = d.mentorMentees.find((x) => x.id === id);
  const options = [isoIn(8, 10), isoIn(11, 14), isoIn(13, 11), isoIn(15, 17)];
  const [title, setTitle] = useState('First session: goals and portfolio overview');
  const [minutes, setMinutes] = useState(45);
  const [format, setFormat] = useState(['Online']);
  const [times, setTimes] = useState<string[]>([options[0], options[1]]);
  const [err, setErr] = useState('');
  if (!m) return <Empty title="Mentee not found" />;
  return (
    <>
      <PageHead title="Schedule a session" back={{ to: `/mentor/mentees/${m.id}`, label: `Back to ${m.displayName} (sample)` }} lead={`Offer times for ${m.displayName} to choose from. ${m.displayName} confirms the time.`} />
      <Banner>Sample screen. No invitation is sent; the offer is saved in this demo only.</Banner>
      <form className="grid-2" onSubmit={(e) => {
        e.preventDefault();
        if (!title.trim()) { setErr('Add a session title.'); return; }
        if (!times.length) { setErr('Offer at least one time.'); return; }
        const sid = mentorProposeSession(m.id, { title: title.trim(), minutes, format: format.join(' or '), times });
        notify(`Times offered to ${m.displayName} (simulated). You can confirm a time on the session page.`);
        navigate(`/mentor/sessions/${sid}`);
      }} noValidate>
        <Card title="Session details" className="card-strong">
          {err && <p role="alert" className="field-error">{err}</p>}
          <label className="field"><span className="label">Title</span><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} aria-invalid={!title.trim() && !!err} /></label>
          <label className="field"><span className="label">Length</span><select className="select" value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>{[30, 45, 60].map((n) => <option key={n} value={n}>{n} minutes</option>)}</select></label>
          <div className="field"><span className="label">Format</span><ChipToggle label="Format" options={['Online', 'In person']} value={format} onChange={(v) => setFormat(v.length ? v : format)} /></div>
          <div className="field"><span className="label">Times to offer</span><ChipToggle label="Times to offer" options={options.map(fmtDayTime)} value={times.map(fmtDayTime)} onChange={(v) => setTimes(options.filter((o) => v.includes(fmtDayTime(o))))} /></div>
          <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>Send offer</button>
        </Card>
        <Card title={`Adjustments ${m.displayName} asked for`} sub={`Shared by ${m.displayName} for this mentorship.`} className="card-strong">
          {(m.shared.find((s) => s.label.startsWith('Ways of working'))?.value.split(';') ?? ['Nothing shared']).map((x) => <div key={x} className="list-row"><span className="row-title" style={{ fontSize: '.9375rem' }}>{x.trim().replace(/^\w/, (c) => c.toUpperCase())}</span></div>)}
        </Card>
      </form>
    </>
  );
}

export function SessionManage() {
  const { id } = useParams();
  const d = useDB((x) => x);
  const notify = useNotify();
  const s = d.sessions.find((x) => x.id === id);
  const [notes, setNotes] = useState('');
  const [resched, setResched] = useState(false);
  const [complete, setComplete] = useState(false);
  if (!s) return <Empty title="Session not found" action={<Link className="btn btn-primary" to="/mentor">Back to home</Link>} />;
  const mm = d.mentorMentees.find((x) => x.id === mmIdFor(s.menteeId));
  const back = mm ? `/mentor/mentees/${mm.id}` : '/mentor';
  const alt = [isoIn(9, 10), isoIn(12, 15), isoIn(14, 11)];
  return (
    <>
      <PageHead title={s.title} back={{ to: back, label: 'Back' }} lead={`With ${mm?.displayName ?? 'your mentee'} (sample) · ${s.minutes} minutes · ${s.format}`} />
      <Card title="Status">
        <p className="t-label">{s.status === 'proposed' ? `Waiting for ${mm?.displayName} to choose a time` : s.status === 'upcoming' ? `Confirmed for ${fmtDayTime(s.start)}` : s.status === 'completed' ? 'Completed' : 'Cancelled'}</p>
        {s.status === 'proposed' && (
          <>
            <p className="t-support muted">Demo control: in the live service the mentee picks a time. Simulate their choice:</p>
            <div className="chip-row">{s.proposedTimes?.map((t) => <button key={t} type="button" className="chip" onClick={() => { mentorConfirmTime(s.id, t); notify(`Simulated: time confirmed for ${fmtDayTime(t)}.`); }}>{fmtDayTime(t)}</button>)}</div>
          </>
        )}
        {s.status === 'upcoming' && (
          <div className="btn-row">
            <button type="button" className="btn btn-outline" onClick={() => setResched(true)}>Reschedule</button>
            <button type="button" className="btn btn-primary" onClick={() => setComplete(true)}>Mark as completed</button>
          </div>
        )}
        {s.status === 'completed' && s.mentorNotes && <p className="t-support">Notes shared with the mentee: {s.mentorNotes}</p>}
      </Card>
      {resched && <Dialog title="Choose a new time" onClose={() => setResched(false)} labelledActions={<button className="btn btn-outline" type="button" onClick={() => setResched(false)}>Cancel</button>}>
        <p className="t-support">The mentee will be told about the change (simulated).</p>
        <div className="chip-row">{alt.map((t) => <button key={t} type="button" className="chip" onClick={() => { mentorReschedule(s.id, t); setResched(false); notify(`Rescheduled to ${fmtDayTime(t)} (simulated).`); }}>{fmtDayTime(t)}</button>)}</div>
      </Dialog>}
      {complete && <Dialog title="Mark this session as completed?" onClose={() => setComplete(false)} labelledActions={<div className="btn-row"><button className="btn btn-outline" type="button" onClick={() => setComplete(false)}>Cancel</button><button className="btn btn-primary" type="button" onClick={() => { mentorCompleteSession(s.id, notes.trim()); setComplete(false); notify('Session marked as completed.'); }}>Mark completed</button></div>}>
        <label className="field"><span className="label">Notes to share with the mentee (optional)</span><textarea className="textarea" value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
      </Dialog>}
    </>
  );
}

export function LearningPlan() {
  const { id } = useParams();
  const d = useDB((x) => x);
  const notify = useNotify();
  const m = d.mentorMentees.find((x) => x.id === id);
  const [step, setStep] = useState('');
  const [task, setTask] = useState({ title: 'Outline one case study', instructions: 'Write five short bullet points: problem, your role, process, outcome and what you learned.', due: isoIn(15, 17).slice(0, 10) });
  const [err, setErr] = useState('');
  if (!m) return <Empty title="Mentee not found" />;
  const tasks = d.tasks.filter((t) => t.menteeId === m.id);
  return (
    <>
      <PageHead title="Learning plan and task" back={{ to: `/mentor/mentees/${m.id}`, label: `Back to ${m.displayName} (sample)` }} lead={`Plan together with ${m.displayName}. ${m.displayName} can change their own goals at any time.`} />
      <Banner>Sample plan. {m.displayName} chose the goal below.</Banner>
      <div className="grid-2">
        <Card title={`Plan: ${m.learningGoal?.toLowerCase() ?? 'shared goal'}`} sub={`Goal chosen by ${m.displayName} (sample).`} className="card-strong">
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }} className="stack">
            {d.plan.map((p) => <li key={p.id}><label className="check-row"><input type="checkbox" checked={p.done} onChange={() => { togglePlanStep(p.id); notify(p.done ? `“${p.title}” marked as not done.` : `“${p.title}” marked as done.`); }} /><span><strong className="t-label">{p.title}</strong><br /><span className="t-support muted">{p.owner} · by {fmtDate(p.due)}</span></span></label></li>)}
          </ul>
          <form className="row" style={{ flexWrap: 'nowrap' }} onSubmit={(e) => { e.preventDefault(); if (!step.trim()) return; addPlanStep(step.trim(), 'Together', isoIn(30, 12)); setStep(''); notify('Step added to the plan.'); }}>
            <label htmlFor="new-step" className="visually-hidden">New plan step</label>
            <input id="new-step" className="input" placeholder="Add a step" value={step} onChange={(e) => setStep(e.target.value)} />
            <button type="submit" className="btn btn-outline btn-sm" disabled={!step.trim()}>Add</button>
          </form>
        </Card>
        <form className="card card-strong" onSubmit={(e) => {
          e.preventDefault();
          if (!task.title.trim() || !task.due) { setErr('Add a title and a due date.'); return; }
          assignTask(m.id, task.title.trim(), task.instructions.trim(), new Date(task.due).toISOString());
          setErr('');
          notify(`Task assigned to ${m.displayName}. Visible to ${m.displayName} and you only (demo).`);
        }} noValidate>
          <h2 className="card-title">Assign a task</h2>
          {err && <p role="alert" className="field-error">{err}</p>}
          <label className="field"><span className="label">Title</span><input className="input" value={task.title} onChange={(e) => setTask({ ...task, title: e.target.value })} /></label>
          <label className="field"><span className="label">Instructions</span><textarea className="textarea" value={task.instructions} onChange={(e) => setTask({ ...task, instructions: e.target.value })} /></label>
          <label className="field"><span className="label">Due</span><input className="input" type="date" value={task.due} onChange={(e) => setTask({ ...task, due: e.target.value })} /></label>
          <p className="t-support"><strong>Visible to:</strong> {m.displayName} and you only</p>
          <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>Assign task</button>
          {tasks.length > 0 && <><h3 className="t-label">Tasks for {m.displayName}</h3><ul className="bullets">{tasks.map((t) => <li key={t.id}>{t.title} · {t.status} · due {fmtDate(t.due)}</li>)}</ul></>}
        </form>
      </div>
    </>
  );
}

export function Feedback() {
  const { id } = useParams();
  const d = useDB((x) => x);
  const notify = useNotify();
  const m = d.mentorMentees.find((x) => x.id === id);
  const t = d.tasks.find((x) => x.menteeId === id && (x.status === 'submitted' || x.status === 'reviewed'));
  const [good, setGood] = useState(t?.feedback?.good ?? 'Clear structure and a strong research question.');
  const [next, setNext] = useState(t?.feedback?.next ?? 'Add one sentence about the measurable outcome.');
  if (!m) return <Empty title="Mentee not found" />;
  if (!t) return <Empty title="Nothing to review" action={<Link className="btn btn-primary" to={`/mentor/mentees/${m.id}`}>Back</Link>}>{m.displayName} has not submitted a task yet.</Empty>;
  return (
    <>
      <PageHead title="Give feedback" back={{ to: `/mentor/mentees/${m.id}`, label: `Back to ${m.displayName} (sample)` }} lead={`${m.displayName} submitted a task outline (sample). Feedback is visible to ${m.displayName} only.`} />
      <Banner>Sample submission. Feedback is saved in this demo; no message is sent.</Banner>
      <div className="grid-2">
        <Card title={`${m.displayName}’s submission (sample)`} className="card-strong">
          <div className="card" style={{ padding: 16 }}><p className="t-h4">{t.title}</p><p className="t-support muted">Set by Neha (sample)</p><p className="t-support">{t.submission}</p><span className="tag tag-info" style={{ alignSelf: 'flex-start' }}><Icon name="info" size={16} />{t.status === 'reviewed' ? 'Feedback sent' : 'Submitted'}</span></div>
          {t.note && <dl className="stack-kv"><dt>Note from {m.displayName}</dt><dd>{t.note}</dd></dl>}
        </Card>
        <form className="card card-strong" onSubmit={(e) => { e.preventDefault(); if (!good.trim() || !next.trim()) return; sendFeedback(t.id, good.trim(), next.trim()); notify(`Feedback saved for ${m.displayName} (demo).`); }}>
          <h2 className="card-title">Your feedback</h2>
          <p className="t-support muted">Be specific, kind and actionable.</p>
          <label className="field"><span className="label">What worked well</span><textarea className="textarea" style={{ minHeight: 90 }} value={good} onChange={(e) => setGood(e.target.value)} required /></label>
          <label className="field"><span className="label">One suggested next step</span><textarea className="textarea" style={{ minHeight: 90 }} value={next} onChange={(e) => setNext(e.target.value)} required /></label>
          <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }} disabled={!good.trim() || !next.trim()}>{t.status === 'reviewed' ? 'Update feedback' : 'Send feedback'}</button>
        </form>
      </div>
    </>
  );
}

export function Teaching() {
  const d = useDB((x) => x);
  const notify = useNotify();
  return (
    <>
      <PageHead title="Teaching & Development" lead="Programmes and resources for mentors. Sample data." />
      <Banner>Lived experience is shown separately from professional qualifications.</Banner>
      <div className="grid-2">
        <div className="stack-lg">
          <Card title="Teaching programmes" className="card-strong">
            {d.programmes.map((p) => (
              <div key={p.id} className="list-row"><div className="grow"><span className="row-title">{p.title} (sample)</span><span className="t-support muted">{p.meta}</span><Status text={p.status} /></div>
                {p.status !== 'Completed' && <button type="button" className="btn btn-outline btn-sm" onClick={() => { const n = p.status === 'Not started' ? 'In progress' : 'Completed'; setProgrammeStatus(p.id, n); notify(`“${p.title}” marked as ${n.toLowerCase()}.`); }}>{p.status === 'Not started' ? 'Start' : 'Mark completed'}</button>}
              </div>
            ))}
          </Card>
          <Card title="Resources for mentors" className="card-strong">
            <ul className="bullets"><li>Preparing a written agenda (sample guide)</li><li>Offering text, voice or video options (sample guide)</li><li>Giving feedback that is specific and kind (sample guide)</li></ul>
          </Card>
        </div>
        <Card title="Your mentor profile (sample)" className="card-strong">
          <p className="t-label">Professional qualifications</p>
          <div className="list-row"><div className="grow"><span className="row-title" style={{ fontSize: '.9375rem' }}>Senior product designer (sample)</span><span className="t-support muted">Sample organisation</span></div></div>
          <div className="list-row"><span className="row-title" style={{ fontSize: '.9375rem' }}>Mentor training certificate (sample)</span></div>
          <p className="t-label">Lived experience (optional, shared by you)</p>
          <div className="list-row"><div className="grow"><span className="row-title" style={{ fontSize: '.9375rem' }}>Shown separately from qualifications</span><span className="t-support muted">Lived experience is not a professional qualification.</span></div></div>
          <Link className="btn btn-outline btn-sm" style={{ alignSelf: 'flex-start' }} to="/mentor/profile">Edit profile and availability</Link>
        </Card>
      </div>
    </>
  );
}

export function Profile() {
  const s = useDB((x) => x.mentorSettings);
  const notify = useNotify();
  const [draft, setDraft] = useState(s);
  const [err, setErr] = useState('');
  return (
    <>
      <PageHead title="Mentor profile and availability" badge={false} lead="What mentees see when they browse mentors, and when you are available. Sample data." />
      <form className="grid-2" onSubmit={(e) => {
        e.preventDefault();
        if (!draft.bio.trim()) { setErr('Add a short description so mentees know how you can help.'); return; }
        if (draft.capacity < 1 || draft.capacity > 10) { setErr('Capacity must be between 1 and 10 mentees.'); return; }
        setErr(''); updateMentorSettings(draft); notify('Mentor profile saved (demo).');
      }} noValidate>
        <Card title="About you">
          {err && <p role="alert" className="field-error">{err}</p>}
          <div className="row"><Avatar text="N" size="l" /><div><p className="t-h4">Neha Kapoor (sample)</p><p className="t-support muted">Research lead · Education</p></div></div>
          <label className="field"><span className="label">How you can help</span><textarea className="textarea" value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} aria-invalid={!draft.bio.trim() && !!err} /></label>
        </Card>
        <Card title="Availability">
          <Toggle label="Accepting new requests" desc="When off, you are hidden from new requests. Current mentees are not affected." checked={draft.acceptingRequests} onChange={(v) => setDraft({ ...draft, acceptingRequests: v })} />
          <div className="field"><span className="label">When you are usually free</span><ChipToggle label="When you are usually free" options={['Weekday mornings', 'Weekday evenings', 'Weekends']} value={draft.availability} onChange={(v) => setDraft({ ...draft, availability: v })} /></div>
          <div className="field"><span className="label">Formats you offer</span><ChipToggle label="Formats you offer" options={['Video call', 'Voice call', 'Text chat', 'In person']} value={draft.formats} onChange={(v) => setDraft({ ...draft, formats: v })} /></div>
          <label className="field"><span className="label">Maximum active mentees</span><input className="input" type="number" min={1} max={10} value={draft.capacity} onChange={(e) => setDraft({ ...draft, capacity: Number(e.target.value) })} style={{ maxWidth: 140 }} /></label>
          <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>Save profile</button>
        </Card>
      </form>
    </>
  );
}

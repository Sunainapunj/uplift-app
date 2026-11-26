// Industry Partner portal — Figma "06 — Industry Partner Dashboard": Home 591:41065, Opportunities 591:42623,
// Create/edit 591:42881, Opportunity details 591:43141, Applicants 591:43395, Applicant details 591:43665,
// Status update 591:43996, Status updated 591:44261, Applicants empty 591:44544.
// Candidate data is only read through toPartnerView / toPartnerApplicationView (src/data/privacy.ts).
import { asset } from '../../components/asset';
import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Icon, type IconName } from '../../components/Icon';
import { AppStatusPill, Banner, Card, ChipToggle, Dialog, Empty, PageHead, Timeline, fmtDate, fmtDayTime, useNotify } from '../../components/ui';
import { STATUS_LABEL, saveOpportunity, saveOrg, setOpportunityStatus, updateApplicationStatus } from '../../data/api';
import { toPartnerApplicationView, toPartnerView } from '../../data/privacy';
import { useDB } from '../../data/store';
import type { AppStatus, Opportunity } from '../../data/types';

const AV_BG = ['var(--accent-pink)', 'var(--accent-powder)', 'var(--brand-lime)', 'var(--accent-mustard)', 'var(--accent-sage)'];
const avBg = (id: string) => AV_BG[id.charCodeAt(0) % AV_BG.length];
const isoIn = (days: number, h: number) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(h, 0, 0, 0); return d.toISOString(); };

function usePartnerData() {
  const d = useDB((x) => x);
  return useMemo(() => {
    const opps = d.opportunities.filter((o) => o.partnerId === 'mindful');
    const ids = new Set(opps.map((o) => o.id));
    const apps = d.applications.filter((a) => ids.has(a.oppId) && a.status !== 'withdrawn').map(toPartnerApplicationView);
    const cand = (id: string) => { const c = d.candidates.find((x) => x.id === id); return c ? toPartnerView(c) : null; };
    return { d, opps, apps, cand };
  }, [d]);
}

export function Home() {
  const { d, opps, apps, cand } = usePartnerData();
  const open = opps.filter((o) => o.status === 'open');
  const newOnes = apps.filter((a) => a.status === 'applied');
  const interviews = apps.filter((a) => a.status === 'interview');
  const waiting = apps.filter((a) => a.status === 'interview' && !a.interview?.chosen);
  const focus = open[0];
  const pipeline = (['applied', 'reviewing', 'interview', 'offer', 'not-progressing'] as AppStatus[]).map((s) => [s, apps.filter((a) => a.oppId === focus?.id && a.status === s).length] as const);
  const tiles: [number, string, string, IconName, string][] = [
    [open.length, 'Open opportunities', 'var(--brand-lime)', 'briefcase', '/partner/opportunities'],
    [newOnes.length, 'New applicants', 'var(--accent-pink)', 'users', focus ? `/partner/opportunities/${focus.id}/applicants` : '/partner/opportunities'],
    [interviews.length, 'Interviews', 'var(--accent-powder)', 'calendar', focus ? `/partner/opportunities/${focus.id}/applicants` : '/partner/opportunities'],
    [waiting.length, 'Awaiting candidate reply', 'var(--accent-mustard)', 'clock', focus ? `/partner/opportunities/${focus.id}/applicants` : '/partner/opportunities'],
  ];
  return (
    <>
      <PageHead title="Partner home" lead="Sample data. Candidates share only what they choose." />
      <section className="row" style={{ background: 'var(--brand-forest)', borderRadius: 24, padding: 32, gap: 24, alignItems: 'center', color: 'white', flexWrap: 'wrap' }} aria-labelledby="ph">
        <div className="stack" style={{ flex: '1 1 360px', gap: 12 }}>
          <p className="t-label" style={{ color: 'var(--brand-lime)', fontSize: '.8125rem' }}>{d.org.name.toUpperCase()} (SAMPLE)</p>
          <h2 id="ph" className="t-h3" style={{ color: 'white', fontSize: '2rem', lineHeight: '2.5rem' }}>Welcome back, Riya</h2>
          <p>{newOnes.length} new applicant{newOnes.length === 1 ? '' : 's'} and {waiting.length} interview{waiting.length === 1 ? '' : 's'} to confirm.</p>
          <div className="btn-row">
            <Link className="btn btn-secondary" to={focus ? `/partner/opportunities/${focus.id}/applicants` : '/partner/opportunities'}>Review new applicants</Link>
            <Link className="btn btn-tertiary" to="/partner/opportunities/new">Create an opportunity</Link>
          </div>
        </div>
        <img src={asset('/figma/illus-open-door.png')} alt="" style={{ width: 300, height: 225, objectFit: 'cover', borderRadius: 16, background: 'white' }} />
      </section>
      <div className="tiles">
        {tiles.map(([n, l, bg, icon, to]) => (
          <Link key={l} to={to} className="tile" style={{ background: bg }}><Icon name={icon} size={22} /><strong>{n}</strong><span>{l}</span></Link>
        ))}
      </div>
      <div className="grid-2">
        <div className="stack-lg">
          <Card title="Open opportunities" icon="briefcase" iconBg="var(--brand-lime)" className="card-lg">
            {open.length === 0 && <p className="t-support muted">No open opportunities.</p>}
            {open.slice(0, 3).map((o, i) => (
              <div key={o.id} className="list-row" style={{ borderColor: 'var(--border-default)' }}>
                <div className="grow"><span className="row-title">{o.title} (sample)</span><span className="t-support muted">{apps.filter((a) => a.oppId === o.id).length} applicants · closes {fmtDate(o.closes)}</span><span className="tag tag-lime"><Icon name="checkCircle" size={16} />Open</span></div>
                {i === 0 && <Link className="btn btn-secondary btn-sm" to={`/partner/opportunities/${o.id}`}>View details</Link>}
              </div>
            ))}
            <Link className="btn btn-tertiary btn-sm" style={{ alignSelf: 'flex-start' }} to="/partner/opportunities">See all opportunities</Link>
          </Card>
          {focus && (
            <Card title="Recruitment pipeline (sample)" sub={`${focus.title} (sample)`} icon="calendar" iconBg="var(--accent-powder)" className="card-lg">
              <div className="tiles" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))' }}>
                {pipeline.map(([s, n]) => <div key={s} className="tile" style={{ background: { applied: 'var(--accent-pink)', reviewing: 'var(--brand-blue-tint)', interview: 'var(--accent-powder)', offer: 'var(--brand-lime)', 'not-progressing': 'var(--accent-sage)', withdrawn: 'var(--status-neutral-bg)' }[s], border: s === 'reviewing' ? '1px solid var(--brand-blue)' : undefined }}><strong>{n}</strong><span>{s === 'applied' ? 'New' : STATUS_LABEL[s]}</span></div>)}
              </div>
            </Card>
          )}
        </div>
        <div className="stack-lg">
          <Card title="Recent applicants" sub="Only what each candidate chose to share." icon="users" iconBg="var(--accent-pink)" className="card-lg">
            {apps.slice().sort((a, b) => b.appliedAt.localeCompare(a.appliedAt)).slice(0, 4).map((a) => { const c = cand(a.candidateId); const o = opps.find((x) => x.id === a.oppId); return c && (
              <div key={a.id} className="list-row" style={{ borderColor: 'var(--border-default)' }}>
                <span className="avatar avatar-m" style={{ background: avBg(c.id), border: 0 }} aria-hidden="true">{c.initials}</span>
                <div className="grow"><span className="row-title">{c.displayName} (sample)</span><span className="t-support muted">{o?.title} · applied {fmtDate(a.appliedAt)}</span><AppStatusPill status={a.status} /></div>
                <Link className="btn btn-secondary btn-sm" to={`/partner/applicants/${a.id}`}>Review<span className="visually-hidden"> {c.displayName}</span></Link>
              </div>
            ); })}
          </Card>
          <Card title="Inclusive hiring reminders" icon="checkCircle" iconBg="var(--accent-sage)" className="card-lg">
            <div className="list-row"><span className="row-title">Share interview questions in advance when you can.</span></div>
            <div className="list-row"><span className="row-title">Partners never see diagnosis information or private notes.</span></div>
            <Link className="btn btn-tertiary btn-sm" style={{ alignSelf: 'flex-start' }} to="/partner/guidance">Inclusive hiring guidance</Link>
          </Card>
        </div>
      </div>
    </>
  );
}

const OPP_BG: Record<string, string> = { open: 'var(--brand-lime)', draft: 'var(--accent-pink)', closed: 'var(--accent-sage)' };

export function Opportunities() {
  const { opps, apps } = usePartnerData();
  const [f, setF] = useState<'all' | Opportunity['status']>('all');
  const count = (s: Opportunity['status']) => opps.filter((o) => o.status === s).length;
  const list = opps.filter((o) => f === 'all' || o.status === f);
  return (
    <>
      <PageHead title="Opportunities" lead="Create roles and track interest. Sample data." />
      <section className="row" style={{ background: 'var(--accent-powder)', borderRadius: 16, padding: 20, gap: 24, flexWrap: 'wrap' }} aria-labelledby="cr">
        <img src={asset('/figma/illus-team-meeting.png')} alt="" style={{ width: 200, borderRadius: 12, background: 'white' }} />
        <div className="stack"><h2 id="cr" className="t-h4" style={{ fontSize: '1.375rem' }}>Clear roles help the right people apply</h2><p className="t-support">Describe the role in plain language and say what support you offer.</p><Link className="btn btn-primary" style={{ alignSelf: 'flex-start' }} to="/partner/opportunities/new">Create an opportunity</Link></div>
      </section>
      <div className="chip-row" role="group" aria-label="Filter opportunities">
        {([['all', `All (${opps.length})`], ['open', `Open (${count('open')})`], ['draft', `Drafts (${count('draft')})`], ['closed', `Closed (${count('closed')})`]] as const).map(([v, l]) => <button key={v} type="button" className="chip" aria-pressed={f === v} onClick={() => setF(v)}>{l}</button>)}
      </div>
      {list.length === 0 ? <Empty title="Nothing here" action={<Link className="btn btn-primary" to="/partner/opportunities/new">Create an opportunity</Link>}>No opportunities with this status.</Empty> : (
        <ul className="stack" style={{ listStyle: 'none', padding: 0 }}>
          {list.map((o) => (
            <li key={o.id} className="card" style={{ background: OPP_BG[o.status], border: 0 }}>
              <div className="row" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}><Icon name="briefcase" /><div className="stack" style={{ gap: 4 }}><h2 className="t-h4" style={{ fontSize: '1.25rem' }}>{o.title} (sample)</h2><p className="t-support">{o.pattern} · closes {fmtDate(o.closes)}</p>
                <div className="row" style={{ gap: 8 }}><span className="tag tag-outline" style={{ background: 'transparent' }}><Icon name={o.status === 'open' ? 'checkCircle' : 'info'} size={16} />{o.status === 'open' ? 'Open' : o.status === 'draft' ? 'Draft' : 'Closed'}</span><span className="tag tag-outline" style={{ background: 'transparent' }}>{apps.filter((a) => a.oppId === o.id).length} applicants</span></div></div></div>
              <div className="btn-row"><Link className="btn btn-primary" to={`/partner/opportunities/${o.id}`}>View details<span className="visually-hidden"> — {o.title}</span></Link><Link className="btn btn-text" to={`/partner/opportunities/${o.id}/applicants`}>View applicants<span className="visually-hidden"> — {o.title}</span></Link></div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function EditOpportunity() {
  const { id } = useParams();
  const { d } = usePartnerData();
  const navigate = useNavigate();
  const notify = useNotify();
  const existing = d.opportunities.find((o) => o.id === id);
  const [f, setF] = useState(() => ({
    title: existing?.title ?? '', pattern: existing?.pattern ?? '', summary: existing?.summary ?? '',
    closes: (existing?.closes ?? isoIn(30, 12)).slice(0, 10), type: existing?.type ?? 'job' as Opportunity['type'], mode: existing?.mode ?? 'remote' as Opportunity['mode'],
    supports: existing?.supports.join('\n') ?? '', skills: existing?.skills.join(', ') ?? '', topics: existing?.topics.join(', ') ?? '',
  }));
  const [errs, setErrs] = useState<Record<string, string>>({});
  const submit = (status: Opportunity['status']) => (e?: FormEvent) => {
    e?.preventDefault();
    const n: Record<string, string> = {};
    if (!f.title.trim()) n.title = 'Add a role title.';
    if (status === 'open') {
      if (f.summary.trim().length < 20) n.summary = 'Write a short summary (at least 20 characters) so candidates understand the role.';
      if (!f.closes || new Date(f.closes) < new Date(new Date().toDateString())) n.closes = 'Choose a closing date in the future.';
    }
    setErrs(n);
    if (Object.keys(n).length) { document.getElementById('opp-errors')?.focus(); return; }
    const split = (s: string, sep: RegExp) => s.split(sep).map((x) => x.trim()).filter(Boolean);
    const newId = saveOpportunity({ id: existing?.id, title: f.title.trim(), pattern: f.pattern.trim() || (f.mode === 'remote' ? 'Remote' : f.mode === 'hybrid' ? 'Hybrid' : 'On site'), summary: f.summary.trim(), closes: new Date(f.closes).toISOString(), type: f.type, mode: f.mode, supports: split(f.supports, /\n/), skills: split(f.skills, /,/), topics: split(f.topics, /,/), status });
    notify(status === 'open' ? `“${f.title}” published to the sample Explore list (demo).` : `“${f.title}” saved as a draft.`);
    navigate(`/partner/opportunities/${newId}`);
  };
  const errList = Object.values(errs);
  return (
    <>
      <PageHead title={existing ? 'Edit opportunity' : 'Create an opportunity'} back={{ to: existing ? `/partner/opportunities/${existing.id}` : '/partner/opportunities', label: existing ? 'Back to opportunity' : 'Back to Opportunities' }} lead="Describe the role in plain language. Candidates see it as written." />
      <Banner>Demo: publishing adds the role to the sample Mentee Explore list in this browser only.</Banner>
      <form className="grid-2" onSubmit={submit('open')} noValidate>
        <section className="card card-lg" aria-labelledby="rd">
          <div className="card-head"><span className="icon-chip" style={{ background: 'var(--brand-blue)', color: 'white' }}><Icon name="book" /></span><h2 id="rd" className="card-title">Role details</h2></div>
          {errList.length > 0 && <div id="opp-errors" tabIndex={-1} role="alert" className="banner banner-error"><div>Please fix: <ul>{errList.map((e) => <li key={e}>{e}</li>)}</ul></div></div>}
          <label className="field"><span className="label">Role title</span><input className="input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} aria-invalid={!!errs.title} aria-required="true" /></label>
          <div className="grid-2" style={{ gap: 12 }}>
            <label className="field"><span className="label">Type</span><select className="select" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value as Opportunity['type'] })}><option value="job">Job</option><option value="internship">Internship</option></select></label>
            <label className="field"><span className="label">Where</span><select className="select" value={f.mode} onChange={(e) => setF({ ...f, mode: e.target.value as Opportunity['mode'] })}><option value="remote">Remote</option><option value="hybrid">Hybrid</option><option value="on site">On site</option></select></label>
          </div>
          <label className="field"><span className="label">Working pattern</span><input className="input" value={f.pattern} onChange={(e) => setF({ ...f, pattern: e.target.value })} placeholder="e.g. Remote-friendly · Full-time" /></label>
          <label className="field"><span className="label">Summary</span><textarea className="textarea" value={f.summary} onChange={(e) => setF({ ...f, summary: e.target.value })} aria-invalid={!!errs.summary} /></label>
          <label className="field"><span className="label">Closing date</span><input className="input" type="date" value={f.closes} onChange={(e) => setF({ ...f, closes: e.target.value })} aria-invalid={!!errs.closes} /></label>
          <label className="field"><span className="label">Support you offer (one per line)</span><textarea className="textarea" style={{ minHeight: 90 }} value={f.supports} onChange={(e) => setF({ ...f, supports: e.target.value })} placeholder="e.g. Interview questions shared in advance" /><span className="hint">Shown to every candidate. Candidates never have to disclose anything to benefit.</span></label>
          <label className="field"><span className="label">Skills the role mentions (comma separated)</span><input className="input" value={f.skills} onChange={(e) => setF({ ...f, skills: e.target.value })} /></label>
          <label className="field"><span className="label">Topics (comma separated)</span><input className="input" value={f.topics} onChange={(e) => setF({ ...f, topics: e.target.value })} placeholder="e.g. Storytelling, Community" /><span className="hint">Used to match candidates' stated interests. Never used to filter by disability.</span></label>
          <div className="btn-row"><button type="submit" className="btn btn-primary">Publish</button><button type="button" className="btn btn-outline" onClick={() => submit('draft')()}>Save as draft</button></div>
        </section>
        <div className="stack-lg">
          <section className="card card-lg" aria-labelledby="wcs">
            <div className="card-head"><span className="icon-chip" style={{ background: 'var(--accent-pink)' }}><Icon name="eye" /></span><h2 id="wcs" className="card-title">What candidates will see</h2></div>
            <p className="t-h4" style={{ fontSize: '1.25rem' }}>{f.title || 'Role title'} (sample)</p>
            <p className="t-support muted">{d.org.name} (sample) · {f.pattern || f.mode}</p>
            {f.summary && <p className="t-support">{f.summary}</p>}
            {f.supports.trim() && <ul className="bullets">{f.supports.split('\n').filter((x) => x.trim()).map((s) => <li key={s}>{s}</li>)}</ul>}
          </section>
          <img src={asset('/figma/illus-telescope.png')} alt="" style={{ borderRadius: 16, background: 'white', border: '1px solid var(--border-default)' }} />
        </div>
      </form>
    </>
  );
}

export function OpportunityDetails() {
  const { id } = useParams();
  const { opps, apps } = usePartnerData();
  const notify = useNotify();
  const [confirm, setConfirm] = useState(false);
  const o = opps.find((x) => x.id === id);
  if (!o) return <Empty title="Opportunity not found" action={<Link className="btn btn-primary" to="/partner/opportunities">Back to Opportunities</Link>} />;
  const mine = apps.filter((a) => a.oppId === o.id);
  return (
    <>
      <PageHead title={`${o.title} (sample)`} back={{ to: '/partner/opportunities', label: 'Back to Opportunities' }} lead={`${o.pattern} · ${o.mode} · closes ${fmtDate(o.closes)}`}>
        <span className={`tag ${o.status === 'open' ? 'tag-lime' : o.status === 'draft' ? 'tag-pink' : 'tag-sage'}`} style={{ alignSelf: 'flex-start' }}><Icon name={o.status === 'open' ? 'checkCircle' : 'info'} size={16} />{o.status === 'open' ? 'Open' : o.status === 'draft' ? 'Draft' : 'Closed'}</span>
      </PageHead>
      <div className="grid-main-aside">
        <div className="stack-lg">
          <Card title="Role summary" className="card-lg"><p>{o.summary || 'No summary yet.'}</p>{o.supports.length > 0 && <><p className="t-label">Support offered</p><ul className="bullets">{o.supports.map((s) => <li key={s}>{s}</li>)}</ul></>}<p className="t-label">Skills mentioned</p><p className="t-support">{o.skills.join(', ') || '—'}</p></Card>
          <Card title={`Applicants (${mine.length})`} icon="users" iconBg="var(--accent-pink)" className="card-lg">
            <div className="tiles" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(110px,1fr))' }}>{(['applied', 'reviewing', 'interview', 'offer'] as AppStatus[]).map((s) => <div key={s} className="tile" style={{ background: 'var(--surface-cream)', border: '1px solid var(--border-default)' }}><strong>{mine.filter((a) => a.status === s).length}</strong><span>{s === 'applied' ? 'New' : STATUS_LABEL[s]}</span></div>)}</div>
            <Link className="btn btn-secondary" style={{ alignSelf: 'flex-start' }} to={`/partner/opportunities/${o.id}/applicants`}>View applicants</Link>
          </Card>
        </div>
        <aside className="card card-lg">
          <h2 className="t-h4">Manage</h2>
          <Link className="btn btn-outline" to={`/partner/opportunities/${o.id}/edit`}>Edit opportunity</Link>
          {o.status === 'draft' && <button type="button" className="btn btn-primary" onClick={() => { setOpportunityStatus(o.id, 'open'); notify('Published (demo).'); }}>Publish</button>}
          {o.status === 'open' && <button type="button" className="btn btn-outline" onClick={() => setConfirm(true)}>Close to new applicants</button>}
          {o.status === 'closed' && <button type="button" className="btn btn-primary" onClick={() => { setOpportunityStatus(o.id, 'open'); notify('Reopened (demo).'); }}>Reopen</button>}
        </aside>
      </div>
      {confirm && <Dialog title="Close this opportunity?" onClose={() => setConfirm(false)} labelledActions={<div className="btn-row"><button className="btn btn-primary" type="button" onClick={() => setConfirm(false)}>Keep open</button><button className="btn btn-outline" type="button" onClick={() => { setOpportunityStatus(o.id, 'closed'); setConfirm(false); notify('Closed to new applicants (demo).'); }}>Close opportunity</button></div>}><p>No new applications will be accepted. Current applicants keep their status, and you can reopen it later.</p></Dialog>}
    </>
  );
}

export function Applicants() {
  const { id } = useParams();
  const { opps, apps, cand } = usePartnerData();
  const [f, setF] = useState<'all' | AppStatus>('all');
  const o = opps.find((x) => x.id === id);
  if (!o) return <Empty title="Opportunity not found" />;
  const mine = apps.filter((a) => a.oppId === o.id);
  const list = mine.filter((a) => f === 'all' || a.status === f);
  const chips: ['all' | AppStatus, string][] = [['all', 'All'], ['applied', 'New'], ['reviewing', 'Reviewing'], ['interview', 'Interview'], ['offer', 'Offer'], ['not-progressing', 'Not progressing']];
  return (
    <>
      <PageHead title="Applicants" back={{ to: `/partner/opportunities/${o.id}`, label: 'Back to opportunity' }} lead={`${o.title} (sample) · ${mine.length} applicant${mine.length === 1 ? '' : 's'}. Sample data.`} />
      <Banner icon="eye" tone="success">You only see what each candidate chose to share.</Banner>
      {mine.length === 0 ? <Empty title="No applicants yet" action={<Link className="btn btn-primary" to="/partner/talent">Browse talent</Link>}>When candidates apply, they appear here with only what they chose to share.</Empty> : (
        <>
          <div className="chip-row" role="group" aria-label="Filter by status">{chips.map(([v, l]) => <button key={v} type="button" className="chip" aria-pressed={f === v} onClick={() => setF(v)}>{l} ({v === 'all' ? mine.length : mine.filter((a) => a.status === v).length})</button>)}</div>
          <Card title="Applicants (sample)" icon="users" iconBg="var(--accent-pink)" className="card-lg">
            {list.length === 0 && <p className="t-support muted">No applicants with this status.</p>}
            {list.map((a) => { const c = cand(a.candidateId); return c && (
              <div key={a.id} className="list-row" style={{ borderColor: 'var(--border-default)' }}>
                <span className="avatar avatar-m" style={{ background: avBg(c.id), border: 0 }} aria-hidden="true">{c.initials}</span>
                <div className="grow"><span className="row-title">{c.displayName} (sample)</span><span className="t-support muted">Applied {fmtDate(a.appliedAt)} · shared: {[a.shared.portfolio && 'portfolio', a.shared.skills.length && 'skills', a.shared.coverNote && 'note'].filter(Boolean).join(', ') || 'name only'}</span><AppStatusPill status={a.status} /></div>
                <Link className="btn btn-secondary btn-sm" to={`/partner/applicants/${a.id}`}>View details<span className="visually-hidden"> — {c.displayName}</span></Link>
              </div>
            ); })}
          </Card>
        </>
      )}
    </>
  );
}

export function ApplicantDetails() {
  const { appId } = useParams();
  const { apps, opps, cand } = usePartnerData();
  const a = apps.find((x) => x.id === appId);
  if (!a) return <Empty title="Applicant not found" action={<Link className="btn btn-primary" to="/partner/opportunities">Back to Opportunities</Link>} />;
  const c = cand(a.candidateId)!;
  const o = opps.find((x) => x.id === a.oppId)!;
  const order: AppStatus[] = ['applied', 'reviewing', 'interview', 'offer'];
  const ci = order.indexOf(a.status);
  return (
    <>
      <PageHead title={`${c.displayName} (sample)`} back={{ to: `/partner/opportunities/${o.id}/applicants`, label: 'Back to Applicants' }} lead={`Applied to ${o.title} (sample) on ${fmtDate(a.appliedAt)}`} />
      <Banner icon="eye" tone="success">Showing only what {c.displayName} chose to share. Diagnosis information and private notes are never shown.</Banner>
      <div className="grid-2">
        <Card title={`Shared by ${c.displayName}`} icon="users" iconBg="var(--accent-pink)" className="card-lg">
          {a.shared.skills.length > 0 && <div className="list-row"><div className="grow"><span className="row-title">Skills</span><span className="t-support muted">{a.shared.skills.join(', ')}</span></div></div>}
          {a.shared.interests.length > 0 && <div className="list-row"><div className="grow"><span className="row-title">Interests</span><span className="t-support muted">{a.shared.interests.join(', ')}</span></div></div>}
          {a.shared.goals.length > 0 && <div className="list-row"><div className="grow"><span className="row-title">Career goals</span><span className="t-support muted">{a.shared.goals.join(', ')}</span></div></div>}
          <div className="list-row"><div className="grow"><span className="row-title">Portfolio</span><span className="t-support muted">{a.shared.portfolio ? 'Link provided (sample)' : 'Not shared'}</span></div></div>
          {a.shared.coverNote && <div className="list-row"><div className="grow"><span className="row-title">Cover note</span><span className="t-support muted">“{a.shared.coverNote}”</span></div></div>}
          {a.shared.adjustment && <div className="list-row"><div className="grow"><span className="row-title">Adjustment {c.displayName} asked for</span><span className="t-support muted">{a.shared.adjustment}</span></div></div>}
        </Card>
        <Card title="Application status" icon="calendar" iconBg="var(--accent-powder)" className="card-lg">
          <AppStatusPill status={a.status} />
          {a.status === 'not-progressing' ? <p className="t-support">Not progressing. {c.displayName} has been told (simulated).</p> : (
            <Timeline items={[
              { title: 'Applied (sample)', text: fmtDate(a.appliedAt), state: 'done' },
              { title: a.status === 'applied' ? 'New: waiting for review' : 'Reviewing', text: a.status === 'applied' ? 'Choose the next status' : 'Started', state: ci === 0 ? 'current' : 'done' },
              { title: 'Interview', text: a.interview?.chosen ? `${fmtDayTime(a.interview.chosen)} · chosen by ${c.displayName}` : a.status === 'interview' ? `Waiting for ${c.displayName} to choose a time` : `If you invite ${c.displayName}`, state: ci === 2 ? 'current' : ci > 2 ? 'done' : 'todo' },
              { title: 'Decision', text: a.status === 'offer' ? 'Offer shared' : 'Not yet', state: ci === 3 ? 'done' : 'todo' },
            ]} />
          )}
          <div className="btn-row"><Link className="btn btn-primary" to={`/partner/applicants/${a.id}/status`}>Update status</Link><Link className="btn btn-tertiary" to={`/partner/opportunities/${o.id}/applicants`}>Back to applicants</Link></div>
        </Card>
      </div>
    </>
  );
}

const STATUS_OPTS: { s: AppStatus; icon: IconName; bg: string; l: string; d: (n: string) => string; msg: (n: string, org: string) => string }[] = [
  { s: 'reviewing', icon: 'eye', bg: 'var(--brand-blue)', l: 'Reviewing', d: () => 'You are looking at the application.', msg: (_, org) => `${org} is reviewing your application.` },
  { s: 'interview', icon: 'calendar', bg: 'var(--accent-powder)', l: 'Invite to interview', d: (n) => `${n} chooses a time that suits them.`, msg: (_, org) => `${org} would like to invite you to an interview. Questions will be shared in advance.` },
  { s: 'offer', icon: 'star', bg: 'var(--brand-lime)', l: 'Offer', d: () => 'Share an offer decision.', msg: (_, org) => `${org} would like to make you an offer.` },
  { s: 'not-progressing', icon: 'checkCircle', bg: 'var(--accent-sage)', l: 'Not progressing', d: () => 'Close kindly, with optional feedback.', msg: (_, org) => `${org} is not progressing your application this time. Thank you for applying.` },
];

export function StatusUpdate() {
  const { appId } = useParams();
  const { apps, cand, d } = usePartnerData();
  const navigate = useNavigate();
  const notify = useNotify();
  const a = apps.find((x) => x.id === appId);
  const [pick, setPick] = useState<AppStatus>(a?.status === 'applied' ? 'reviewing' : 'interview');
  const [note, setNote] = useState('');
  const times = [isoIn(6, 10), isoIn(7, 14), isoIn(8, 11)];
  const [chosenTimes, setChosenTimes] = useState<string[]>(times.slice(0, 2));
  if (!a) return <Empty title="Applicant not found" />;
  const c = cand(a.candidateId)!;
  const opt = STATUS_OPTS.find((x) => x.s === pick)!;
  const message = (note.trim() || opt.msg(c.displayName, `${d.org.name} (sample)`));
  return (
    <>
      <PageHead title="Update status" back={{ to: `/partner/applicants/${a.id}`, label: `Back to ${c.displayName} (sample)` }} lead={`${c.displayName} sees the new status in their tracker (sample).`} />
      <Banner>Demo: nothing is sent to a real person. The change appears in the sample Mentee portal when the applicant is Alex.</Banner>
      <form className="grid-2" onSubmit={(e) => { e.preventDefault(); if (pick === 'interview' && !chosenTimes.length) return; updateApplicationStatus(a.id, pick, message, pick === 'interview' ? chosenTimes : []); notify(`Status updated to “${opt.l}” (simulated).`); navigate(`/partner/applicants/${a.id}`); }}>
        <fieldset className="card card-lg" style={{ margin: 0 }}>
          <legend className="card-title" style={{ float: 'left', marginBottom: 8 }}>Choose a status</legend>
          {STATUS_OPTS.map((o) => (
            <label key={o.s} className="radio-card" style={{ clear: 'both', background: pick === o.s ? 'var(--accent-powder)' : undefined }}>
              <input type="radio" name="status" checked={pick === o.s} onChange={() => setPick(o.s)} />
              <span className="icon-chip" style={{ background: o.bg, width: 36, height: 36 }}><Icon name={o.icon} size={20} /></span>
              <span><strong className="t-label">{o.l}</strong><br /><span className="t-support">{o.d(c.displayName)}</span></span>
            </label>
          ))}
          {pick === 'interview' && <div className="field" style={{ clear: 'both' }}><span className="label">Interview times to offer</span><ChipToggle label="Interview times to offer" options={times.map(fmtDayTime)} value={chosenTimes.map(fmtDayTime)} onChange={(v) => setChosenTimes(times.filter((t) => v.includes(fmtDayTime(t))))} />{!chosenTimes.length && <p className="field-error">Offer at least one time.</p>}</div>}
          <label className="field" style={{ clear: 'both' }}><span className="label">Message to {c.displayName} (optional)</span><textarea className="textarea" style={{ minHeight: 90 }} value={note} onChange={(e) => setNote(e.target.value)} placeholder={opt.msg(c.displayName, d.org.name)} /></label>
          <div className="btn-row"><button type="submit" className="btn btn-primary">Save status</button><Link className="btn btn-outline" to={`/partner/applicants/${a.id}`}>Cancel</Link></div>
        </fieldset>
        <Card title={`What ${c.displayName} will see`} icon="eye" iconBg="var(--accent-powder)" className="card-lg">
          <AppStatusPill status={pick} />
          <p className="t-support">{message}</p>
        </Card>
      </form>
    </>
  );
}

export function Talent() {
  const { d, opps } = usePartnerData();
  const notify = useNotify();
  const [q, setQ] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [invite, setInvite] = useState<string | null>(null);
  const [oppId, setOppId] = useState('');
  const discoverable = d.candidates.filter((c) => c.discoverable || (c.id === 'alex' && d.mentee.sharing.discoverableByPartners)).map(toPartnerView);
  const allSkills = Array.from(new Set(discoverable.flatMap((c) => c.skills))).sort();
  const list = discoverable.filter((c) => {
    const hay = [...c.skills, ...c.interests, ...c.goals, c.displayName].join(' ').toLowerCase();
    return (!q || q.toLowerCase().split(/\s+/).every((w) => hay.includes(w))) && skills.every((s) => c.skills.includes(s));
  }).sort((a, b) => a.displayName.localeCompare(b.displayName));
  const open = opps.filter((o) => o.status === 'open');
  const invitee = list.find((c) => c.id === invite) ?? discoverable.find((c) => c.id === invite);
  return (
    <>
      <PageHead title="Talent & Connections" lead="Candidates who chose to be discoverable. Search by skills, interests and goals they shared." />
      <Banner icon="eye" tone="success">Discovery never ranks, filters or labels people by disability or inferred neurodivergence. Results are listed alphabetically. All candidates are fictional.</Banner>
      <div className="search"><Icon name="search" /><label htmlFor="talent-search" className="visually-hidden">Search candidates by skill, interest or goal</label><input id="talent-search" type="search" className="input" placeholder="Search by skill, interest or goal" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <div className="field"><span className="label">Filter by skill</span><ChipToggle label="Filter by skill" options={allSkills} value={skills} onChange={setSkills} /></div>
      <p className="t-support muted" role="status" aria-live="polite">{list.length} discoverable candidate{list.length === 1 ? '' : 's'} (sample)</p>
      {list.length === 0 ? <Empty title="No candidates match" action={<button type="button" className="btn btn-primary" onClick={() => { setQ(''); setSkills([]); }}>Clear search</button>} /> : (
        <div className="grid-3">
          {list.map((c) => (
            <article key={c.id} className="card card-lg">
              <div className="row"><span className="avatar avatar-m" style={{ background: avBg(c.id), border: 0 }} aria-hidden="true">{c.initials}</span><h2 className="t-h4">{c.displayName} (sample)</h2></div>
              <dl className="stack-kv"><dt>Skills</dt><dd>{c.skills.join(', ') || '—'}</dd><dt>Interests</dt><dd>{c.interests.join(', ') || '—'}</dd><dt>Goals</dt><dd>{c.goals.join(', ') || 'Not shared'}</dd></dl>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setInvite(c.id); setOppId(open[0]?.id ?? ''); }}>Invite to apply<span className="visually-hidden"> — {c.displayName}</span></button>
            </article>
          ))}
        </div>
      )}
      {invite && invitee && (
        <Dialog title={`Invite ${invitee.displayName} to apply`} onClose={() => setInvite(null)} labelledActions={<div className="btn-row"><button className="btn btn-outline" type="button" onClick={() => setInvite(null)}>Cancel</button><button className="btn btn-primary" type="button" disabled={!oppId} onClick={() => { notify(`Invitation recorded for ${invitee.displayName} (simulated; no message is sent in this demo).`); setInvite(null); }}>Send invitation</button></div>}>
          <p className="t-support">{invitee.displayName} decides whether to apply and what to share. An invitation never shares anything about them with you.</p>
          {open.length ? <label className="field"><span className="label">Opportunity</span><select className="select" value={oppId} onChange={(e) => setOppId(e.target.value)}>{open.map((o) => <option key={o.id} value={o.id}>{o.title}</option>)}</select></label> : <p className="field-error">Publish an opportunity first.</p>}
        </Dialog>
      )}
    </>
  );
}

export function Guidance() {
  return (
    <>
      <PageHead title="Inclusive hiring guidance" badge={false} lead="Practical steps that help every candidate show what they can do. Guidance for the demo, not legal advice." />
      <div className="grid-2">
        <Card title="Before you publish" icon="briefcase" iconBg="var(--brand-lime)" className="card-lg"><ul className="bullets"><li>Write the role in plain language and list only essential skills.</li><li>Say what support you offer, so nobody has to ask or disclose.</li><li>Give the closing date and the steps of the process up front.</li></ul></Card>
        <Card title="Interviews" icon="calendar" iconBg="var(--accent-powder)" className="card-lg"><ul className="bullets"><li>Share interview questions in advance when you can.</li><li>Offer a choice of format: video, voice, written or in person.</li><li>Let candidates choose a time from several options.</li></ul></Card>
        <Card title="Respecting privacy" icon="eye" iconBg="var(--accent-pink)" className="card-lg"><ul className="bullets"><li>Partners never see diagnosis information or private notes.</li><li>Treat adjustment requests as logistics, not as information about a person.</li><li>Never ask why an adjustment is needed.</li></ul></Card>
        <Card title="Decisions" icon="checkCircle" iconBg="var(--accent-sage)" className="card-lg"><ul className="bullets"><li>Base decisions on the skills the role needs.</li><li>Close applications kindly and offer feedback.</li><li>Tell candidates what happens next and when.</li></ul></Card>
      </div>
    </>
  );
}

export function OrgProfile() {
  const org = useDB((x) => x.org);
  const notify = useNotify();
  const [f, setF] = useState({ ...org, supports: org.supports.join('\n') });
  const [err, setErr] = useState('');
  return (
    <>
      <PageHead title="Organisation profile and settings" badge={false} lead="How your organisation appears to candidates. Sample data." />
      <form className="grid-2" onSubmit={(e) => { e.preventDefault(); if (!f.name.trim()) { setErr('Add your organisation name.'); return; } setErr(''); saveOrg({ ...f, name: f.name.trim(), supports: f.supports.split('\n').map((s) => s.trim()).filter(Boolean) }); notify('Organisation profile saved (demo).'); }} noValidate>
        <Card title="Organisation" className="card-lg">
          {err && <p role="alert" className="field-error">{err}</p>}
          <label className="field"><span className="label">Organisation name</span><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} aria-invalid={!!err} /></label>
          <label className="field"><span className="label">About</span><textarea className="textarea" value={f.about} onChange={(e) => setF({ ...f, about: e.target.value })} /></label>
          <label className="field"><span className="label">Location</span><input className="input" value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} /></label>
          <label className="field"><span className="label">Main contact</span><input className="input" value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} /></label>
        </Card>
        <Card title="Support you offer every candidate" className="card-lg">
          <label className="field"><span className="label">One per line</span><textarea className="textarea" value={f.supports} onChange={(e) => setF({ ...f, supports: e.target.value })} /></label>
          <p className="t-support muted">Shown on your opportunities. Candidates never need to disclose anything to benefit.</p>
          <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>Save organisation profile</button>
        </Card>
      </form>
    </>
  );
}

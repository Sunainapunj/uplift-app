import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Banner, Card, Dialog, PageHead, Toggle, useNotify } from '../../components/ui';
import { resetDemo, setPrefs, signOut, updateMentee } from '../../data/api';
import { useDB, useSession } from '../../data/store';
import { SELF_ID_LABELS } from '../../data/privacy';
import type { Role } from '../../data/types';

export function SettingsPage({ role }: { role: Role }) {
  const prefs = useDB((d) => d.prefs);
  const navigate = useNavigate();
  const notify = useNotify();
  const [confirm, setConfirm] = useState(false);
  const set = (p: Parameters<typeof setPrefs>[0], msg: string) => { setPrefs(p); notify(msg); };
  return (
    <>
      <PageHead title="Settings and accessibility" lead="Adjust how UPLIFT looks and behaves for you. Changes apply straight away and are saved in this browser." badge={false} />
      <div className="grid-2">
        <Card title="Reading and display">
          <fieldset className="stack" style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className="t-label" style={{ marginBottom: 8 }}>Text size</legend>
            {(['default', 'large', 'larger'] as const).map((s) => (
              <label key={s} className="radio-card">
                <input type="radio" name="text-size" checked={prefs.textSize === s} onChange={() => set({ textSize: s }, `Text size set to ${s}.`)} />
                <span>{s === 'default' ? 'Default' : s === 'large' ? 'Large (112%)' : 'Larger (125%)'}</span>
              </label>
            ))}
          </fieldset>
          <Toggle label="Relaxed line spacing" desc="More space between lines of text." checked={prefs.lineSpacing === 'relaxed'} onChange={(v) => set({ lineSpacing: v ? 'relaxed' : 'default' }, v ? 'Relaxed line spacing on.' : 'Relaxed line spacing off.')} />
          <Toggle label="Always underline links" desc="Makes links easier to spot." checked={prefs.underlineLinks} onChange={(v) => set({ underlineLinks: v }, v ? 'Links are now underlined.' : 'Link underlines set to default.')} />
          <Toggle label="Reduce motion" desc="Turns off animations and transitions. Your device setting is also respected." checked={prefs.reduceMotion} onChange={(v) => set({ reduceMotion: v }, v ? 'Reduced motion on.' : 'Reduced motion off.')} />
        </Card>
        <div className="stack-lg">
          <Card title="Demo data">
            <p className="t-support">Everything you change is stored only in this browser. Resetting restores the original sample for all three roles.</p>
            <div className="btn-row">
              <button type="button" className="btn btn-outline" onClick={() => setConfirm(true)}>Reset demo data</button>
              <Link className="btn btn-tertiary" to="/auth">Switch demo role</Link>
            </div>
          </Card>
          <Card title="Sign out">
            <p className="t-support">Signing out ends this demo session. Your sample changes stay saved until you reset them.</p>
            <button type="button" className="btn btn-primary" onClick={() => { signOut(); navigate('/auth', { replace: true }); }}>Sign out</button>
          </Card>
          <Link className="back-link" to={`/${role}/privacy`}>Privacy and sharing settings</Link>
        </div>
      </div>
      {confirm && (
        <Dialog title="Reset demo data?" onClose={() => setConfirm(false)} labelledActions={
          <div className="btn-row">
            <button className="btn btn-outline" type="button" onClick={() => setConfirm(false)}>Keep my changes</button>
            <button className="btn btn-primary" type="button" onClick={() => { resetDemo(); setConfirm(false); notify('Demo data reset to the original sample.'); }}>Reset demo data</button>
          </div>}>
          <p>This cannot be undone. It restores every sample record in this browser.</p>
        </Dialog>
      )}
    </>
  );
}

export function PrivacyPage({ role }: { role: Role }) {
  const mentee = useDB((d) => d.mentee);
  const notify = useNotify();
  if (role !== 'mentee') {
    return (
      <>
        <PageHead title="Privacy and sharing" badge={false} lead={role === 'mentor' ? 'What mentors can and cannot see on UPLIFT.' : 'What Industry Partners can and cannot see on UPLIFT.'} />
        <div className="grid-2">
          <Card title="You can see">
            <ul className="bullets">
              {role === 'mentor'
                ? <><li>A mentee's display name and the request they sent you</li><li>Only the profile fields each mentee ticked for you</li><li>Shared goals, tasks and feedback inside your mentorship</li></>
                : <><li>A candidate's display name</li><li>Skills, interests and goals the candidate chose to share</li><li>What they included in an application, such as a portfolio link or a cover note</li></>}
            </ul>
          </Card>
          <Card title="You never see">
            <ul className="bullets">
              <li>Diagnosis or neurodivergence self-identification</li>
              <li>Private notes and personal experiences</li>
              {role === 'partner' && <li>Working preferences or support needs, unless a candidate writes an adjustment request in their own application</li>}
              {role === 'mentor' && <li>Working preferences, unless the mentee chose to share them with you</li>}
              <li>Learning records the person has not shared</li>
            </ul>
          </Card>
        </div>
        <Banner icon="eye" tone="success">{role === 'partner' ? 'Candidate discovery never ranks, filters or labels people by disability or inferred neurodivergence.' : 'Mentors only see information the mentee has authorised.'}</Banner>
      </>
    );
  }
  return (
    <>
      <PageHead title="Privacy and sharing" badge={false} lead="You decide what is shared, with whom and for what purpose. Everything here is private by default." />
      <div className="grid-2">
        <Card title="Sharing controls">
          <Toggle label="Let Industry Partners discover my profile" desc="Partners would see your display name, skills, interests and goals. Never your diagnosis, notes or preferences." checked={mentee.sharing.discoverableByPartners}
            onChange={(v) => { updateMentee({ sharing: { ...mentee.sharing, discoverableByPartners: v } }); notify(v ? 'Partners can now discover your shared skills, interests and goals.' : 'You are hidden from partner discovery.'); }} />
          <Toggle label="Share working preferences with my mentors" desc="Helps mentors plan sessions, for example sending an agenda in writing." checked={mentee.sharing.shareWorkingPrefsWithMentors}
            onChange={(v) => { updateMentee({ sharing: { ...mentee.sharing, shareWorkingPrefsWithMentors: v } }); notify(v ? 'Working preferences will be shared with your mentors.' : 'Working preferences are private.'); }} />
        </Card>
        <Card title="Always private">
          <dl className="stack-kv">
            <dt>Self-identification (optional)</dt>
            <dd>{mentee.selfId ? SELF_ID_LABELS[mentee.selfId] : 'Not added'} · visible only to you</dd>
            <dt>Personal notes</dt>
            <dd>{mentee.privateNotes ? 'Added' : 'Not added'} · visible only to you</dd>
          </dl>
          <p className="t-support muted">These are never used for recommendations and are never shown to mentors or Industry Partners.</p>
          <Link className="btn btn-outline btn-sm" to="/mentee/profile#private">Edit in your profile</Link>
        </Card>
      </div>
      <Banner icon="eye" tone="success">Personal recommendations use only the interests, strengths, skills and goals you have added. They never use a diagnosis, symptoms, working preferences or support needs.</Banner>
    </>
  );
}

export function NotFound({ role }: { role?: Role }) {
  const s = useSession();
  const home = role ? `/${role}` : s ? `/${s.role}` : '/auth';
  return (
    <div className={role ? '' : 'content'} style={role ? undefined : { margin: '64px auto' }}>
      <div className="card" style={{ maxWidth: 560 }}>
        <h1 className="t-page" tabIndex={-1} data-page-heading>Page not found</h1>
        <p>We could not find that page. It may have moved, or the link may be incomplete.</p>
        <Link className="btn btn-primary" to={home} style={{ alignSelf: 'flex-start' }}>Go to home</Link>
      </div>
    </div>
  );
}

export function ProfileRedirect() {
  const s = useSession();
  return <Navigate to={s ? `/${s.role}/profile` : '/auth'} replace />;
}

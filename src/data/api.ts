// Data-access layer. Every write in the app goes through these functions. In production each would
// become a request to the UPLIFT API; for the jury demo they update local, persisted sample data.
import { getDB, resetDB, setSession, updateDB } from './store';
import { recommendOpportunities, type RecommendationSignals } from './recommend';
import type {
  AppStatus, MenteeProfile, MentorMentee, MentorshipRequest, Opportunity, Prefs, Role, SharedFields,
} from './types';

const now = () => new Date().toISOString();
const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 8)}`;

export const DEMO_NAMES: Record<Role, string> = { mentee: 'Alex', mentor: 'Neha', partner: 'Riya' };

// ---- Session (demo only) --------------------------------------------------------------
export function signInDemo(role: Role) {
  setSession({ role, name: DEMO_NAMES[role], demo: true, startedAt: now() });
}
export function signOut() {
  setSession(null);
}
export function resetDemo() {
  resetDB();
}

// ---- Preferences ----------------------------------------------------------------------
export function setPrefs(p: Partial<Prefs>) {
  updateDB((d) => { d.prefs = { ...d.prefs, ...p }; });
}

// ---- Mentee profile -------------------------------------------------------------------
export function updateMentee(patch: Partial<MenteeProfile>) {
  updateDB((d) => { d.mentee = { ...d.mentee, ...patch }; });
}
export function signalsOf(m: MenteeProfile): RecommendationSignals {
  return { interests: m.interests, strengths: m.strengths, skills: m.skills, goals: m.goals };
}
export function oppRecommendations() {
  const d = getDB();
  return recommendOpportunities(signalsOf(d.mentee), d.opportunities);
}

// ---- Saved opportunities / learning ---------------------------------------------------
export function toggleSaved(oppId: string) {
  updateDB((d) => {
    d.saved = d.saved.includes(oppId) ? d.saved.filter((x) => x !== oppId) : [...d.saved, oppId];
  });
  return getDB().saved.includes(oppId);
}
export function toggleSavedLearning(id: string) {
  updateDB((d) => {
    d.savedLearning = d.savedLearning.includes(id) ? d.savedLearning.filter((x) => x !== id) : [...d.savedLearning, id];
  });
}
export function addActivity(title: string) {
  updateDB((d) => {
    if (!d.activities.some((a) => a.title === title)) d.activities.push({ id: uid('act'), title, progress: 0, source: 'you', paused: false });
  });
}
export function updateActivity(id: string, patch: { progress?: number; paused?: boolean }) {
  updateDB((d) => { d.activities = d.activities.map((a) => (a.id === id ? { ...a, ...patch } : a)); });
}
export function removeActivity(id: string) {
  updateDB((d) => { d.activities = d.activities.filter((a) => a.id !== id); });
}

// ---- Applications (mentee side) -------------------------------------------------------
export function applyTo(oppId: string, shared: { skills: string[]; goals: string[]; interests: string[]; portfolio: boolean; coverNote: string; adjustment: string }) {
  const id = uid('a');
  updateDB((d) => {
    d.applications.push({ id, oppId, candidateId: 'alex', status: 'applied', appliedAt: now(), shared, history: [{ status: 'applied', at: now(), note: 'You chose what to include' }] });
    const opp = d.opportunities.find((o) => o.id === oppId);
    d.notifications.unshift({ id: uid('n'), role: 'partner', text: `New applicant for ${opp?.title ?? 'an opportunity'} (sample).`, at: now(), read: false, href: `/partner/applicants/${id}` });
  });
  return id;
}
export function withdrawApplication(appId: string) {
  updateDB((d) => {
    const a = d.applications.find((x) => x.id === appId);
    if (a) { a.status = 'withdrawn'; a.history.push({ status: 'withdrawn', at: now(), note: 'Withdrawn by you' }); }
  });
}
export function chooseInterviewTime(appId: string, iso: string) {
  updateDB((d) => {
    const a = d.applications.find((x) => x.id === appId);
    if (a?.interview) { a.interview.chosen = iso; a.history.push({ status: 'interview', at: now(), note: 'You chose an interview time' }); }
  });
}

// ---- Mentorship requests (mentee side) ------------------------------------------------
export function sendRequest(input: { mentorId: string; kind: 'primary' | 'specialist'; focus: string; message: string; messageSource: MentorshipRequest['messageSource']; shared: SharedFields }) {
  const id = uid('r');
  updateDB((d) => {
    d.requests.unshift({ id, menteeId: 'alex', status: 'pending', createdAt: now(), ...input });
  });
  return id;
}
export function withdrawRequest(id: string) {
  updateDB((d) => {
    const r = d.requests.find((x) => x.id === id);
    if (r && r.status === 'pending') { r.status = 'withdrawn'; r.decidedAt = now(); }
  });
}
/** Demo control: lets the jury see how an accepted reply would appear. Clearly labelled in the UI. */
export function simulateMentorReply(id: string, accept: boolean) {
  updateDB((d) => {
    const r = d.requests.find((x) => x.id === id);
    if (!r || r.status !== 'pending') return;
    r.status = accept ? 'accepted' : 'declined';
    r.decidedAt = now();
    if (accept && !d.relationships.some((x) => x.mentorId === r.mentorId && x.active)) {
      d.relationships.push({ mentorId: r.mentorId, menteeId: 'alex', kind: r.kind, focus: r.focus, since: now(), active: true });
    }
    if (!accept) r.declineNote = 'The mentor cannot take this on right now (simulated reply).';
  });
}
export function endMentorship(mentorId: string) {
  updateDB((d) => {
    d.relationships = d.relationships.map((r) => (r.mentorId === mentorId ? { ...r, active: false } : r));
    d.sessions = d.sessions.map((s) => (s.mentorId === mentorId && s.status === 'upcoming' ? { ...s, status: 'cancelled' } : s));
  });
}
export function cancelSession(id: string) {
  updateDB((d) => { d.sessions = d.sessions.map((s) => (s.id === id ? { ...s, status: 'cancelled' } : s)); });
}
export function requestNewTime(id: string) {
  updateDB((d) => {
    const s = d.sessions.find((x) => x.id === id);
    if (s) d.notifications.unshift({ id: uid('n'), role: 'mentor', text: `Alex (sample) asked to move “${s.title}”.`, at: now(), read: false, href: '/mentor' });
  });
}

// ---- Mentor workspace -----------------------------------------------------------------
/** The mentor-side record "mm-alex" is the same fictional person as the mentee demo user "alex". */
export const menteeIdFor = (mmId: string) => (mmId === 'mm-alex' ? 'alex' : mmId);
export const mmIdFor = (menteeId: string) => (menteeId === 'alex' ? 'mm-alex' : menteeId);

export function mentorAccept(mmId: string) {
  updateDB((d) => {
    const m = d.mentorMentees.find((x) => x.id === mmId);
    if (m) m.status = 'active';
    if (mmId === 'mm-alex') {
      d.requests.forEach((r) => { if (r.mentorId === 'neha' && r.status === 'pending') { r.status = 'accepted'; r.decidedAt = now(); } });
      if (!d.relationships.some((r) => r.mentorId === 'neha' && r.active)) d.relationships.push({ mentorId: 'neha', menteeId: 'alex', kind: 'specialist', focus: 'Portfolio review', since: now(), active: true });
    }
    d.notifications.unshift({ id: uid('n'), role: 'mentee', text: 'Neha Kapoor (sample) accepted a mentorship request (simulated).', at: now(), read: false, href: '/mentee/mentors/requests' });
  });
}
export function mentorDecline(mmId: string) {
  updateDB((d) => {
    const m = d.mentorMentees.find((x) => x.id === mmId);
    if (m) m.status = 'declined';
    if (mmId === 'mm-alex') d.requests.forEach((r) => { if (r.mentorId === 'neha' && r.status === 'pending') { r.status = 'declined'; r.decidedAt = now(); r.declineNote = 'Neha Kapoor cannot take this on right now (simulated reply).'; } });
  });
}
export function mentorProposeSession(mmId: string, input: { title: string; minutes: number; format: string; times: string[] }) {
  const id = uid('s');
  updateDB((d) => {
    d.sessions.push({ id, mentorId: 'neha', menteeId: menteeIdFor(mmId), title: input.title, start: input.times[0], minutes: input.minutes, format: input.format, status: 'proposed', proposedTimes: input.times });
  });
  return id;
}
export function mentorConfirmTime(sessionId: string, iso: string) {
  updateDB((d) => {
    const s = d.sessions.find((x) => x.id === sessionId);
    if (s) { s.start = iso; s.status = 'upcoming'; }
  });
}
export function mentorReschedule(sessionId: string, iso: string) {
  updateDB((d) => {
    const s = d.sessions.find((x) => x.id === sessionId);
    if (s) { s.start = iso; s.status = 'upcoming'; }
  });
}
export function mentorCompleteSession(sessionId: string, notes: string) {
  updateDB((d) => {
    const s = d.sessions.find((x) => x.id === sessionId);
    if (s) { s.status = 'completed'; s.mentorNotes = notes; }
  });
}
export function togglePlanStep(id: string) {
  updateDB((d) => { d.plan = d.plan.map((p) => (p.id === id ? { ...p, done: !p.done } : p)); });
}
export function addPlanStep(title: string, owner: string, due: string) {
  updateDB((d) => { d.plan.push({ id: uid('p'), title, owner, due, done: false }); });
}
export function assignTask(menteeId: string, title: string, instructions: string, due: string) {
  updateDB((d) => { d.tasks.push({ id: uid('t'), menteeId, title, instructions, due, status: 'assigned' }); });
}
export function sendFeedback(taskId: string, good: string, next: string) {
  updateDB((d) => {
    const t = d.tasks.find((x) => x.id === taskId);
    if (t) { t.feedback = { good, next }; t.status = 'reviewed'; }
  });
}
export function updateMentorSettings(patch: Partial<ReturnType<typeof getDB>['mentorSettings']>) {
  updateDB((d) => { d.mentorSettings = { ...d.mentorSettings, ...patch }; });
}
export function setProgrammeStatus(id: string, status: 'Not started' | 'In progress' | 'Completed') {
  updateDB((d) => { d.programmes = d.programmes.map((p) => (p.id === id ? { ...p, status } : p)); });
}
export function mentorMenteeById(id: string): MentorMentee | undefined {
  return getDB().mentorMentees.find((m) => m.id === id);
}

// ---- Partner --------------------------------------------------------------------------
export function saveOpportunity(input: Omit<Opportunity, 'id' | 'partnerId' | 'org'> & { id?: string }) {
  const id = input.id ?? uid('o');
  updateDB((d) => {
    const existing = d.opportunities.find((o) => o.id === id);
    if (existing) Object.assign(existing, input, { id });
    else d.opportunities.unshift({ ...input, id, partnerId: 'mindful', org: d.org.name });
  });
  return id;
}
export function setOpportunityStatus(id: string, status: Opportunity['status']) {
  updateDB((d) => { d.opportunities = d.opportunities.map((o) => (o.id === id ? { ...o, status } : o)); });
}
export function updateApplicationStatus(appId: string, status: AppStatus, message: string, interviewTimes: string[] = []) {
  updateDB((d) => {
    const a = d.applications.find((x) => x.id === appId);
    if (!a) return;
    a.status = status;
    a.history.push({ status, at: now(), note: message || 'Status updated by the organisation' });
    if (message) a.partnerMessage = message;
    if (status === 'interview' && interviewTimes.length) a.interview = { options: interviewTimes };
    if (a.candidateId === 'alex') {
      d.notifications.unshift({ id: uid('n'), role: 'mentee', text: `Your application status changed to “${STATUS_LABEL[status]}” (simulated).`, at: now(), read: false, href: `/mentee/growth/applications/${a.id}` });
    }
  });
}
export function saveOrg(patch: Partial<ReturnType<typeof getDB>['org']>) {
  updateDB((d) => { d.org = { ...d.org, ...patch }; });
}

// ---- Notifications --------------------------------------------------------------------
export function markAllRead(role: Role) {
  updateDB((d) => { d.notifications = d.notifications.map((n) => (n.role === role ? { ...n, read: true } : n)); });
}

export const STATUS_LABEL: Record<AppStatus | 'saved', string> = {
  saved: 'Saved', applied: 'Applied', reviewing: 'Under review', interview: 'Interview', offer: 'Offer',
  'not-progressing': 'Not progressing', withdrawn: 'Withdrawn',
};

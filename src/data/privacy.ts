// Privacy boundaries between roles. These functions are the only way screens for mentors and
// partners read mentee/candidate data, and they are covered by tests in tests/privacy.test.ts.
import type { Application, Candidate, MenteeProfile, MentorshipRequest, PartnerCandidateView } from './types';

/** Partner-visible candidate fields: display name, initials, skills, interests, goals. Nothing else. */
export function toPartnerView(c: Candidate): PartnerCandidateView {
  return {
    id: c.id,
    displayName: c.displayName,
    initials: c.initials,
    skills: [...c.skills],
    interests: [...c.interests],
    goals: [...c.goals],
  };
}

/** What a partner sees on an application: only fields the candidate chose to include. */
export function toPartnerApplicationView(a: Application) {
  return {
    id: a.id,
    oppId: a.oppId,
    candidateId: a.candidateId,
    status: a.status,
    appliedAt: a.appliedAt,
    shared: { ...a.shared },
    history: a.history.map((h) => ({ ...h })),
    interview: a.interview ? { ...a.interview } : undefined,
  };
}

/** What a mentor sees from a mentee's request: display name, request type and ticked fields only. */
export function mentorVisibleFromRequest(req: MentorshipRequest, mentee: MenteeProfile) {
  const lines: { label: string; value: string }[] = [
    { label: 'Display name', value: `${mentee.name} (sample)` },
    { label: 'Request', value: `${req.kind === 'primary' ? 'Primary' : 'Specialist'} mentor · ${req.focus}` },
  ];
  if (req.shared.interests && mentee.interests.length) lines.push({ label: 'Career interests', value: mentee.interests.join(', ') });
  if (req.shared.skills && mentee.skills.length) lines.push({ label: 'Skills', value: mentee.skills.join(', ') });
  if (req.shared.strengths && mentee.strengths.length) lines.push({ label: 'Strengths', value: mentee.strengths.join(', ') });
  if (req.shared.goal && mentee.goals.length) lines.push({ label: 'Career goal', value: mentee.goals.join(', ') });
  if (req.message) lines.push({ label: 'Message', value: req.message });
  return lines;
}

export const SELF_ID_LABELS: Record<Exclude<MenteeProfile['selfId'], null>, string> = {
  adhd: 'ADHD',
  autism: 'Autism',
  both: 'ADHD and autism',
  unsure: 'Unsure',
  'prefer-not': 'Prefer not to say',
};

// Transparent recommendations. The only inputs are the interests, strengths, skills and goals a
// person has added themselves. The signal type deliberately has no field for diagnosis,
// self-identification, working preferences or support needs, so they cannot be passed in.
import type { Mentor, Opportunity } from './types';

export interface RecommendationSignals {
  interests: string[];
  strengths: string[];
  skills: string[];
  goals: string[];
}

export type Group = 'matched' | 'grow' | 'broad';
export interface Rec<T> { item: T; group: Group; reason: string }

const norm = (s: string) => s.trim().toLowerCase();
const has = (list: string[], v: string) => list.some((x) => norm(x) === norm(v));
const firstShared = (a: string[], b: string[]) => a.find((x) => has(b, x));

export function signalCount(s: RecommendationSignals) {
  return s.interests.length + s.strengths.length + s.skills.length + s.goals.length;
}

/** "Limited profile" means too little information to personalise; we then show broad discovery only. */
export function isLimited(s: RecommendationSignals) {
  return signalCount(s) < 2;
}

export function recommendOpportunities(s: RecommendationSignals, opps: Opportunity[]): Rec<Opportunity>[] {
  const open = opps.filter((o) => o.status === 'open');
  if (isLimited(s)) {
    return open.map((o) => ({ item: o, group: 'broad', reason: 'Shown as broad discovery because there is not enough in your profile to personalise. It is not matched to you.' }));
  }
  return open.map((o) => {
    const interest = firstShared(o.topics, s.interests);
    const skill = firstShared(o.skills, s.skills);
    const strength = firstShared(o.skills, s.strengths);
    const goal = s.goals.find((g) => o.topics.some((t) => norm(g).includes(norm(t))) || norm(g).includes(norm(o.title)));
    if (interest && (skill || goal)) {
      return { item: o, group: 'matched', reason: `Matches your interest in ${interest}${skill ? ` and your skill ${skill}` : ` and your goal ${goal}`}.` };
    }
    if (interest) return { item: o, group: 'matched', reason: `Matches your interest in ${interest}.` };
    if (skill || strength) {
      return { item: o, group: 'grow', reason: `Builds on your ${skill ? `skill ${skill}` : `strength ${strength}`}, with skills you have not added yet.` };
    }
    return { item: o, group: 'broad', reason: 'Shown as broad discovery because you have not added this interest. It is not matched to you.' };
  });
}

export function recommendMentors(s: RecommendationSignals, mentors: Mentor[]): Rec<Mentor>[] {
  if (isLimited(s)) return mentors.map((m) => ({ item: m, group: 'broad', reason: 'Broad suggestion: not enough in your profile to personalise.' }));
  return mentors.map((m) => {
    const pool = [...m.mentorsIn, ...m.skills, ...m.expertise];
    const hits = [
      ...s.interests.filter((i) => pool.some((p) => norm(p).includes(norm(i)))).map((i) => `your interest in ${i}`),
      ...s.skills.filter((i) => has(pool, i)).map((i) => `your skill ${i}`),
      ...s.goals.filter((g) => pool.some((p) => norm(g).includes(norm(p)))).map((g) => `your goal ${g}`),
    ];
    if (hits.length) return { item: m, group: 'matched', reason: `Mentors in ${m.mentorsIn.join(' and ')}, which relates to ${hits.slice(0, 2).join(' and ')}.` };
    return { item: m, group: 'broad', reason: 'Not matched to your profile. Shown so you can browse widely.' };
  });
}

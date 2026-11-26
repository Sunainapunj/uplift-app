import { describe, expect, it } from 'vitest';
import { createSeed } from '../src/data/seed';
import { isLimited, recommendMentors, recommendOpportunities, type RecommendationSignals } from '../src/data/recommend';

const db = createSeed();
const full: RecommendationSignals = { interests: ['User research', 'Storytelling'], strengths: ['Careful listening'], skills: ['Survey writing'], goals: [] };

describe('recommendations', () => {
  it('matches on stated interests and explains why', () => {
    const recs = recommendOpportunities(full, db.opportunities);
    const ura = recs.find((r) => r.item.id === 'o1')!;
    expect(ura.group).toBe('matched');
    expect(ura.reason).toMatch(/User research/);
    expect(ura.reason).toMatch(/Survey writing/);
  });
  it('only uses the four allowed signal types', () => {
    // The signal type has exactly these keys; extra data is ignored by design.
    const withExtras = { ...full, selfId: 'autism', workingPrefs: { quiet: true }, supportNeeds: ['x'] } as unknown as RecommendationSignals;
    expect(recommendOpportunities(withExtras, db.opportunities)).toEqual(recommendOpportunities(full, db.opportunities));
  });
  it('falls back to transparent broad discovery for limited profiles without inferring traits', () => {
    const empty: RecommendationSignals = { interests: [], strengths: [], skills: [], goals: [] };
    expect(isLimited(empty)).toBe(true);
    const recs = recommendOpportunities(empty, db.opportunities);
    expect(recs.every((r) => r.group === 'broad')).toBe(true);
    expect(recs[0].reason).toMatch(/not enough|not matched/i);
  });
  it('never recommends draft or closed opportunities', () => {
    const recs = recommendOpportunities(full, db.opportunities);
    expect(recs.some((r) => r.item.status !== 'open')).toBe(false);
  });
  it('explains mentor suggestions', () => {
    const recs = recommendMentors(full, db.mentors);
    const neha = recs.find((r) => r.item.id === 'neha')!;
    expect(neha.group).toBe('matched');
    expect(neha.reason).toMatch(/User research/);
  });
});

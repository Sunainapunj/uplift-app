import { describe, expect, it } from 'vitest';
import { createSeed } from '../src/data/seed';
import { mentorVisibleFromRequest, toPartnerApplicationView, toPartnerView } from '../src/data/privacy';

describe('partner privacy boundary', () => {
  const db = createSeed();
  it('never exposes self-identification or private notes on candidate views', () => {
    for (const c of db.candidates) {
      const v = toPartnerView(c);
      expect(Object.keys(v).sort()).toEqual(['displayName', 'goals', 'id', 'initials', 'interests', 'skills']);
      expect(JSON.stringify(v)).not.toMatch(/adhd|autism|both|privateNotes|Fictional private/i);
    }
  });
  it('application view carries only what the candidate chose to include', () => {
    for (const a of db.applications) {
      const v = toPartnerApplicationView(a);
      expect(Object.keys(v.shared).sort()).toEqual(['adjustment', 'coverNote', 'goals', 'interests', 'portfolio', 'skills']);
      expect(JSON.stringify(v)).not.toMatch(/selfId|privateNotes|workingPrefs/);
    }
  });
});

describe('mentor privacy boundary', () => {
  it('shows only ticked fields and never self-identification, notes or working preferences', () => {
    const db = createSeed();
    const mentee = { ...db.mentee, selfId: 'adhd' as const, privateNotes: 'secret note' };
    const req = { ...db.requests[0], shared: { interests: true, skills: false, strengths: false, goal: false }, message: '' };
    const lines = mentorVisibleFromRequest(req, mentee);
    const text = JSON.stringify(lines);
    expect(text).toContain('Career interests');
    expect(text).not.toContain('Skills');
    expect(text).not.toMatch(/ADHD|adhd|secret note|Written instructions|written/);
  });
});

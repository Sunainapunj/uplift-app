import { beforeEach, describe, expect, it } from 'vitest';

describe('demo persistence', () => {
  beforeEach(() => { localStorage.clear(); });
  it('sign-out clears the session but keeps demo data; reset restores the seed', async () => {
    const store = await import('../src/data/store');
    const api = await import('../src/data/api');
    api.signInDemo('mentee');
    expect(store.getSession()?.role).toBe('mentee');
    api.toggleSaved('o5');
    expect(store.getDB().saved).toContain('o5');
    api.signOut();
    expect(store.getSession()).toBeNull();
    expect(store.getDB().saved).toContain('o5');
    expect(JSON.parse(localStorage.getItem('uplift-demo-db')!).saved).toContain('o5');
    api.resetDemo();
    expect(store.getDB().saved).not.toContain('o5');
  });
  it('status changes made by a partner reach the mentee tracker', async () => {
    const store = await import('../src/data/store');
    const api = await import('../src/data/api');
    api.updateApplicationStatus('a3', 'interview', 'Invited', ['2030-01-01T10:00:00.000Z']);
    const a = store.getDB().applications.find((x) => x.id === 'a3')!;
    expect(a.status).toBe('interview');
    expect(store.getDB().notifications[0].role).toBe('mentee');
  });
  it('never stores passwords', async () => {
    const api = await import('../src/data/api');
    api.signInDemo('partner');
    expect(JSON.stringify(localStorage)).not.toMatch(/password/i);
  });
});

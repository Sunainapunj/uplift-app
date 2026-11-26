import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../src/App';
import { ToastProvider } from '../src/components/ui';
import { signOut } from '../src/data/api';

const renderAt = (path: string) => render(<MemoryRouter initialEntries={[path]}><ToastProvider><App /></ToastProvider></MemoryRouter>);

describe('app routing and demo access', () => {
  beforeEach(() => { signOut(); });
  it('opens on the account chooser with three demo buttons', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { name: 'Choose your account' })).toBeInTheDocument();
    for (const r of ['Mentee', 'Mentor', 'Industry Partner']) expect(screen.getByRole('button', { name: `Continue as ${r}` })).toBeInTheDocument();
  });
  it('demo button opens the role home', async () => {
    renderAt('/auth');
    await userEvent.click(screen.getByRole('button', { name: 'Continue as Industry Partner' }));
    expect(await screen.findByRole('heading', { name: 'Partner home' })).toBeInTheDocument();
  });
  it('blocks another role from a portal and offers to switch', async () => {
    renderAt('/auth');
    await userEvent.click(screen.getByRole('button', { name: 'Continue as Mentor' }));
    renderAt('/partner/talent');
    expect(await screen.findByText(/belongs to the Industry Partner demo/)).toBeInTheDocument();
  });
  it('shows accessible validation errors on log in', async () => {
    renderAt('/auth/mentee/login');
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Enter your email address');
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
  });
});

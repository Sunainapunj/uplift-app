import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppShell, RoleGuard } from './components/AppShell';
import { ChooseAccount, Forgot, LegalPage, Login, PrefsApplier, ResetSent, Signup } from './pages/auth/Auth';
import { useSession } from './data/store';
import * as Mentee from './pages/mentee';
import * as Mentor from './pages/mentor';
import * as Partner from './pages/partner';
import { NotFound, PrivacyPage, ProfileRedirect, SettingsPage } from './pages/shared/Shared';

function Root() {
  const s = useSession();
  return <Navigate to={s ? `/${s.role}` : '/auth'} replace />;
}

/** Keeps the browser tab title in step with the visible page heading on every route. */
function TitleSync() {
  const { pathname } = useLocation();
  useEffect(() => {
    const t = window.setTimeout(() => {
      const h = document.querySelector<HTMLElement>('[data-page-heading]');
      document.title = h?.textContent ? `${h.textContent} · UPLIFT` : 'UPLIFT';
    }, 0);
    return () => window.clearTimeout(t);
  });
  return <span hidden data-path={pathname} />;
}

export default function App() {
  return (
    <>
      <PrefsApplier />
      <TitleSync />
      <Routes>
        <Route path="/" element={<Root />} />
        <Route path="/auth" element={<ChooseAccount />} />
        <Route path="/auth/:role/login" element={<Login />} />
        <Route path="/auth/:role/signup" element={<Signup />} />
        <Route path="/auth/:role/forgot" element={<Forgot />} />
        <Route path="/auth/:role/reset-sent" element={<ResetSent />} />
        <Route path="/legal/terms" element={<LegalPage kind="terms" />} />
        <Route path="/legal/privacy" element={<LegalPage kind="privacy" />} />

        <Route path="/mentee/onboarding" element={<RoleGuard role="mentee"><Mentee.OnboardingEntry /></RoleGuard>} />
        <Route path="/mentee/onboarding/:step" element={<RoleGuard role="mentee"><Mentee.OnboardingStep /></RoleGuard>} />

        <Route path="/mentee" element={<RoleGuard role="mentee"><AppShell role="mentee" /></RoleGuard>}>
          <Route index element={<Mentee.Home />} />
          <Route path="profile" element={<Mentee.Profile />} />
          <Route path="settings" element={<SettingsPage role="mentee" />} />
          <Route path="privacy" element={<PrivacyPage role="mentee" />} />
          <Route path="mentors" element={<Mentee.MentorsOverview />} />
          <Route path="mentors/discover" element={<Mentee.DiscoverMentors />} />
          <Route path="mentors/requests" element={<Mentee.Requests />} />
          <Route path="mentors/requests/:id" element={<Mentee.RequestDetails />} />
          <Route path="mentors/my" element={<Mentee.MyMentors />} />
          <Route path="mentors/my/:mentorId" element={<Mentee.ManageMentor />} />
          <Route path="mentors/sessions" element={<Mentee.Sessions />} />
          <Route path="mentors/sessions/:id" element={<Mentee.SessionDetails />} />
          <Route path="mentors/profile/:mentorId" element={<Mentee.MentorProfile />} />
          <Route path="mentors/profile/:mentorId/request" element={<Mentee.RequestFlow />} />
          <Route path="explore" element={<Mentee.Explore />} />
          <Route path="explore/learning" element={<Mentee.ExploreLearning />} />
          <Route path="explore/:oppId" element={<Mentee.OpportunityDetails />} />
          <Route path="explore/:oppId/apply" element={<Mentee.Apply />} />
          <Route path="growth" element={<Mentee.Growth />} />
          <Route path="growth/mentorship" element={<Mentee.GrowthMentorship />} />
          <Route path="growth/saved" element={<Mentee.GrowthSaved />} />
          <Route path="growth/applications/:id" element={<Mentee.ApplicationDetails />} />
          <Route path="*" element={<NotFound role="mentee" />} />
        </Route>

        <Route path="/mentor" element={<RoleGuard role="mentor"><AppShell role="mentor" /></RoleGuard>}>
          <Route index element={<Mentor.Home />} />
          <Route path="profile" element={<Mentor.Profile />} />
          <Route path="settings" element={<SettingsPage role="mentor" />} />
          <Route path="privacy" element={<PrivacyPage role="mentor" />} />
          <Route path="mentees" element={<Mentor.Mentees />} />
          <Route path="requests/:id" element={<Mentor.RequestDetails />} />
          <Route path="mentees/:id" element={<Mentor.MenteeOverview />} />
          <Route path="mentees/:id/schedule" element={<Mentor.Schedule />} />
          <Route path="mentees/:id/plan" element={<Mentor.LearningPlan />} />
          <Route path="mentees/:id/feedback" element={<Mentor.Feedback />} />
          <Route path="sessions/:id" element={<Mentor.SessionManage />} />
          <Route path="teaching" element={<Mentor.Teaching />} />
          <Route path="*" element={<NotFound role="mentor" />} />
        </Route>

        <Route path="/partner" element={<RoleGuard role="partner"><AppShell role="partner" /></RoleGuard>}>
          <Route index element={<Partner.Home />} />
          <Route path="profile" element={<Partner.OrgProfile />} />
          <Route path="settings" element={<SettingsPage role="partner" />} />
          <Route path="privacy" element={<PrivacyPage role="partner" />} />
          <Route path="opportunities" element={<Partner.Opportunities />} />
          <Route path="opportunities/new" element={<Partner.EditOpportunity />} />
          <Route path="opportunities/:id" element={<Partner.OpportunityDetails />} />
          <Route path="opportunities/:id/edit" element={<Partner.EditOpportunity />} />
          <Route path="opportunities/:id/applicants" element={<Partner.Applicants />} />
          <Route path="applicants/:appId" element={<Partner.ApplicantDetails />} />
          <Route path="applicants/:appId/status" element={<Partner.StatusUpdate />} />
          <Route path="talent" element={<Partner.Talent />} />
          <Route path="guidance" element={<Partner.Guidance />} />
          <Route path="*" element={<NotFound role="partner" />} />
        </Route>

        <Route path="/profile" element={<ProfileRedirect />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

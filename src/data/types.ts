export type Role = 'mentee' | 'mentor' | 'partner';

/** Optional, private, self-reported. Never used for recommendations and never shown to mentors or partners. */
export type SelfIdentification = 'adhd' | 'autism' | 'both' | 'unsure' | 'prefer-not' | null;

export type StepStatus = 'not-started' | 'added' | 'skipped';

export interface MenteeProfile {
  id: string;
  name: string;
  location: string;
  stage: 'starting' | 'changing' | 'returning' | 'growing' | null;
  aimingFor: string;
  achieve: string[];
  industries: string[];
  interests: string[];
  strengths: string[];
  skills: string[];
  goals: string[];
  /** Working preferences shape session logistics only. Private by default; never a recommendation signal. */
  workingPrefs: { written: boolean; quiet: boolean; flexible: boolean; cameraOptional: boolean };
  availability: string[];
  /** Private self-identification. See SelfIdentification. */
  selfId: SelfIdentification;
  /** Private notes about personal experiences. Never shared. */
  privateNotes: string;
  onboarding: Record<'intro' | 'journey' | 'strengths' | 'skills' | 'working', StepStatus> & { completed: boolean };
  sharing: { discoverableByPartners: boolean; shareWorkingPrefsWithMentors: boolean };
}

export interface Mentor {
  id: string;
  name: string;
  initials: string;
  title: string;
  industry: string;
  bio: string;
  mentorsIn: string[];
  skills: string[];
  expertise: string[];
  stages: string[];
  languages: string[];
  availability: string[];
  formats: string[];
  experience: { role: string; years: string; note: string }[];
}

export type RequestStatus = 'pending' | 'accepted' | 'declined' | 'withdrawn';
export interface SharedFields { interests: boolean; skills: boolean; strengths: boolean; goal: boolean }

export interface MentorshipRequest {
  id: string;
  menteeId: string;
  mentorId: string;
  kind: 'primary' | 'specialist';
  focus: string;
  message: string;
  messageSource: 'none' | 'own' | 'assistant';
  shared: SharedFields;
  status: RequestStatus;
  createdAt: string;
  decidedAt?: string;
  declineNote?: string;
}

export interface Relationship { mentorId: string; menteeId: string; kind: 'primary' | 'specialist'; focus: string; since: string; active: boolean }

export type SessionStatus = 'proposed' | 'upcoming' | 'completed' | 'cancelled';
export interface Session {
  id: string;
  mentorId: string;
  menteeId: string;
  title: string;
  start: string; // ISO
  minutes: number;
  format: string;
  status: SessionStatus;
  proposedTimes?: string[];
  topic?: string;
  mentorNotes?: string;
}

export type OppType = 'internship' | 'job';
export type WorkMode = 'remote' | 'hybrid' | 'on site';
export interface Opportunity {
  id: string;
  partnerId: string;
  org: string;
  title: string;
  type: OppType;
  mode: WorkMode;
  pattern: string;
  summary: string;
  supports: string[];
  skills: string[];
  /** Topic tags used only for interest matching. */
  topics: string[];
  closes: string;
  status: 'open' | 'draft' | 'closed';
}

export type AppStatus = 'applied' | 'reviewing' | 'interview' | 'offer' | 'not-progressing' | 'withdrawn';
export interface Application {
  id: string;
  oppId: string;
  candidateId: string;
  status: AppStatus;
  appliedAt: string;
  shared: { skills: string[]; goals: string[]; interests: string[]; portfolio: boolean; coverNote: string; adjustment: string };
  history: { status: AppStatus | 'saved'; at: string; note: string }[];
  interview?: { options: string[]; chosen?: string };
  partnerMessage?: string;
}

/** What an Industry Partner may ever see of a candidate. Built only via toPartnerView(). */
export interface PartnerCandidateView {
  id: string;
  displayName: string;
  initials: string;
  skills: string[];
  interests: string[];
  goals: string[];
}

export interface Candidate {
  id: string;
  displayName: string;
  initials: string;
  skills: string[];
  interests: string[];
  goals: string[];
  discoverable: boolean;
  // fictional private fields exist on the record to prove they are filtered out
  selfId?: SelfIdentification;
  privateNotes?: string;
}

export interface LearningItem { id: string; title: string; kind: string; minutes: number; tags: string[]; summary: string }
export interface LearningActivity { id: string; title: string; progress: number; source: 'you' | 'mentor'; paused: boolean }

export interface PlanStep { id: string; title: string; owner: string; due: string; done: boolean }
export interface Task { id: string; menteeId: string; title: string; instructions: string; due: string; status: 'assigned' | 'submitted' | 'reviewed'; submission?: string; note?: string; feedback?: { good: string; next: string } }

export interface MentorMentee {
  id: string;
  displayName: string;
  initials: string;
  status: 'requested' | 'active' | 'declined' | 'ended';
  request?: { message: string; goal: string; format: string; received: string };
  /** Only fields the mentee explicitly chose to share with this mentor. */
  shared: { label: string; value: string }[];
  learningGoal?: string;
}

export interface Notification { id: string; role: Role; text: string; at: string; read: boolean; href?: string }

export interface Prefs { textSize: 'default' | 'large' | 'larger'; reduceMotion: boolean; lineSpacing: 'default' | 'relaxed'; underlineLinks: boolean }

export interface PartnerOrg { name: string; contact: string; about: string; location: string; supports: string[] }
export interface MentorSettings { availability: string[]; formats: string[]; capacity: number; acceptingRequests: boolean; bio: string }

export interface DemoDB {
  version: number;
  mentee: MenteeProfile;
  mentors: Mentor[];
  requests: MentorshipRequest[];
  relationships: Relationship[];
  sessions: Session[];
  opportunities: Opportunity[];
  saved: string[];
  applications: Application[];
  candidates: Candidate[];
  learning: LearningItem[];
  activities: LearningActivity[];
  savedLearning: string[];
  mentorMentees: MentorMentee[];
  plan: PlanStep[];
  tasks: Task[];
  notifications: Notification[];
  prefs: Prefs;
  org: PartnerOrg;
  mentorSettings: MentorSettings;
  programmes: { id: string; title: string; meta: string; status: 'Not started' | 'In progress' | 'Completed' }[];
}

/** Demo sign-in only. Not a security boundary: role switching is client-side. */
export interface AuthSession { role: Role; name: string; demo: true; startedAt: string }

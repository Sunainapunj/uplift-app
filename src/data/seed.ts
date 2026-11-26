// Fictional demonstration data. Every person and organisation here is invented and labelled
// "(sample)" in the UI. Names and copy follow the approved Figma frames.
import type { DemoDB, Mentor } from './types';

export const DB_VERSION = 4;

function at(days: number, hour = 10, minute = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

const mentors: Mentor[] = [
  {
    id: 'neha', name: 'Neha Kapoor', initials: 'NK', title: 'Research lead', industry: 'Education',
    bio: 'Leads research projects and helps newer researchers plan studies, ask clear questions and share what they find.',
    mentorsIn: ['User research methods', 'Interview preparation'], skills: ['User research', 'Survey writing', 'Synthesis of findings'],
    expertise: ['User research methods', 'Interview preparation', 'Education products'], stages: ['Starting out', 'Changing direction'],
    languages: ['English', 'Hindi'], availability: ['Weekends'], formats: ['Video call'],
    experience: [
      { role: 'Research lead, Sample Organisation', years: '2020 – present (sample)', note: 'Plans studies and coaches a small team of researchers.' },
      { role: 'User researcher, Sample Organisation', years: '2016 – 2020 (sample)', note: 'Ran interviews and surveys for education products.' },
    ],
  },
  {
    id: 'meera', name: 'Meera Joshi', initials: 'MJ', title: 'Sustainability consultant', industry: 'Sustainability and climate',
    bio: 'Helps people turn project results into clear stories for non-specialist readers.',
    mentorsIn: ['Impact storytelling', 'Report writing'], skills: ['Storytelling', 'Presenting findings'],
    expertise: ['Impact storytelling', 'Report writing', 'Sustainability reporting'], stages: ['Changing direction', 'Growing where I am'],
    languages: ['English', 'Marathi'], availability: ['Weekday evenings'], formats: ['Video call', 'Voice call'],
    experience: [{ role: 'Consultant, Sample Climate Studio', years: '2018 – present (sample)', note: 'Writes and reviews impact reports.' }],
  },
  {
    id: 'sameer', name: 'Sameer Khan', initials: 'SK', title: 'Service designer', industry: 'Public services',
    bio: 'Maps services end to end and helps mentees explain complex journeys simply.',
    mentorsIn: ['Service design', 'Case study writing'], skills: ['Journey mapping', 'Workshop facilitation'],
    expertise: ['Service design', 'Case study writing'], stages: ['Starting out', 'Returning to work'],
    languages: ['English', 'Hindi', 'Urdu'], availability: ['Weekday mornings'], formats: ['Video call', 'Text chat'],
    experience: [{ role: 'Senior service designer, Sample Agency', years: '2017 – present (sample)', note: 'Leads discovery work for public services.' }],
  },
  {
    id: 'priya', name: 'Priya Menon', initials: 'PM', title: 'Product designer', industry: 'Technology',
    bio: 'Supports people moving into design, from first portfolio to first role.',
    mentorsIn: ['Career change into design', 'Portfolio review'], skills: ['Product design', 'Figma basics', 'Prototyping'],
    expertise: ['Career change into design', 'Portfolio review'], stages: ['Changing direction'],
    languages: ['English', 'Malayalam'], availability: ['Weekday evenings'], formats: ['Video call', 'Text chat'],
    experience: [{ role: 'Product designer, Sample Technology Co.', years: '2015 – present (sample)', note: 'Designs tools for small businesses.' }],
  },
  {
    id: 'arjun', name: 'Arjun Iyer', initials: 'AI', title: 'Data analyst', industry: 'Technology',
    bio: 'Teaches how to turn numbers into a clear, honest story.',
    mentorsIn: ['Data storytelling'], skills: ['Data visualisation', 'Spreadsheet analysis', 'Storytelling'],
    expertise: ['Data storytelling'], stages: ['Starting out', 'Growing where I am'],
    languages: ['English', 'Tamil'], availability: ['Weekends'], formats: ['Video call', 'Voice call', 'Text chat'],
    experience: [{ role: 'Analyst, Sample Insights Ltd', years: '2019 – present (sample)', note: 'Builds dashboards and briefings.' }],
  },
  {
    id: 'kavya', name: 'Kavya Shah', initials: 'KS', title: 'Content strategist', industry: 'Media',
    bio: 'Helps mentees plan writing that is clear, kind and easy to scan.',
    mentorsIn: ['Data storytelling', 'Content strategy'], skills: ['Storytelling', 'Plain language writing'],
    expertise: ['Content strategy', 'Data storytelling'], stages: ['Starting out', 'Changing direction'],
    languages: ['English', 'Gujarati', 'Hindi'], availability: ['Weekday evenings', 'Weekends'], formats: ['Text chat', 'Video call'],
    experience: [{ role: 'Content lead, Sample Media', years: '2016 – present (sample)', note: 'Leads a small editorial team.' }],
  },
  {
    id: 'lakshmi', name: 'Lakshmi Pillai', initials: 'LP', title: 'Accessibility specialist', industry: 'Technology',
    bio: 'Helps people build skills in accessible design and testing.',
    mentorsIn: ['Accessibility testing', 'Interview preparation'], skills: ['Accessibility', 'Usability testing'],
    expertise: ['Accessibility testing', 'Interview preparation'], stages: ['Returning to work', 'Growing where I am'],
    languages: ['English', 'Malayalam', 'Tamil'], availability: ['Weekday mornings', 'Weekends'], formats: ['Video call', 'Text chat'],
    experience: [{ role: 'Accessibility specialist, Sample Bank', years: '2014 – present (sample)', note: 'Audits services and trains teams.' }],
  },
  {
    id: 'rohan', name: 'Rohan Das', initials: 'RD', title: 'Learning designer', industry: 'Education',
    bio: 'Designs short courses and helps mentees plan steady, realistic learning.',
    mentorsIn: ['Learning plans', 'Case study writing'], skills: ['Instructional design', 'Storytelling'],
    expertise: ['Learning plans', 'Case study writing'], stages: ['Starting out'],
    languages: ['English', 'Bengali'], availability: ['Weekday evenings'], formats: ['Voice call', 'Video call'],
    experience: [{ role: 'Learning designer, Sample University', years: '2018 – present (sample)', note: 'Builds self-paced modules.' }],
  },
];

export function createSeed(): DemoDB {
  return {
    version: DB_VERSION,
    mentee: {
      id: 'alex', name: 'Alex', location: '', stage: 'changing', aimingFor: 'product design',
      achieve: ['Discover my strengths', 'Develop my skills'], industries: ['Technology'],
      interests: ['User research', 'Storytelling', 'Sustainability'],
      strengths: ['Careful listening', 'Spotting patterns'],
      skills: ['Figma basics', 'Survey writing'],
      goals: [],
      workingPrefs: { written: true, quiet: false, flexible: true, cameraOptional: true },
      availability: ['Weekday evenings'],
      selfId: null,
      privateNotes: '',
      onboarding: { intro: 'added', journey: 'added', strengths: 'added', skills: 'added', working: 'added', completed: true },
      sharing: { discoverableByPartners: false, shareWorkingPrefsWithMentors: false },
    },
    mentors,
    requests: [
      { id: 'r-kavya', menteeId: 'alex', mentorId: 'kavya', kind: 'specialist', focus: 'Data storytelling', message: '', messageSource: 'none', shared: { interests: true, skills: false, strengths: false, goal: false }, status: 'pending', createdAt: at(-3) },
      { id: 'r-meera', menteeId: 'alex', mentorId: 'meera', kind: 'specialist', focus: 'Impact storytelling', message: 'Hello Meera, I would like help telling the story of a small sustainability project.', messageSource: 'own', shared: { interests: true, skills: false, strengths: false, goal: false }, status: 'declined', createdAt: at(-12), decidedAt: at(-8), declineNote: 'Meera cannot take on new mentees right now (sample).' },
      { id: 'r-arjun', menteeId: 'alex', mentorId: 'arjun', kind: 'specialist', focus: 'Data storytelling', message: '', messageSource: 'none', shared: { interests: true, skills: true, strengths: false, goal: false }, status: 'accepted', createdAt: at(-30), decidedAt: at(-27) },
    ],
    relationships: [
      { mentorId: 'priya', menteeId: 'alex', kind: 'primary', focus: 'Career change and portfolio', since: at(-60), active: true },
      { mentorId: 'arjun', menteeId: 'alex', kind: 'specialist', focus: 'Data storytelling', since: at(-27), active: true },
    ],
    sessions: [
      { id: 's1', mentorId: 'priya', menteeId: 'alex', title: 'Career story session', start: at(2, 18, 0), minutes: 45, format: 'Text, voice or video (you choose)', status: 'upcoming', topic: 'Draft my career story' },
      { id: 's2', mentorId: 'arjun', menteeId: 'alex', title: 'Data storytelling practice', start: at(4, 11, 0), minutes: 30, format: 'Text or voice (you choose)', status: 'upcoming', topic: 'One chart, one message' },
      { id: 's4', mentorId: 'neha', menteeId: 'mm-sam', title: 'Career roadmap check-in', start: at(7, 14, 0), minutes: 45, format: 'Online', status: 'upcoming' },
      { id: 's5', mentorId: 'neha', menteeId: 'mm-jordan', title: 'CV feedback', start: at(11, 11, 0), minutes: 30, format: 'Online', status: 'upcoming' },
      { id: 's3', mentorId: 'priya', menteeId: 'alex', title: 'Portfolio structure', start: at(-12, 18, 0), minutes: 45, format: 'Video call', status: 'completed', topic: 'Choose three case studies' },
    ],
    opportunities: [
      { id: 'o1', partnerId: 'sample-org', org: 'Sample Organisation', title: 'User research assistant', type: 'job', mode: 'hybrid', pattern: 'Part-time', summary: 'Support a small research team by preparing session notes, tidying survey responses and helping run short interviews. This is illustrative sample content, not a real vacancy.', supports: ['Flexible hours and a written onboarding guide', 'One named point of contact for questions', 'Tasks are listed in writing before each week starts'], skills: ['Survey writing', 'Note taking', 'Interview skills'], topics: ['User research'], closes: at(20), status: 'open' },
      { id: 'o2', partnerId: 'sample-org', org: 'Sample Organisation', title: 'Usability testing intern', type: 'internship', mode: 'remote', pattern: 'Internship · 3 months', summary: 'Help plan and run remote usability tests and summarise what people found hard.', supports: ['Structured onboarding and a named point of contact'], skills: ['Usability testing', 'Note taking'], topics: ['User research'], closes: at(25), status: 'open' },
      { id: 'o3', partnerId: 'sample-org', org: 'Sample Organisation', title: 'Junior content designer', type: 'job', mode: 'remote', pattern: 'Full-time', summary: 'Write and test clear content for help pages and forms.', supports: ['Mentoring included in the first six months'], skills: ['Plain language writing', 'Careful listening'], topics: ['Storytelling'], closes: at(30), status: 'open' },
      { id: 'o4', partnerId: 'sample-org', org: 'Sample Organisation', title: 'Design systems trainee', type: 'internship', mode: 'hybrid', pattern: 'Traineeship · 6 months', summary: 'Learn how a design system is built and documented.', supports: ['Written guidance and regular check-ins'], skills: ['Figma basics', 'Prototyping'], topics: ['Product design'], closes: at(35), status: 'open' },
      { id: 'o5', partnerId: 'sample-org', org: 'Sample Organisation', title: 'Service designer', type: 'job', mode: 'on site', pattern: 'Full-time', summary: 'Map services and run small workshops with a structured project team.', supports: ['Small team and structured projects'], skills: ['Journey mapping', 'Workshop facilitation'], topics: ['Service design'], closes: at(40), status: 'open' },
      { id: 'o6', partnerId: 'sample-org', org: 'Sample Organisation', title: 'Accessibility analyst', type: 'job', mode: 'remote', pattern: 'Full-time', summary: 'Check services against accessibility guidance and explain fixes.', supports: ['Clear task lists and asynchronous work'], skills: ['Accessibility', 'Usability testing'], topics: ['Accessibility'], closes: at(28), status: 'open' },
      { id: 'o7', partnerId: 'mindful', org: 'Mindful Media', title: 'Content Strategist', type: 'job', mode: 'remote', pattern: 'Remote-friendly · Full-time', summary: 'Plan and write clear stories about how Mindful Media (sample) supports its community.', supports: ['Interview questions shared in advance', 'Written onboarding plan'], skills: ['Plain language writing', 'Storytelling', 'User research'], topics: ['Storytelling', 'Sustainability'], closes: at(22), status: 'open' },
      { id: 'o8', partnerId: 'mindful', org: 'Mindful Media', title: 'Community Coordinator', type: 'job', mode: 'hybrid', pattern: 'Hybrid · Part-time', summary: 'Coordinate community events and keep members informed in plain language.', supports: ['Quiet workspace available', 'Flexible start times'], skills: ['Organising', 'Plain language writing'], topics: ['Community'], closes: at(43), status: 'open' },
      { id: 'o9', partnerId: 'mindful', org: 'Mindful Media', title: 'Video Editor', type: 'job', mode: 'on site', pattern: 'On site · Contract', summary: 'Edit short explainer videos for the community channel.', supports: [], skills: ['Video editing'], topics: ['Creative'], closes: at(50), status: 'draft' },
    ],
    saved: ['o1', 'o3'],
    applications: [
      { id: 'a1', oppId: 'o1', candidateId: 'alex', status: 'reviewing', appliedAt: at(-6), shared: { skills: ['Survey writing', 'Figma basics'], goals: [], interests: ['User research'], portfolio: true, coverNote: 'I enjoy turning research into clear, kind writing.', adjustment: '' }, history: [{ status: 'saved', at: at(-9), note: 'Saved by you' }, { status: 'applied', at: at(-6), note: 'You chose what to include' }, { status: 'reviewing', at: at(-3), note: 'The organisation is reviewing (sample)' }] },
      { id: 'a2', oppId: 'o3', candidateId: 'alex', status: 'interview', appliedAt: at(-10), shared: { skills: ['Survey writing'], goals: [], interests: ['Storytelling'], portfolio: true, coverNote: '', adjustment: 'Interview questions in writing beforehand' }, history: [{ status: 'saved', at: at(-12), note: 'Saved by you' }, { status: 'applied', at: at(-10), note: 'You chose what to include' }, { status: 'reviewing', at: at(-5), note: 'Reviewed (sample)' }, { status: 'interview', at: at(-1), note: 'Invited to a short online conversation' }], interview: { options: [at(15, 10), at(16, 14), at(17, 11)] }, partnerMessage: 'We would like to invite you to a short online conversation. You can accept, ask to move the time, or decline. Interview preparation is optional.' },
      { id: 'a3', oppId: 'o7', candidateId: 'alex', status: 'applied', appliedAt: at(-2), shared: { skills: ['User research', 'Plain language writing', 'Accessibility'], goals: [], interests: ['Storytelling'], portfolio: true, coverNote: 'I enjoy turning research into clear, kind writing.', adjustment: 'Interview questions in writing beforehand' }, history: [{ status: 'applied', at: at(-2), note: 'You chose what to include' }] },
      { id: 'a4', oppId: 'o7', candidateId: 'maya', status: 'reviewing', appliedAt: at(-3), shared: { skills: ['Copywriting', 'Research synthesis'], goals: ['Move into content strategy'], interests: ['Storytelling'], portfolio: false, coverNote: 'I like editing long reports into short, useful pages.', adjustment: '' }, history: [{ status: 'applied', at: at(-3), note: 'Applied' }, { status: 'reviewing', at: at(-1), note: 'You started reviewing' }] },
      { id: 'a5', oppId: 'o7', candidateId: 'dev', status: 'interview', appliedAt: at(-5), shared: { skills: ['Editorial planning', 'SEO basics'], goals: [], interests: ['Media'], portfolio: true, coverNote: '', adjustment: '' }, history: [{ status: 'applied', at: at(-5), note: 'Applied' }, { status: 'interview', at: at(-1), note: 'Invited to interview' }], interview: { options: [at(6, 10)], chosen: at(6, 10) } },
      { id: 'a6', oppId: 'o7', candidateId: 'sana', status: 'applied', appliedAt: at(-1), shared: { skills: ['Plain language writing'], goals: ['First content role'], interests: ['Community'], portfolio: false, coverNote: '', adjustment: '' }, history: [{ status: 'applied', at: at(-1), note: 'Applied' }] },
      { id: 'a7', oppId: 'o8', candidateId: 'jordan', status: 'offer', appliedAt: at(-20), shared: { skills: ['Event planning', 'Organising'], goals: [], interests: ['Community'], portfolio: false, coverNote: '', adjustment: '' }, history: [{ status: 'applied', at: at(-20), note: 'Applied' }, { status: 'offer', at: at(-2), note: 'Offer shared' }] },
      { id: 'a8', oppId: 'o8', candidateId: 'kiran', status: 'not-progressing', appliedAt: at(-18), shared: { skills: ['Social media'], goals: [], interests: ['Community'], portfolio: false, coverNote: '', adjustment: '' }, history: [{ status: 'applied', at: at(-18), note: 'Applied' }, { status: 'not-progressing', at: at(-4), note: 'Not progressing (feedback offered)' }] },
    ],
    candidates: [
      { id: 'alex', displayName: 'Alex', initials: 'A', skills: ['User research', 'Survey writing', 'Figma basics'], interests: ['User research', 'Storytelling'], goals: [], discoverable: false, selfId: null },
      { id: 'maya', displayName: 'Maya', initials: 'M', skills: ['Copywriting', 'Research synthesis'], interests: ['Storytelling'], goals: ['Move into content strategy'], discoverable: true, selfId: 'adhd', privateNotes: 'Fictional private note that partners must never see.' },
      { id: 'dev', displayName: 'Dev', initials: 'D', skills: ['Editorial planning', 'SEO basics'], interests: ['Media'], goals: [], discoverable: true, selfId: 'autism' },
      { id: 'sana', displayName: 'Sana', initials: 'S', skills: ['Plain language writing', 'Accessibility'], interests: ['Community', 'Accessibility'], goals: ['First content role'], discoverable: true },
      { id: 'jordan', displayName: 'Jordan', initials: 'J', skills: ['Event planning', 'Organising'], interests: ['Community'], goals: [], discoverable: false },
      { id: 'kiran', displayName: 'Kiran', initials: 'K', skills: ['Social media', 'Video editing'], interests: ['Creative', 'Media'], goals: ['Grow in video production'], discoverable: true },
      { id: 'noor', displayName: 'Noor', initials: 'N', skills: ['Data visualisation', 'Spreadsheet analysis'], interests: ['Sustainability', 'Storytelling'], goals: ['Explain data clearly'], discoverable: true, selfId: 'both' },
      { id: 'ira', displayName: 'Ira', initials: 'I', skills: ['Usability testing', 'Survey writing'], interests: ['User research'], goals: ['Join a research team'], discoverable: true },
    ],
    learning: [
      { id: 'l1', title: 'Survey design basics', kind: 'Skill pathway', minutes: 20, tags: ['Under 30 minutes', 'Self-paced'], summary: 'Learn how to write clear survey questions and read the answers.' },
      { id: 'l2', title: 'Presenting your portfolio', kind: 'Portfolio development', minutes: 40, tags: ['Self-paced', 'Portfolio'], summary: 'Choose three pieces of work and practise explaining them.' },
      { id: 'l3', title: 'Clear status updates', kind: 'Skill pathway', minutes: 15, tags: ['Under 30 minutes', 'Self-paced'], summary: 'Short habits for explaining what you are working on.' },
      { id: 'l4', title: 'Practice interview questions', kind: 'Interview preparation', minutes: 25, tags: ['Under 30 minutes', 'Interview preparation'], summary: 'Written practice questions you can try in your own time.' },
      { id: 'l5', title: 'User research basics', kind: 'Skill pathway', minutes: 60, tags: ['Self-paced'], summary: 'Plan a small study, run it and share what you learned.' },
      { id: 'l6', title: 'Telling a career story', kind: 'Portfolio development', minutes: 30, tags: ['Portfolio', 'Interview preparation'], summary: 'Put your path into a short story you are comfortable telling.' },
    ],
    activities: [
      { id: 'act1', title: 'User research basics', progress: 60, source: 'you', paused: false },
      { id: 'act2', title: 'Career story draft', progress: 60, source: 'mentor', paused: false },
    ],
    savedLearning: [],
    mentorMentees: [
      { id: 'mm-alex', displayName: 'Alex', initials: 'A', status: 'requested', request: { message: 'Hi Neha, I am applying for product design roles and would value a review of my portfolio structure.', goal: 'Portfolio review for product design roles', format: 'Online, about once a fortnight', received: at(-2) }, shared: [{ label: 'Name and chosen goal', value: 'Alex · Portfolio review for product design roles' }, { label: 'Skills and interests', value: 'User research, Figma, accessibility' }, { label: 'Ways of working Alex prefers', value: 'Written agenda beforehand; short breaks' }], learningGoal: 'Portfolio ready for applications by February' },
      { id: 'mm-sam', displayName: 'Sam', initials: 'S', status: 'active', shared: [{ label: 'Goal', value: 'Career roadmap' }, { label: 'Skills and interests', value: 'Service design, research' }], learningGoal: 'Present a case study' },
      { id: 'mm-jordan', displayName: 'Jordan', initials: 'J', status: 'active', shared: [{ label: 'Goal', value: 'CV and interviews' }], learningGoal: 'Practise interview answers' },
    ],
    plan: [
      { id: 'p1', title: 'Choose three case studies', owner: 'Together', due: at(22), done: false },
      { id: 'p2', title: 'Draft case study outlines', owner: 'Alex', due: at(43), done: false },
      { id: 'p3', title: 'Portfolio review session', owner: 'Together', due: at(57), done: false },
    ],
    tasks: [
      { id: 't-sam', menteeId: 'mm-sam', title: 'Outline one case study', instructions: 'Write five short bullet points: problem, your role, process, outcome and what you learned.', due: at(5), status: 'submitted', submission: 'Five short bullet points about one project.', note: 'I focused on the research process. I am not sure the outcome is clear.' },
    ],
    notifications: [
      { id: 'n1', role: 'mentee', text: 'Your session with Priya Menon (sample) starts in 2 days.', at: at(0), read: false, href: '/mentee/mentors/sessions/s1' },
      { id: 'n2', role: 'mentee', text: 'Sample Organisation invited you to an interview (sample).', at: at(-1), read: false, href: '/mentee/growth/applications/a2' },
      { id: 'n3', role: 'mentor', text: 'New mentorship request from Alex (sample).', at: at(-2), read: false, href: '/mentor/requests/mm-alex' },
      { id: 'n4', role: 'partner', text: '3 new applicants for Content Strategist (sample).', at: at(-1), read: false, href: '/partner/opportunities/o7/applicants' },
    ],
    prefs: { textSize: 'default', reduceMotion: false, lineSpacing: 'default', underlineLinks: false },
    org: { name: 'Mindful Media', contact: 'Riya Sharma', about: 'A small media organisation telling community stories (sample).', location: 'Remote-first, Bengaluru hub (sample)', supports: ['Interview questions shared in advance', 'Written onboarding plan', 'Flexible start times'] },
    mentorSettings: { availability: ['Weekends'], formats: ['Video call'], capacity: 3, acceptingRequests: true, bio: 'Leads research projects and helps newer researchers plan studies.' },
    programmes: [
      { id: 'pg1', title: 'Mentoring neurodivergent early-career talent', meta: '4 short modules · self-paced', status: 'In progress' },
      { id: 'pg2', title: 'Giving clear written feedback', meta: '3 modules · about 30 min each', status: 'Not started' },
      { id: 'pg3', title: 'Planning accessible sessions', meta: '2 modules · self-paced', status: 'Completed' },
    ],
  };
}

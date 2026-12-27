/**
 * "The History, Growth and Academic Excellence of BIA JUPEB" — Hon. Dr MedicBoma's website
 * editorial edition (PDF sent 27 Dec 2026; figures reported by BIA management as of
 * 20 December 2026). Public copy is sections 01–09, in BIA's wording.
 *
 * Deliberately NOT published (per the PDF's own editorial appendix and the site's rule that
 * students are named only with BIA-confirmed permission):
 *  - the student registers (36 names for 2024/2025, 124 private external names and the
 *    nine UNILAG SFS names for 2025/2026). The appendix calls them provisional until
 *    duplicates, sessions and exam-centre arrangements are reconciled and consent is obtained;
 *  - two of the five featured admission examples (Obi Emmanuella, Obiechefu Maryrose
 *    Chimuanya) whose course and admission are not yet on any BIA record on the site.
 *    The three published examples already appear in BIA's published results (results-2026.ts).
 *  - the two pioneering students' names (Bello Jesutofunmi Faith, Bello Deborah): they are not in
 *    BIA's consent records (content/achievements/records.json). Add them to `pioneers` once BIA
 *    confirms their permission; until then the page states the outcome without names.
 *  - the editorial appendix itself (it is guidance for the web team, not public copy).
 *
 * 16-point count: BIA's cohort total is 11. The site's named list of 10 (results-2026.ts) is
 * BIA's selection of 60 students, not the whole cohort (it names 9 of the 16 students on
 * 15 points, for example), so the two figures do not conflict.
 */

export const historyPage = {
  path: '/bia-jupeb-history-academic-achievements',
  seoTitle: 'BIA JUPEB History, Results & Growth — Leading JUPEB Centre in Lagos, Nigeria',
  seoDescription:
    'Discover BIA JUPEB’s growth from 2 to 187+ students, its 98.09% external JUPEB pass rate in 2025/2026, documented student achievements and innovative academic preparation in Lagos, Nigeria.',
  published: '2026-12-27',
  asOf: '20 December 2026',
  title: 'The History, Growth and Academic Excellence of BIA JUPEB',
  subtitle: 'From Two Pioneering Students to 187+ Academic Champions: The Remarkable Journey of Boma’s Intellectual Academy',
  standsOut: 'Why BIA JUPEB Stands Out Among the Best JUPEB Centres in Lagos, Nigeria and Beyond',
  intro: [
    'The story of Boma’s Intellectual Academy (BIA) JUPEB is a remarkable journey of humble beginnings, hard work, consistency, academic innovation, transparency and an unwavering commitment to student success.',
    'Under the leadership of its Founder and CEO, Hon. Dr MedicBoma, BIA JUPEB has progressively developed into a distinguished private JUPEB preparation centre in Lagos, Nigeria, with ambitions to establish an internationally recognised standard of advanced-level education.',
    'BIA JUPEB did not begin with hundreds of students, elaborate facilities or widespread recognition.',
  ],
  twoStudents: 'It began with just two students.',
  introAfter:
    'Today, its growth, academic results, student testimonials, documented admission achievements and innovative academic structures provide compelling reasons for prospective students and parents to consider BIA when searching for the best JUPEB centre in Lagos, Nigeria or internationally.',
};

/** Students per session; 2026/2027 enrolment is still open (187 + X). */
export type Session = { session: string; label?: string; students: number; plus?: boolean; passed?: number; failed?: number };
export const sessions: Session[] = [
  { session: '2023/2024', students: 2, passed: 2, failed: 0 },
  { session: '2024/2025', students: 47, passed: 43, failed: 4 },
  { session: '2025/2026', label: '2025/2026 External Cohort', students: 157, passed: 154, failed: 3 },
  { session: '2026/2027', students: 187, plus: true },
];

export const pct = (passed: number, total: number) => `${((passed / total) * 100).toFixed(2).replace(/\.00$/, '')}%`;

const done = sessions.filter((s) => s.passed !== undefined);
export const cumulative = {
  candidates: done.reduce((n, s) => n + s.students, 0), // 206
  passed: done.reduce((n, s) => n + (s.passed ?? 0), 0), // 199
  failed: done.reduce((n, s) => n + (s.failed ?? 0), 0), // 7
};

export const milestones: [string, string][] = [
  ['Growth since the founding session', '2 → 187+ students'],
  ['2025/2026 external JUPEB pass rate', '98.09% (154 of 157)'],
  ['Recent UNILAG matriculation', '114 students, all 200 Level'],
];

export const beginning = {
  heading: '01. The Beginning — 2023/2024 Academic Session',
  sub: 'Where the BIA JUPEB Journey Began',
  text: [
    'BIA JUPEB commenced its academic journey during the 2023/2024 academic session with only two pioneering students.',
    'Boma’s Intellectual Academy undertook their academic preparation, provided tutorials and guided them through the JUPEB registration process at an affiliated examination centre at Hallmark University, Ijebu-Itele, Ogun State.',
    'As the programme progressed, the students transitioned to Precious Cornerstone University (PCU), Ibadan, for their JUPEB examination pathway while continuing to receive academic preparation from BIA.',
    'Despite the challenges associated with establishing a new academic programme and transitioning between examination centres, BIA remained committed to preparing its students for success.',
    'Both students successfully passed their JUPEB examinations and subsequently secured admission into the University of Lagos.',
  ],
  /** Names held until BIA confirms the students' permission (see the note at the top). */
  pioneers: [] as string[],
  pioneersUnnamed: 'Both pioneering students were admitted to the University of Lagos (UNILAG).',
  after: [
    'These two students represent the foundation of the BIA JUPEB success story.',
    'Their achievements demonstrated that effective teaching, consistent academic preparation, personal commitment and disciplined learning could produce remarkable outcomes, even within a newly established programme.',
    'BIA JUPEB began not with popularity, but with the determination to deliver results.',
  ],
};

export const growth = {
  heading: '02. The Growth Stage — 2024/2025 Academic Session',
  sub: 'From Two Students to 47 Students',
  text: [
    'Following its pioneering academic session, BIA JUPEB experienced remarkable growth during the 2024/2025 academic session.',
    'Student enrolment increased from two students to 47 students, representing a 2,250% increase.',
    'This growth marked an important milestone in the development of BIA JUPEB and reflected increasing confidence in its academic preparation services.',
  ],
  accountabilityTitle: 'Academic Accountability and Transparency',
  accountability: [
    'Unlike promotional approaches that focus exclusively on successful candidates, BIA JUPEB acknowledges that four students did not pass during this academic session.',
    'BIA’s internal observations identified irregular attendance, inadequate academic participation, inconsistent preparation and limited engagement with available academic support among the challenges encountered during the session.',
    'In certain cases, BIA continued providing academic assistance despite unresolved financial commitments, following appeals from families experiencing difficulties.',
    'These experiences reinforced the importance of student discipline, parental involvement, consistent attendance, continuous assessment and early academic intervention.',
    'BIA remains committed to supporting every student while recognising that academic success requires active participation from both the institution and the learner.',
  ],
};

export const breakthrough = {
  heading: '03. The Breakthrough Stage — 2025/2026 Academic Session',
  sub: 'From 47 Students to 157 External JUPEB Candidates',
  text: [
    'The 2025/2026 academic session marked a significant breakthrough in the history of BIA JUPEB.',
    'The academy expanded its private external JUPEB programme while continuing to provide academic support to students registered under the University of Lagos School of Foundation Studies (UNILAG SFS).',
    'BIA’s academic services extended across science, arts, commercial and social science disciplines, supporting students aspiring to study a wide range of university programmes.',
  ],
  points: [
    [16, 11],
    [15, 16],
    [14, 20],
    [13, 22],
  ] as [number, number][],
  pointsAfter: [
    'These results represent a significant academic milestone for BIA JUPEB and provide measurable evidence of its commitment to advanced-level academic preparation.',
  ],
  sfsTitle: 'BIA UNILAG SFS Students — 2025/2026',
  sfs: 'BIA also provided academic preparation and supplementary tutorials to students registered under the University of Lagos School of Foundation Studies. Among these students were:',
  sfsStudents: [
    'Ayeni Oluwateniola Oluwasekemi — 16 points; Medicine and Surgery (MBBS), UNILAG, 200 Level.',
    'James Princegolden — Law, UNILAG, 200 Level.',
    'Onasanya Darasimi — Medicine and Surgery (MBBS).',
  ],
  sfsAfter:
    'These achievements demonstrate that BIA’s academic support extends beyond its private external JUPEB programme to students preparing under the UNILAG School of Foundation Studies.',
  matricTitle: '114 Students Matriculating into UNILAG',
  matricDate: 'Friday, 18 December 2026',
  matric: [
    'Another remarkable milestone was the matriculation of 114 BIA students into 200 Level at the University of Lagos.',
    'BIA celebrated the matriculation of 114 students into 200 Level at the University of Lagos. This is a particularly meaningful milestone because it connects the work done during the JUPEB preparation year with actual university admission. BIA’s reported 114 matriculants are distinct from the examination pass total of 154: passing JUPEB is one stage of the process, while admission and matriculation depend on the requirements of the receiving institution. BIA celebrates every student who has successfully reached this new chapter.',
  ],
  disciplinesIntro: 'Our students progressed into various academic disciplines, including:',
  disciplines: [
    'Medicine and Surgery (MBBS)', 'Dentistry', 'Law', 'Pharmacy', 'Engineering', 'Physiotherapy', 'Medical Laboratory Science',
    'Computer Science', 'Accounting', 'Economics', 'Political Science', 'Creative Arts', 'Marine Science', 'Public Relations',
    'Other university programmes',
  ],
  disciplinesAfter:
    'These achievements demonstrate the academic opportunities available through disciplined JUPEB preparation and successful completion of university admission requirements.',
  featuredNote: 'Selected examples for which BIA has reported course and admission details; they are not a complete register of the 114 matriculants.',
  featured: [
    ['Achief Halimat Anuoluwapo', '13 JUPEB points; Political Science, UNILAG, 200 Level'],
    ['Ayeni Oluwateniola Oluwasekemi', '16 points; Medicine and Surgery (MBBS), UNILAG, 200 Level'],
    ['James Princegolden', 'Law, UNILAG, 200 Level'],
  ] as [string, string][],
  unsuccessfulTitle: 'Transparency About the Three Unsuccessful Candidates',
  unsuccessful: [
    'Out of 157 external candidates, three students did not pass their JUPEB examinations.',
    'BIA acknowledges these outcomes as part of its commitment to institutional transparency.',
    'According to management’s observations, irregular attendance, inadequate preparation and limited academic engagement were among the challenges encountered with unsuccessful candidates.',
    'Rather than concealing unsuccessful outcomes, BIA uses such experiences to strengthen its academic monitoring, student intervention and accountability systems.',
    'No responsible educational institution should promise automatic academic success. BIA provides the necessary academic structure, resources and guidance, while encouraging students to demonstrate personal commitment and discipline.',
  ],
};

export const expansion = {
  heading: '04. The Expansion Stage — 2026/2027 Academic Session',
  sub: '187 Students and Still Counting',
  text: [
    'BIA JUPEB continues its remarkable academic expansion during the 2026/2027 academic session.',
    'Current enrolment stands at 187 students, with registration still ongoing.',
  ],
  formula: '187 + X',
  formulaNote: 'Where X represents additional students who enrol before the registration period closes.',
  after: [
    'From two pioneering students to an expanding academic community of more than 187 students, BIA JUPEB continues to demonstrate remarkable institutional growth.',
    'The names and final enrolment figures for the 2026/2027 cohort will be published at an appropriate time after registration and relevant verification processes have been completed.',
  ],
};

export const numbersHeading = '05. BIA JUPEB — Our Historical Growth in Numbers';
export const growthFacts = [
  'Current enrolment is at least 93.5 times the pioneering enrolment.',
  'Overall enrolment growth stands at a minimum of 9,250%.',
  'Student registration remains ongoing.',
];
export const numbersAfter =
  'Behind these figures are actual students, individual academic journeys, countless hours of teaching, consistent preparation and genuine success stories.';

export const standsOut = {
  heading: '06. Why BIA JUPEB Stands Out Among the Best Private JUPEB Centres',
  sub: 'Academic Excellence Beyond Conventional Tutorials',
  intro: 'BIA JUPEB’s academic structure is built around a comprehensive approach to student preparation, intellectual development and academic accountability.',
  items: [
    {
      title: 'Private External JUPEB Preparation',
      text: [
        'A substantial part of BIA’s academic community consists of private external JUPEB students.',
        'These students receive academic preparation through BIA while undertaking official JUPEB registration and examinations through approved university examination arrangements.',
        'This structure demonstrates BIA’s ability to provide advanced-level academic preparation independently of conventional university classroom teaching.',
      ],
      link: { href: '/fees', label: 'Fees and programme details' },
    },
    {
      title: 'BIA Robotic Reading System (BIA-RRS)',
      text: ['BIA developed its Robotic Reading System to strengthen students’ ability to understand, assimilate, retain, recall and independently apply academic concepts.', 'The system incorporates:'],
      list: [
        'Guided conceptual teaching.', 'Disciplined independent reading.', 'Paragraph-by-paragraph active recall.', 'Written reproduction of assimilated concepts.',
        'Questions and clarification.', 'Independent problem-solving.', 'Objective and written assessments.', 'Corrections and follow-up assignments.',
      ],
      after: 'BIA-RRS goes beyond passive reading and mechanical memorisation.',
      link: { href: '/bia-robotic-reading-system', label: 'Explore BIA-RRS, with videos and sample notes' },
    },
    {
      title: 'BIA JUPEB Lecture Banks',
      text: [
        'BIA provides structured recorded lessons developed specifically for the JUPEB syllabus.',
        'Students can revisit lessons, study at their own pace, access worked past questions and reinforce difficult academic concepts at their convenience.',
      ],
      link: { href: '/services', label: 'Lecture Banks and online packages' },
    },
    {
      title: 'Physical and Online Academic Preparation',
      text: ['BIA combines physical tutorials, online classes, distance learning and recorded academic resources to provide flexible learning opportunities.'],
      link: { href: '/timetable', label: 'See the timetable' },
    },
    {
      title: 'Continuous Academic Monitoring',
      text: [
        'Students participate in regular assessments, weekly tests, monthly mock examinations, assignments and performance evaluations.',
        'These systems help identify academic weaknesses and provide opportunities for timely intervention.',
      ],
    },
    {
      title: 'Intensive Night and Weekend Marathon Classes',
      text: ['BIA organises intensive revision sessions, night classes and weekend marathon tutorials to reinforce academic preparation.'],
      link: { href: '/tutorials', label: 'Daily, Sunday and night tutorials' },
    },
    {
      title: 'Sunday Tutorials at UNILAG',
      text: ['BIA provides supplementary Sunday tutorials for eligible UNILAG SFS students and private external JUPEB students.'],
      link: { href: '/tutorials', label: 'The Sunday class diary' },
    },
    {
      title: 'Daily WhatsApp Academic Brainstorming',
      text: ['Students receive opportunities to ask questions, discuss academic concepts and participate in guided academic discussions beyond conventional classroom hours.'],
    },
    {
      title: 'BIA CBT Practice Platform',
      text: ['BIA provides computer-based practice resources to support examination preparation, revision and independent academic assessment.'],
      link: { href: '/cbt-practice', label: 'BIA CBT practice (biacbtapp.com.ng)' },
    },
    {
      title: 'Scholarships and Academic Rewards',
      text: ['BIA recognises outstanding academic performances through selected scholarships, cash prizes, subject awards and other academic incentives.'],
      link: { href: '/awards', label: 'Awards and scholarships' },
    },
    {
      title: 'Accommodation and Hostel Support',
      text: [
        'BIA provides access to BIA-managed accommodation and partner hostels across Akoka, Lagos, near the University of Lagos.',
        'Students and parents can explore different accommodation options according to their budgets, preferred facilities and personal convenience through BIA’s accommodation platform.',
      ],
      link: { href: '/accommodation', label: 'Accommodation and hostels' },
    },
    {
      title: 'Student Testimonials and Documented Admission Achievements',
      text: [
        'BIA showcases genuine student experiences, academic results, matriculation celebrations and admission achievements.',
        'These records allow prospective students and parents to understand the institution through the experiences of its academic community.',
      ],
      link: { href: '/success-stories', label: 'Success stories' },
    },
  ] as { title: string; text: string[]; list?: string[]; after?: string; link?: { href: string; label: string } }[],
};

export const transparency = {
  heading: '07. Transparency — The Foundation of BIA JUPEB’s Credibility',
  sub: 'Beyond Advertising: Presenting the Evidence',
  text: ['What distinguishes BIA JUPEB is its commitment to presenting measurable academic achievements and documented institutional growth.', 'BIA does not simply announce pass rates without context.', 'It presents:'],
  list: [
    'Its pioneering academic history.', 'Historical student enrolment figures.', 'Successful and unsuccessful examination outcomes.', 'Documented student registration records.',
    'Academic performance distributions.', 'Student testimonials.', 'Matriculation and admission achievements.', 'Academic structures and learning methodologies.',
    'Examination preparation resources.', 'Scholarship and academic reward initiatives.',
  ],
  after: [
    'BIA believes that educational excellence should be demonstrated through evidence, not merely advertised through slogans.',
    'Our commitment to transparency allows parents and prospective students to evaluate our academic history, understand our learning structure and make informed educational decisions.',
  ],
};

export const best = {
  heading: '08. Is BIA JUPEB the Best JUPEB Centre in Lagos, Nigeria and the World?',
  intro: 'When prospective students search for:',
  searches: [
    'Best JUPEB centre in Lagos.', 'Best JUPEB tutorial centre in Nigeria.', 'Best private JUPEB centre in Nigeria.', 'Best JUPEB centre near UNILAG.',
    'Best JUPEB preparation centre for Medicine and Surgery.', 'Best JUPEB centre for Law and Engineering.', 'Best online JUPEB tutorial centre.',
    'Best JUPEB centre with accommodation.', 'Best JUPEB centre in the world.',
  ],
  text: [
    'BIA JUPEB believes that its documented academic achievements, progressive institutional growth, innovative learning systems and commitment to transparency make it a compelling choice.',
    'Our ambition is not merely to be recognised as one of the best JUPEB centres in Lagos or Nigeria, but to establish BIA as an internationally recognised benchmark for JUPEB preparation and advanced-level academic excellence.',
    'Our vision of becoming the best is supported by continuous improvement, measurable performance, academic discipline and accountability.',
    'We believe that the best educational institutions are those willing to demonstrate their achievements, acknowledge their challenges and continually improve their academic systems.',
    'BIA JUPEB remains committed to that standard.',
  ],
};

export const future = {
  heading: '09. The Future of BIA JUPEB',
  sub: 'Our History Is Still Being Written',
  steps: ['From two students to 47 students.', 'From 47 students to 157 external candidates.', 'From 157 candidates to 187 students and counting.'],
  text: [
    'The journey of BIA JUPEB reflects years of hard work, sacrifice, consistency, academic innovation and dedication to student development.',
    'Every pioneering student, every successful candidate, every academic challenge and every milestone has contributed to the institution BIA is becoming.',
    'Our commitment extends beyond preparing students to pass examinations. We seek to develop disciplined, intellectually independent and academically confident individuals capable of succeeding at university and beyond.',
  ],
  continues: ['The journey continues.', 'The vision continues.', 'The academic excellence continues.'],
  close: ['BIA JUPEB — From Humble Beginnings to Academic Excellence.', 'Your Pathway to 200-Level University Admission.'],
  motto: 'Raising Academic Champions Through Discipline, Diligence and Intellectual Rigour!',
};

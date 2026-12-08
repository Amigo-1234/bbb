/**
 * BIA Robotic Reading System (BIA-RRS) — An Integrated Mastery-Learning Methodology, Version 2.4.
 * Sources: Hon. Dr MedicBoma's website write-up (7 Dec 2026), "BIA_RRS_Official_Methodology_V2_4.pdf"
 * and the "BIA-RRS SEO Guide" (Dec 2026). Wording follows BIA's own text; nothing is added.
 * The write-up's own caveat is kept: effectiveness is still being evaluated.
 */

export const rrs = {
  name: 'BIA Robotic Reading System',
  short: 'BIA-RRS',
  subtitle: 'An Integrated Mastery-Learning Methodology',
  version: '2.4',
  published: '2026-12-01',
  author: 'Hon. Dr MedicBoma',
  authorRole: 'Founder/CEO, Boma’s Intellectual Academy (BIA)',
  motto: ['Read', 'Understand', 'Recall', 'Apply', 'Master'],
  path: '/bia-robotic-reading-system',
  pdf: '/downloads/BIA-RRS-Official-Methodology-v2.4.pdf',
  pdfLabel: 'Download Official BIA-RRS Methodology',
  pdfSize: '2.8 MB',
  seoTitle: 'BIA-RRS – Mastery Learning by Hon. Dr MedicBoma',
  seoDescription:
    'Discover BIA-RRS, a systematic mastery-learning methodology developed by Hon. Dr MedicBoma for focused reading, active recall and independent learning.',
  keywords: ['BIA-RRS', 'BIA Robotic Reading System', 'Hon. Dr MedicBoma', 'mastery learning', 'robotic reading', 'active recall'],
  definition:
    'The BIA Robotic Reading System (BIA-RRS) is a structured, systematic, instructor-guided and self-directed mastery-learning methodology developed by Hon. Dr MedicBoma to enhance concentration, conceptual understanding, knowledge retention, active recall, practical application and independent learning.',
  closing: 'Don’t just read to finish. Read to understand, recall, apply and master.',
};

export const whatIs = [
  'The methodology integrates advance learning preparation, structured summarisation, conceptual instruction, intensive timed reading, active recall, verification, reflection, assessment, corrective feedback and continuous repetition.',
  'Rather than emphasising the number of hours spent reading, BIA-RRS focuses on the quality, effectiveness and measurable outcomes of learning.',
];

export const philosophy =
  'Its fundamental philosophy is to enable learners to understand what they read, remember what they understand and effectively apply what they remember.';

export const whyRobotic = [
  'The term “Robotic” represents the systematic, disciplined, timed, consistent and distraction-free execution of the learning process.',
  'It does not imply mechanical memorisation, excessive rigidity or cramming without understanding. Instead, it encourages learners to develop deliberate concentration, intellectual discipline and effective learning habits.',
];

export const features = [
  ['Advance Learning Preparation', 'Learning materials are prepared at least two days before instructor-guided mastery sessions, preferably three to six days in advance.'],
  ['Advanced Learning Notes (ALN)', 'Comprehensive, concise and syllabus-aligned learning materials containing essential concepts, definitions, formulas, principles, diagrams and worked examples.'],
  ['Advance Conceptual Instruction', 'Online or physical tutorials conducted before the scheduled mastery session.'],
  ['Independent Summarisation', 'Learners are encouraged to prepare personal summaries and explain concepts in their own words.'],
  ['Intensive Robotic Reading', 'Twenty minutes of focused, uninterrupted and stopwatch-controlled reading.'],
  ['Active Recall, Verification and Reflection', 'Learners independently retrieve information, verify their understanding and identify areas of weakness.'],
  ['Assessment and Application', 'Learners demonstrate their understanding through relevant questions and practical exercises.'],
  ['Correction and Continuous Mastery', 'Identified weaknesses are addressed through corrective feedback, independent repetition and reassessment.'],
] as const;

/** The ten interconnected stages of the Continuous Mastery Learning Cycle. */
export const cycle = [
  'Topic Selection',
  'Advanced Learning Preparation',
  'Advance Teaching',
  'Preliminary Study',
  'Conceptual Reinforcement',
  'Intensive Robotic Reading',
  'Active Recall, Verification and Reflection',
  'Assessment and Application',
  'Correction and Mastery',
  'Repetition and Retention',
];

export const cycleNote =
  'These stages form a continuous learning cycle designed to promote meaningful understanding, effective knowledge retrieval and long-term retention.';

export const modes = [
  {
    title: 'Instructor-Guided BIA-RRS',
    text: [
      'This mode is designed for teachers, tutors, lecturers, instructors and educational institutions.',
      'Instructors prepare structured learning materials, provide advance conceptual explanations, supervise mastery sessions, conduct assessments and provide corrective feedback.',
    ],
  },
  {
    title: 'Independent BIA-RRS',
    text: [
      'This mode empowers students and independent learners to implement the methodology without direct supervision.',
      'Learners select their topics, prepare personal summaries, engage in intensive robotic reading, practise active recall, assess their understanding and correct identified weaknesses.',
    ],
  },
];

export const modesGoal =
  'The ultimate objective is to develop learners who can independently organise, regulate and evaluate their own learning.';

/** The recommended 60-minute mastery session. `n` drives the colour of each block. */
export const session = [
  { n: '1', title: 'Conceptual Reinforcement', short: 'Reinforce', minutes: 10 },
  { n: '2', title: 'Intensive Robotic Reading', short: 'Robotic reading', minutes: 20 },
  { n: '3', title: 'Active Recall, Verification and Reflection', short: 'Recall & verify', minutes: 10 },
  { n: '4', title: 'Assessment and Application', short: 'Assess & apply', minutes: 15 },
  { n: '5', title: 'Correction and Feedback', short: 'Correct', minutes: 5 },
] as const;

export const totalMinutes = session.reduce((n, s) => n + s.minutes, 0);

export const sessionNote =
  'Advance preparation and extensive conceptual instruction take place before the mastery session.';

/** Details from the Official Methodology (PDF). */
export const recallSteps = ['Close', 'Recall', 'Reproduce', 'Verify', 'Reflect', 'Recall again'];
export const readingRule = 'Natural movements, page turning, writing and comfortable posture are permitted.';
export const retention = ['Same day', 'After 24 hours', 'After 48–72 hours', 'After 7 days', 'In subsequent weeks'];
export const masteryRule = 'Completing a reading session does not automatically establish mastery. Mastery must be demonstrated.';

export const audience = [
  'Primary and secondary school students.',
  'JAMB, WAEC and NECO candidates.',
  'JUPEB, IJMB and Cambridge A-Level students.',
  'University undergraduates and postgraduate students.',
  'Teachers, tutors, lecturers and educational institutions.',
  'Professional examination candidates.',
  'Independent and lifelong learners.',
];

export const foundation = [
  'BIA-RRS integrates established educational principles, including mastery learning, retrieval practice, flipped classroom instruction, generative learning, metacognition, formative assessment, spaced practice and self-regulated learning.',
  'Its distinctive contribution is the integration of these principles into a unified, systematic, timed, repeatable and measurable learning framework.',
  'The effectiveness of the methodology will continue to be evaluated through documented implementation, academic assessments, knowledge-retention measurements and educational research.',
];

export const vision = [
  'To develop a generation of disciplined, focused, intellectually independent and academically competent learners who possess the ability to acquire, understand, retain, recall and apply knowledge effectively.',
  'BIA-RRS is founded on the belief that education should not merely provide learners with information but should also equip them with the skills required to learn independently throughout their lives.',
];

export const download = [
  'Explore the comprehensive BIA-RRS Official Methodology and Implementation Guide — Version 2.4, containing the complete learning framework, operational guidelines, practical academic examples, mastery-learning cycle and institutional implementation strategies.',
  'The publication serves as a reference for students, educators, academic institutions, researchers and independent learners interested in implementing the methodology.',
];

export const developer = [
  'Hon. Dr MedicBoma, Founder/CEO of Boma’s Intellectual Academy (BIA), developed the BIA Robotic Reading System as part of his commitment to educational innovation, academic excellence, intellectual development and independent learning.',
  'Through BIA-RRS, he seeks to promote a structured approach to learning that extends beyond conventional reading and examination preparation towards sustainable academic mastery.',
];

/** BIA's own schedule, from the Official Methodology appendix. */
export const atBia = {
  when: 'Wednesdays, 2–6 pm',
  from: '9 December 2026',
  coordinator: 'Abolade Victor, Academic Director',
};

/**
 * Campaign landing page /rrs (Palladium Innovations' brief, Dec 2026): one screen, no menu,
 * header or footer, one call to action. The invite link must come from BIA — never guessed.
 */
export const rrsLanding = {
  whatsappGroup: '',
  ctaLabel: 'Join the BIA-RRS WhatsApp group',
  summary:
    'A 60-minute mastery session: reinforce the concept, read for 20 focused minutes, recall and verify without notes, then assess, apply and correct.',
};

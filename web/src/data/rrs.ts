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
  pronunciation: 'BEE-arz',
  pronunciationNote: 'Say it smoothly as one word, with the stress on BEE.',
  seoTitle: 'BIA-RRS – Mastery Learning by Hon. Dr MedicBoma',
  seoDescription:
    'Discover BIA-RRS, a systematic mastery-learning methodology developed by Hon. Dr MedicBoma for focused reading, active recall and independent learning.',
  keywords: ['BIA-RRS', 'BIA Robotic Reading System', 'Hon. Dr MedicBoma', 'mastery learning', 'robotic reading', 'active recall', 'mini active recall', 'intensive reading', 'JUPEB study method', 'BEE-arz'],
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

/**
 * "BIA Robotic Reading System (BIA-RRS) in Practice" — Hon. Dr MedicBoma's classroom routine
 * (WhatsApp text and two-page PDF, 10 Dec 2026), with the first JUPEB session's video.
 */
export const practice = {
  title: 'BIA Robotic Reading System (BIA-RRS) in Practice',
  pdf: '/downloads/BIA-RRS-in-Practice.pdf',
  pdfSize: '91 KB',
  intro: [
    'The BIA Robotic Reading System (BIA-RRS) is a structured study method that combines focused reading, active recall, clarification, and practice. At the centre of the method is mini active recall. After reading one paragraph, key point, or formula, the learner looks away and explains it silently in their own words. This helps them identify what they understand and what they still need to clarify.',
  ],
  minimum:
    'The proposed minimum for intensive reading is 20 minutes. The reading period can be extended to suit the scope and difficulty of the topic. In our JUPEB classroom session, students spent 45 minutes on this stage. The 20-minute minimum applies to the intensive reading stage itself. It is followed by clarification, written recall, assessment, and an assignment.',
  steps: [
    {
      title: 'Prepare the notes and demonstrate the method',
      text: [
        'Choose a topic and prepare a concise summary of its key points. Include worked examples, diagrams, or formulas wherever they help explain the material. For formulas, show what the symbols mean, when the formula applies, and how to use it.',
        'In our classroom session, we spent 10–15 minutes introducing the concepts and demonstrating mini active recall. Students used printed or handwritten notes so they could switch off their phones during the reading period.',
      ],
    },
    {
      title: 'Practise intensive reading with mini active recall',
      text: ['The learner repeats this routine throughout the reading period:'],
      routine: [
        ['Read one point silently.', 'Focus on a single paragraph, definition, principle, or formula.'],
        ['Look away and explain it from memory.', 'Ask yourself, “What does this mean?” Explain the idea silently in your own words. For a formula, recall what it calculates and when to use it.'],
        ['Check and correct.', 'Look back at the notes, then try again if you missed something.'],
        ['Jot down questions and continue.', 'If a point is still unclear, write down a specific question to revisit after the timer ends.'],
      ],
      after: 'If your mind wanders, return to the last point you understood and repeat the routine from there.',
    },
    {
      title: 'Clarify questions immediately after reading',
      text: [
        'When the reading period ends, students raise the questions they wrote down. During our classroom session, Hon. Dr MedicBoma addressed each question the students asked. Learners can also use Google or an AI tool at this stage to research specific points they found difficult. After getting an explanation, they can check their understanding by restating the idea in their own words.',
      ],
    },
    {
      title: 'Write a summary from memory for 5–10 minutes',
      text: [
        'After clarification, students close their notes and independently write what they understood. They can include key ideas, formulas, examples, or diagrams they remember. This is general active recall. Students bring together the ideas from the whole section they studied.',
        'The instructor marks the summaries, points out omissions or misunderstandings, and explains the corrections. Learners studying independently can compare their written summary with their original notes after the timer ends.',
      ],
    },
    {
      title: 'Apply what was learnt through a quiz and an assignment',
      text: [
        'Students answer multiple-choice questions on the selected topic to check their understanding and ability to apply it. A follow-up assignment gives them another opportunity to use what they learnt independently.',
      ],
    },
  ],
  example: {
    title: 'Example from JUPEB Physics',
    text: 'In our JUPEB Physics session, for example, a student could read about distance and displacement, look away and explain each term, then write down why a change of direction was confusing. After clarification, the student could reconstruct the distinction in their written summary and apply it to a new problem in the quiz or assignment.',
  },
  video: {
    src: '/media/bia-rrs-in-action.mp4',
    /** Stable thumbnail URL for search engines (the page itself shows an optimised WebP). */
    poster: '/media/bia-rrs-in-action.jpg',
    width: 720,
    height: 1280,
    seconds: 48,
    size: '9.5 MB',
    uploaded: '2026-12-10',
    title: 'The BIA Robotic Reading System (BIA-RRS) in action',
    onScreen: '45 minutes. Phones off. How much can you explain from memory?',
    description:
      'BIA JUPEB students during a 45-minute intensive reading session with phones off, using the BIA Robotic Reading System (BIA-RRS) at Boma’s Intellectual Academy.',
  },
};

/**
 * Subgroup 6 of BIA's website-content community (17 Dec 2026): four classroom videos, each with
 * Hon. Dr MedicBoma's own post text, used word for word. The "in action" post was cut off in the
 * copy we received ("Watch the video to see how BIA JUPEB brings focuse…"), so that last
 * sentence is left out rather than guessed. Recording dates are from the original files;
 * published copies have all metadata (including location) removed.
 */
export type RrsVideo = {
  id: string;
  title: string;
  /** Short line shown under the video and used as the video description. */
  caption: string;
  paragraphs: string[];
  parts?: { title: string; text: string }[];
  /** Whose words the text is. */
  voice: string;
  src: string;
  poster: string;
  width: number;
  height: number;
  seconds: number;
  size: string;
  recorded: string;
};

export const rrsVideos: RrsVideo[] = [
  {
    id: 'rrs-in-action',
    title: 'The BIA Robotic Reading System (BIA-RRS) in Action',
    caption: 'Introducing BIA-RRS: the Robotic Reading System in action in the BIA JUPEB classroom.',
    paragraphs: [
      'What happens during a BIA-RRS session? This video takes you inside the BIA JUPEB classroom, where students spend 80 minutes studying a topic, working through difficult points with their tutors, and showing what they understand in a written test.',
    ],
    parts: [
      {
        title: '45 minutes of focused RRS reading',
        text: 'Students put their phones away and study prepared JUPEB notes in silence. After each paragraph, they pause to recall the main idea in their own words and jot down anything they need help understanding.',
      },
      {
        title: '15 minutes of questions and answers',
        text: 'Immediately after the reading period, students bring their questions to the tutor. The tutor addresses unclear points, corrects misunderstandings and works through examples where needed.',
      },
      {
        title: '20 minutes of written assessment',
        text: 'Students complete an individual written test on the topic. Their answers show what they can explain or apply independently and help tutors identify what needs further practice.',
      },
    ],
    voice: 'BIA JUPEB',
    src: '/media/rrs/introducing-bia-rrs.mp4',
    poster: '/media/rrs/introducing-bia-rrs.jpg',
    width: 540,
    height: 960,
    seconds: 20,
    size: '2.6 MB',
    recorded: '2026-12-10',
  },
  {
    id: 'rrs-student-testimonials',
    title: 'BIA Robotic Reading System (BIA-RRS) Student Testimonials',
    caption: 'BIA JUPEB students share their experiences with the BIA Robotic Reading System (BIA-RRS).',
    paragraphs: [
      'What is it like to study with the BIA Robotic Reading System (BIA-RRS)? In this video, BIA JUPEB students share their first-hand experiences of the sessions and talk about what stood out to them.',
      'During a BIA-RRS session, students put their phones away and work through prepared JUPEB notes. After each paragraph, they pause to recall the main ideas in their own words and jot down anything they find unclear. Tutors address those questions immediately after the reading period. Students then write a short summary from memory, take a multiple-choice quiz and complete a follow-up assignment.',
      'This routine gives students a chance to check what they can explain on their own and get help with difficult topics before moving on. Watch the video to hear directly from the students taking part.',
    ],
    voice: 'BIA JUPEB',
    src: '/media/rrs/student-testimonials.mp4',
    poster: '/media/rrs/student-testimonials.jpg',
    width: 540,
    height: 960,
    seconds: 142,
    size: '11.7 MB',
    recorded: '2026-12-15',
  },
  {
    id: 'rrs-45-minutes',
    title: '45 minutes of BIA-RRS | No phones. No side talks.',
    caption: '45 minutes of BIA-RRS: no phones, no side talks.',
    paragraphs: [
      'During our 45-minute BIA Robotic Reading System session, students read paragraph by paragraph and paused to recall what they’d just learned.',
      'The room stayed quiet, but students could ask questions whenever they genuinely needed clarification. I moved around the classroom, helping them work through difficult points while everyone else kept reading.',
    ],
    voice: 'Hon. Dr MedicBoma',
    src: '/media/rrs/45-minutes-no-phones.mp4',
    poster: '/media/rrs/45-minutes-no-phones.jpg',
    width: 540,
    height: 960,
    seconds: 120,
    size: '10.9 MB',
    recorded: '2026-12-16',
  },
  {
    id: 'rrs-where-is-your-mind',
    title: 'Your eyes are on the book. Where is your mind?',
    caption: 'Your eyes are on the book. Where is your mind? Practising focus and active recall during BIA-RRS.',
    paragraphs: [
      'During BIA-RRS, I teach my JUPEB students to read with their minds. Put your phone away, cut out side talks, and give the paragraph in front of you your full attention.',
      'Even in a quiet room, your thoughts can wander. When you catch your mind drifting, gently bring it back to the page. Pause, reflect on what you’ve just read, then look away and try to explain it in your own words. If you’re still stuck, ask for clarification.',
      'That’s how we practise focus and active recall during our 45-minute BIA-RRS reading session.',
    ],
    voice: 'Hon. Dr MedicBoma',
    src: '/media/rrs/eyes-on-the-book.mp4',
    poster: '/media/rrs/eyes-on-the-book.jpg',
    width: 540,
    height: 960,
    seconds: 149,
    size: '11.7 MB',
    recorded: '2026-12-16',
  },
];

/**
 * Sample BIA-RRS notes Hon. Dr MedicBoma sent on 17 Dec 2026 "so as to check how the note will be".
 * PDFs are published as BIA sent them. The four Word files were converted to PDF with
 * their text unchanged, and the two handwritten notes were resampled to 150 dpi (17 MB and 24 MB
 * down to 2.5 MB and 3.6 MB). Credits are as printed on each note.
 */
export type RrsNote = {
  subject: string;
  code?: string;
  topic: string;
  inside: string;
  by: string;
  file: string;
  pages: number;
  size: string;
};

const notesDir = '/downloads/bia-rrs-notes';
export const rrsNotes: RrsNote[] = [
  { subject: 'Mathematics', code: 'MAT 001', topic: 'Indices', inside: '22 rules, each with a worked example (handwritten)', by: 'Hon. Dr MedicBoma, adapted from Sir Holly’s MAT001 notes', file: `${notesDir}/bia-rrs-mat001-indices.pdf`, pages: 6, size: '2.5 MB' },
  { subject: 'Physics', code: 'PHY 001', topic: 'Kinematics', inside: '13 key ideas with formulas, sketches and worked questions (handwritten)', by: 'Hon. Dr MedicBoma', file: `${notesDir}/bia-rrs-phy001-kinematics.pdf`, pages: 7, size: '3.6 MB' },
  { subject: 'Chemistry', topic: 'Ions and oxidation numbers', inside: 'Ions, cations and anions, 7 oxidation-number rules, worked examples and offhand recall', by: 'Hon. Dr MedicBoma', file: `${notesDir}/bia-rrs-chemistry-ions-and-oxidation-numbers.pdf`, pages: 6, size: '79 KB' },
  { subject: 'Biology', code: 'BIO 001', topic: 'The cell: 20 cell structures', inside: 'Cell theory, cell diagrams, 20 cell structures and offhand recall', by: 'Hon. Dr MedicBoma', file: `${notesDir}/bia-rrs-bio001-cell-structures.pdf`, pages: 8, size: '44 KB' },
  { subject: 'Economics', code: 'ECN 001', topic: 'Scarcity, choice and the production possibility curve', inside: 'Key terms, a worked schedule, 2 diagrams and 30 questions with answers', by: 'Boma’s Intellectual Academy', file: `${notesDir}/bia-rrs-ecn001-production-possibility-curve.pdf`, pages: 5, size: '209 KB' },
  { subject: 'Accounting', topic: 'Principle of double entry', inside: 'Rules of double entry with worked examples and 20 questions with answers', by: 'Mr Favour Williams', file: `${notesDir}/bia-rrs-accounting-double-entry.pdf`, pages: 4, size: '80 KB' },
  { subject: 'Business Studies', topic: 'Legal forms of business', inside: 'Each legal form of business explained, with 20 questions and answers', by: 'Mr Favour Williams', file: `${notesDir}/bia-rrs-business-legal-forms-of-business.pdf`, pages: 12, size: '133 KB' },
  { subject: 'Government', topic: 'Basic concepts and the state', inside: 'Key concepts of government and politics, the state, and 20 questions with answers', by: 'John Dee and Dominique, BIA Student Tutors', file: `${notesDir}/bia-rrs-government-the-state.pdf`, pages: 3, size: '62 KB' },
  { subject: 'Christian Religious Studies', code: 'CRS 001', topic: 'The reign of King Saul', inside: 'Key points from 1 Samuel 8–16 and 30 revision questions with answers', by: 'Dominique and John Dee, BIA Student Tutors', file: `${notesDir}/bia-rrs-crs001-reign-of-king-saul.pdf`, pages: 6, size: '38 KB' },
  { subject: 'Literature-in-English', topic: 'Dramatic literature', inside: 'Key points on drama and theatre and 30 revision questions with answers', by: 'Dominique and John Dee, BIA Student Tutors', file: `${notesDir}/bia-rrs-literature-dramatic-literature.pdf`, pages: 7, size: '41 KB' },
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

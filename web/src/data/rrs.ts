/**
 * BIA Robotic Reading System (BIA-RRS), Version 2.1.
 * Source: BIA's own deck "BIA_Robotic_Reading_System_V2_1.pptx" and Hon. Dr MedicBoma's WhatsApp
 * messages to the site owner (2 Dec 2026). Wording follows the deck; nothing is added.
 * The deck's own caveats are kept: authorship credit is not a patent claim, and no effectiveness
 * claims are made before evidence is collected.
 */

export const rrs = {
  name: 'BIA Robotic Reading System',
  short: 'BIA-RRS',
  version: '2.1',
  introduced: '2026-11-28',
  author: 'Hon. Dr MedicBoma',
  credit: 'Initiated and developed by Hon. Dr MedicBoma of BIA JUPEB.',
  definition:
    'The BIA Robotic Reading System is a structured, instructor-guided and distraction-free academic learning framework designed to develop conceptual understanding, concentration, independent reading discipline, active recall, long-term retention and academic mastery through guided preparation, intensive reading, assessment and continuous reinforcement.',
  motto: ['Understand with clarity.', 'Read with discipline.', 'Recall with confidence.', 'Master with excellence.'],
  principle:
    'Effective learning begins with effective planning. A well-prepared instructor produces a more purposeful learning experience.',
  closing: ['Understand before reading.', 'Read to remember.', 'Recall to retain.', 'Practise to master.'],
  foundation:
    'BIA-RRS combines guided instruction, focused reading, retrieval practice and feedback. Authorship credit is not a claim of patent or exclusive rights over these established methods.',
};

export const pillars = [
  { word: 'Understand', text: 'Guided conceptual preparation' },
  { word: 'Read', text: 'Disciplined independent study' },
  { word: 'Recall', text: 'Retrieve without notes' },
  { word: 'Master', text: 'Apply, correct and reinforce' },
];

export const why = [
  { title: 'Understand first', text: 'Reduce the risk of reading unfamiliar material without comprehension.' },
  { title: 'Focus deeply', text: 'Build sustained attention and independent study discipline.' },
  { title: 'Recall actively', text: 'Retrieve knowledge without notes, rather than simply recognising it.' },
  { title: 'Master progressively', text: 'Apply concepts, correct misconceptions and revisit learning over time.' },
];

/** The six-stage Robotic Reading Cycle: about 60 minutes in class. */
export const stages = [
  {
    n: '01',
    title: 'Topic selection',
    minutes: 2,
    points: [
      ['Specify the material', 'Confirm the subject, topic, subtopics and exact pages from the advance reading plan.'],
      ['Define success', 'State what students should understand, remember, explain or calculate.'],
      ['Match the scope', 'Select a manageable amount of material for 20 minutes of focused reading.'],
    ],
  },
  {
    n: '02',
    title: 'Guided conceptual preparation',
    minutes: 15,
    points: [
      ['Explain the concept', 'Use 10–20 minutes (15 minutes typical) to introduce principles and clarify difficult terms.'],
      ['Simplify difficult areas', 'Explain equations, diagrams, definitions and common misconceptions; demonstrate examples.'],
      ['Teach how to read', 'Point out key ideas, symbols, steps and relationships students should focus on.'],
      ['Check readiness', 'Ask brief concept-check questions. Even formulas deserve an explanation of meaning and use.'],
    ],
  },
  {
    n: '03',
    title: 'Intensive Robotic Reading',
    minutes: 20,
    points: [
      ['20 minutes of focus', 'Students independently read the assigned notes in silence. Phones are put away.'],
      ['Distraction-free environment', 'No side conversations or unnecessary interruptions. Normal movement, page turning and necessary note-taking are permitted.'],
      ['Instructor models discipline', 'The instructor remains attentive, minimises interruptions and monitors engagement quietly.'],
      ['Respect and wellbeing', 'Medical needs, accessibility accommodations and emergencies are allowed for. Discipline is proportionate — never physical immobility or humiliation.'],
    ],
  },
  {
    n: '04',
    title: 'Active recall',
    minutes: 5,
    points: [['Close notes', 'Students write remembered definitions, formulas, diagrams or explanations independently.']],
  },
  {
    n: '05',
    title: 'Immediate assessment',
    minutes: 10,
    points: [['Short questions', 'Objective, theory and application questions aligned with the reading objectives.']],
  },
  {
    n: '06',
    title: 'Correction & mastery',
    minutes: 8,
    points: [['Correct and retry', 'Explain errors, address misconceptions and ask students to retry selected questions.']],
  },
] as const;

export const totalMinutes = stages.reduce((n, s) => n + s.minutes, 0);

export const readingGuide = {
  science: [
    ['Definitions & laws', 'Understand meaning, essential keywords, conditions and applications.'],
    ['Formulas & calculations', 'Identify symbols, units and assumptions; mentally reconstruct worked steps.'],
    ['Biological processes & diagrams', 'Trace the sequence, label structures and explain functions.'],
    ['Chemical reactions', 'Identify reactants, products, conditions, balancing and underlying principles.'],
  ],
  other: [
    ['Literature', 'Connect themes, characters, events and literary techniques.'],
    ['Government & CRS', 'Understand facts, chronology, relationships and significance.'],
    ['Economics & Accounting', 'Connect definitions, graphs, assumptions, procedures and practical examples.'],
  ],
} as const;

export const example = {
  title: 'Newton’s second law',
  steps: [
    ['Prepare', 'The tutor explains F = ma, where F is net force (N), m is mass (kg) and a is acceleration (m/s²), and shows a simple calculation.'],
    ['Read & recall', 'Students read the assigned pages for 20 minutes, then close their notes and reconstruct the law, formula and units.'],
    ['Assess & correct', '24 N acts on 6 kg, so a = F/m = 4 m/s². Then: why does the acceleration change when the mass changes?'],
  ],
} as const;

/** Mandatory pre-session policy: planning happens outside the 60-minute cycle. */
export const preparation = [
  ['A plan, 24 hours ahead', 'Every assigned tutor — Science, Arts or Commercial — submits a reading plan to the Academic Director at least one day before the session.'],
  ['Exact content and pages', 'Class, subject, course code, main topic, subtopics, approved notes or textbook, and the starting and ending pages: a realistic 20-minute reading load.'],
  ['Prepared for understanding', 'Difficult concepts, learning objectives, guided explanations and assessment questions are identified in advance.'],
  ['Reviewed and announced', 'The Academic Director checks syllabus alignment, page boundaries and difficulty, and the class is told the topic, notes and page range before the session.'],
] as const;

export const roles = [
  ['Academic Director', 'Coordinates topics, schedules sessions and reviews results across subjects.'],
  ['Instructor', 'Submits the reading plan 24 hours ahead, guides understanding, supervises reading and assesses learning.'],
  ['Students', 'Participate actively, respect silence, attempt recall and continue independent revision.'],
  ['Management', 'Reviews pilot data, gathers feedback and refines the framework.'],
] as const;

export const measurement = [
  ['Baseline', 'A brief pre-test before selected pilot sessions records the topic and starting knowledge.'],
  ['Immediate results', 'Recall and assessment scores, misconceptions and corrections are recorded.'],
  ['Delayed checks', 'Selected questions are revisited after 24–48 hours and after seven days, without advance revision.'],
  ['Fair evaluation', 'Equivalent questions are compared and progress is tracked across weeks — no claims of effectiveness before the evidence is in.'],
] as const;

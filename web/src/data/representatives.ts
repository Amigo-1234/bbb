/**
 * BIA academic structure and student representatives, 2026/2027 academic session.
 * Source: Hon. Dr MedicBoma's announcements to the site owner (7 Dec 2026), with his request to add
 * them to the website. Names and roles only — never students' phone numbers or other contact details.
 */

export const session = '2026/2027';

/** The BIA JUPEB academic hierarchy, top to bottom. */
export const hierarchy = {
  founder: { role: 'Founder / CEO', name: 'Hon. Dr MedicBoma' },
  director: { role: 'Academic Director', name: 'Abolade Victor' },
  units: [
    { role: 'Science Governor', subjects: ['PHY', 'CHM', 'BIO'] },
    { role: 'Mathematics Rep', subjects: ['MAT'] },
    { role: 'Arts Governor', subjects: ['GOV', 'LIT', 'CRS', 'ISS'] },
    { role: 'Commercial Governor', subjects: ['ECN', 'BUS', 'ACC'] },
  ],
  students: 'BIA JUPEB Students',
};

/** BIA JUPEB (external private students) class & course representatives. */
export const classReps = {
  title: 'BIA JUPEB Class & Course Representatives',
  intro:
    'The representatives will help Mr Abolade Victor, our Academic Director, coordinate academic activities and keep communication between students and the academic team organised. Students can raise routine class concerns through their representatives, who will bring them to his attention.',
  classes: [
    {
      id: 'science',
      label: 'Science Class',
      lead: { role: 'Governor', name: 'Anthonia Mukoro' },
      assistant: 'Awwal Atiyyah Oreoluwa',
      text: 'They will coordinate Science class activities, share approved updates, and report common challenges in Physics, Chemistry and Biology. Mathematics has its own representatives so students can get focused support with topics, assignments and revision.',
    },
    {
      id: 'mathematics',
      label: 'Mathematics',
      lead: { role: 'Course Representative', name: 'Adeoti Abdur-Rahman' },
      assistant: 'Bello Aleeyah Wuraola',
      text: 'They will share Mathematics assignments and revision updates, gather questions students are struggling with, and relay them to the academic team so tutors know what to revisit.',
    },
    {
      id: 'arts',
      label: 'Arts Class',
      lead: { role: 'Governor', name: 'Ibrahim Sofiat' },
      assistant: 'Ajayi Oluwadamilare Emmanuel',
      text: 'They will coordinate Arts class activities, share updates across subject combinations, and report concerns about lessons, study materials or assignments.',
    },
    {
      id: 'commercial',
      label: 'Commercial Class',
      lead: { role: 'Governor', name: 'Onyemezikeya Chigozie Michael' },
      assistant: 'Buniyamin Rahmot Omombolanle',
      text: 'They will coordinate Commercial class activities, share updates across subject combinations, and flag topics or timetable issues affecting their classmates.',
    },
  ],
  rrs: 'For BIA Robotic Reading System (BIA-RRS) sessions, each pair will help students know which topics to prepare, which notes to use, and when to be ready. Assistants will share the workload and step in whenever the lead representative is unavailable.',
  closing: 'Congratulations to all our representatives! Listen to your classmates, communicate clearly and lead by example.',
};

/** BIA UNILAG SFS students' representatives. */
export const sfsReps = {
  title: 'BIA UNILAG SFS Students’ Representatives',
  intro:
    'These representatives will support Mr Abolade Victor, BIA’s Academic Director, in coordinating tutorial activities and addressing the academic needs of UNILAG School of Foundation Studies students attending BIA tutorials.',
  reps: [
    { id: 'science', label: 'Science Representative', name: 'Owolabi Janet' },
    { id: 'mathematics', label: 'Mathematics Representative', name: 'Iyere Maryann Eboseremhen' },
    { id: 'arts', label: 'Arts Representative', name: 'Oluwoye Samuel Toluwani' },
    { id: 'commercial', label: 'Commercial Representative', name: 'Saheed Faizah' },
  ],
  duties: [
    ['Follow up on tutors’ preparation', 'Confirm that tutors prepare and provide lesson notes, summary notes, practice questions and other materials needed for scheduled classes. Report outstanding materials to the Academic Director.'],
    ['Monitor tutorial delivery', 'Confirm that scheduled tutorials take place and promptly report tutor lateness, absence, missed lessons or incomplete sessions to Mr Victor.'],
    ['Share relevant SFS updates', 'Communicate UNILAG SFS lecture schedules, practical dates, incourse assessments and examination timetables to help BIA plan tutorials and avoid clashes.'],
    ['Identify students’ academic needs', 'Gather difficult topics, questions and requests for revision from students within their respective groups and forward them to the Academic Director.'],
    ['Track topics and assignments', 'Keep a simple record of topics covered, pending lessons, assignments and materials received to support effective follow-up.'],
    ['Coordinate student participation', 'Share approved class announcements, remind students about tutorials and assessments, and encourage punctuality, attendance and preparation.'],
    ['Support BIA-RRS activities', 'Where applicable, help distribute selected topics and summary notes ahead of sessions and ensure students understand the preparation required.'],
    ['Report to the Academic Director', 'Provide brief updates on classes held, materials outstanding, student concerns and matters requiring attention. Follow up respectfully and refer decisions to Mr Victor.'],
  ] as const,
  closing:
    'Congratulations to our representatives! Your appointment is an opportunity to serve your classmates, strengthen communication and help BIA provide organised, responsive academic support.',
};

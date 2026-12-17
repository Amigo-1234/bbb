/**
 * /tutorials — "5. BIA | Daily, Sunday & Night Tutorials" (BIA website-content community, Dec 2026).
 * Sources, all BIA's own:
 *  - timetable.ts (first-semester physical class timetable, weekend schedule, online timetable);
 *  - "BIA JUPEB Support Service Package" flyer (2026/27 payment advice, page 6), transcribed as printed
 *    WITHOUT the bank account it shows;
 *  - Boma's FAQ answers (15 Dec 2026) and homepage text (17 Dec 2026);
 *  - Boma's post in the subgroup, 16 Dec 2026: "Sunday physical tutorial with UNILAG SFS & BIA private JUPEB centers".
 * Class diary photos and videos: sent to that subgroup by BIA. Dates from the files' own metadata;
 * all metadata (including GPS) is stripped from the published copies. Tutors and students are not named.
 * To add a new class: put photos in src/assets/tutorials and videos in public/media/tutorials, then add an
 * entry at the TOP of `diary`.
 */
import type { ImageMetadata } from 'astro';
import d6a from '../assets/tutorials/2026-12-06-01.jpg';
import d6b from '../assets/tutorials/2026-12-06-02.jpg';
import d6c from '../assets/tutorials/2026-12-06-03.jpg';
import d6d from '../assets/tutorials/2026-12-06-04.jpg';
import d6e from '../assets/tutorials/2026-12-06-05.jpg';
import d6f from '../assets/tutorials/2026-12-06-06.jpg';
import d13a from '../assets/tutorials/2026-12-13-01.jpg';
import d13b from '../assets/tutorials/2026-12-13-02.jpg';
import d13c from '../assets/tutorials/2026-12-13-03.jpg';
import d13d from '../assets/tutorials/2026-12-13-04.jpg';
import d13e from '../assets/tutorials/2026-12-13-05.jpg';
import d13f from '../assets/tutorials/2026-12-13-06.jpg';
import d13g from '../assets/tutorials/2026-12-13-07.jpg';

export const tutorialsPage = {
  path: '/tutorials',
  seoTitle: 'BIA JUPEB Daily, Sunday & Night Tutorials | Akoka & UNILAG, Lagos',
  seoDescription:
    'Daily physical JUPEB tutorials in Akoka, Sunday classes at UNILAG alongside School of Foundation Studies students, night classes and academic marathons — with photos and videos from each new class.',
};

/** BIA's own wording. */
export const sunday = {
  joinNote:
    'External BIA JUPEB students can also join selected Sunday classes at UNILAG alongside School of Foundation Studies students.',
  post: 'Sunday physical tutorial with UNILAG SFS & BIA private JUPEB centres',
};

export const nightAndMarathons = [
  'Every third week, night classes are held as intensive preparation for the Monthly Mock Examination.',
  'Online Marathon 001 (Mondays) and Online Marathon 002 (Wednesdays) run from 6:00 pm to 10:00 pm in the JUPEB Support Service Package.',
  'Saturdays, 10:00 am – 4:00 pm: the General JUPEB Marathon in week 1, special private classes in weeks 2 and 3, and the Monthly Examination 001 & 002 in week 4.',
  'Overnight marathon revision, and special private classes for topics that need extra attention.',
];

/** "BIA JUPEB Support Service Package" flyer, as printed (bank details omitted). */
export const sfsPackage = {
  name: 'BIA JUPEB Support Service Package',
  weekdays: {
    head: ['Day', '8:00am – 1:15pm', '2:00pm – 5:00pm', '6:00pm – 10:00pm'],
    rows: [
      ['Mon', 'Self Study/Live Class', '—', 'Online Marathon 001'],
      ['Tue', 'Self Study/Live Class', '2–3pm PHY, GOV, BUS · 3–4pm CHE, ECO, CRS · 4–5pm BIO, MTH, ACCT, LIT', ''],
      ['Wed', 'Self Study/Live Class', 'Self Study/Free', 'Online Marathon 002'],
      ['Thur', 'Self Study/Live Class', '2–3pm PHY, GOV, BUS · 3–4pm CHE, ECO, CRS · 4–5pm BIO, MTH, ACCT, LIT', ''],
    ],
  },
  weekends: [
    { day: 'Friday', time: '2:30pm – 5:30pm', weeks: ['Marathon Physical Class', 'Weekly Test', 'Marathon Physical Class', 'Online/Live Class'] },
    { day: 'Saturday', time: '10:00am – 4:00pm', weeks: ['General JUPEB Marathon', 'Special Private Class 001', 'Special Private Class 002', 'Monthly Examination 001 & 002'] },
  ],
  physicalDays: 'Physical: Friday & Saturday',
  participation:
    'Attendance at scheduled academic activities, weekly assessments and monthly examinations is compulsory for enrolled BIA students. Special private classes are generally optional, but become compulsory when assigned by the Academic Department. Students should study consistently, attempt practice questions, attend required defences and review recorded lessons after missed sessions.',
  disclaimer:
    'The timetable is a BIA academic-support schedule for UNILAG SFS students, not the official UNILAG SFS lecture timetable. Any changes to class dates or intervention sessions will be communicated by BIA.',
  fee: 150000,
  covers: 'Covers both First and Second Semester of the physical tutorial support programme (with online learning support).',
};

/** Boma's FAQ wording (15 Dec 2026). */
export const monitoring = [
  'Tutors monitor attendance, track daily assignment submissions, review weekly tests and monthly mock results, and provide targeted support when a student struggles.',
  'We track attendance, assignment submissions and assessment performance, and keep parents informed through attendance updates, including video updates where appropriate.',
];

export type ClassVideo = { id: string; title: string; seconds: number; size: string; portrait: boolean };
export type ClassSession = {
  date: string;
  title: string;
  place: string;
  photos: { src: ImageMetadata; alt: string }[];
  videos: ClassVideo[];
};

const v = (id: string, title: string, seconds: number, size: string): ClassVideo => ({ id, title, seconds, size, portrait: true });

/** Newest first. */
export const diary: ClassSession[] = [
  {
    date: '2026-12-13',
    title: 'Sunday physical tutorial',
    place: 'University of Lagos (UNILAG), with UNILAG SFS students',
    photos: [
      { src: d13a, alt: 'A full lecture hall of JUPEB students at their desks with notes, during BIA’s Sunday physical tutorial at UNILAG.' },
      { src: d13b, alt: 'Students seated in rows with papers and water bottles in a large UNILAG lecture hall.' },
      { src: d13c, alt: 'A tutor at the whiteboard as students follow along in a crowded lecture hall, with a BIA banner at the side.' },
      { src: d13d, alt: 'Students working at their desks in a crowded lecture hall, with a BIA banner at the front.' },
      { src: d13e, alt: 'Students writing in a tiered lecture hall with red seats.' },
      { src: d13f, alt: 'Rows of students in a tiered lecture hall during the Sunday tutorial.' },
      { src: d13g, alt: 'A wide view along the rows of a packed lecture hall during the Sunday tutorial.' },
    ],
    videos: [
      v('2026-12-13-hall', 'The lecture hall during the Sunday tutorial', 21, '3 MB'),
      v('2026-12-13-lesson', 'Teaching at the whiteboard and students at work', 105, '10 MB'),
      v('2026-12-13-board', 'A tutor works through questions on the whiteboard', 110, '9 MB'),
    ],
  },
  {
    date: '2026-12-06',
    title: 'Sunday physical tutorial',
    place: 'University of Lagos (UNILAG), with UNILAG SFS students',
    photos: [
      { src: d6a, alt: 'A tutor at the whiteboard teaching JUPEB students in a UNILAG lecture room during BIA’s Sunday physical tutorial.' },
      { src: d6b, alt: 'Students taking notes while a tutor writes on the whiteboard.' },
      { src: d6c, alt: 'A tutor explains a point at the whiteboard to a full class.' },
      { src: d6d, alt: 'Students following a lesson from their desks in the lecture room.' },
      { src: d6e, alt: 'A tutor points to the whiteboard beside a BIA banner while students follow, with the lesson recorded on a phone.' },
      { src: d6f, alt: 'A wide view of the class, a tutor at the whiteboard and a BIA results banner at the front.' },
    ],
    videos: [
      v('2026-12-06-overview', 'Inside the Sunday class', 25, '5 MB'),
      v('2026-12-06-board', 'A tutor teaching at the whiteboard', 120, '9 MB'),
      v('2026-12-06-lesson', 'The lesson, recorded at the front of the class', 120, '8 MB'),
      v('2026-12-06-whiteboard', 'Working through the topic on the whiteboard', 183, '11 MB'),
    ],
  },
];

export const allClassVideos = diary.flatMap((s) => s.videos.map((x) => ({ ...x, date: s.date, session: s.title })));

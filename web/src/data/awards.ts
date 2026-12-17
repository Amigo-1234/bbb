/**
 * /awards — BIA JUPEB 4.0 Academic Excellence Awards (December 2026).
 * Sources: BIA's own award videos and photos, sent by Hon. Dr MedicBoma on 17 Dec 2026 as evidence for the
 * scholarship FAQ; the award boards in them; the on-screen captions; Boma's FAQ answer (15 Dec 2026).
 *  - Both students are already published as class representatives (representatives.ts), at BIA's request.
 *  - The ₦115,000 video (IMG_3169) is cut at 0.95–4.65 s and 9.7–11.6 s: those frames showed bank receipts
 *    (account and session numbers) and a private WhatsApp chat. Never publish the original.
 *  - Recorded 12–13 Dec 2026 (file metadata, removed from the published files).
 */
import samuelBest from '../assets/awards/samuel-overall-best.jpg';
import samuelBoma from '../assets/awards/samuel-with-boma.jpg';
import faizahBest from '../assets/awards/faizah-business-studies.jpg';
import faizahBoma from '../assets/awards/faizah-with-boma.jpg';

export const awardsPage = {
  path: '/awards',
  event: 'BIA JUPEB 4.0 — Academic Excellence Awards',
  month: 'December 2026',
  seoTitle: 'BIA JUPEB Academic Excellence Awards & Scholarships | Lagos',
  seoDescription:
    'BIA JUPEB rewards top performers with cash prizes and scholarships. Watch the BIA JUPEB 4.0 Academic Excellence Awards: ₦115,000 for the overall best student, plus subject awards.',
  intro:
    'BIA recognises outstanding performance through prizes, giveaways and awards for overall top scorers and leading students in each department. BIA also offers scholarships and prizes through selected academic competitions and assessments.',
  eligibility: 'Eligibility and award amounts are announced for each opportunity.',
};

export type AwardVideo = {
  id: string;
  src: string;
  poster: string;
  seconds: number;
  size: string;
  uploaded: string;
  title: string;
  onScreen: string;
  description: string;
};

const video = (id: string, seconds: number, size: string, title: string, onScreen: string, description: string): AwardVideo => ({
  id,
  src: `/media/awards/${id}.mp4`,
  poster: `/media/awards/${id}.jpg`,
  seconds,
  size,
  uploaded: '2026-12-17',
  title,
  onScreen,
  description,
});

export const winners = [
  {
    id: 'overall-best',
    name: 'Oluwoye Samuel Toluwani',
    headline: '₦115,000 and a full scholarship',
    summary:
      'Oluwoye Samuel Toluwani, a BIA JUPEB 2026/2027 Law aspirant, received a ₦115,000 cash award and a full scholarship valued at ₦700,000.',
    prizes: [
      ['Overall Best Student', 100000],
      ['C.R.S.', 5000],
      ['Government', 5000],
      ['Literature', 5000],
    ] as [string, number][],
    video: video(
      'overall-best-student',
      47,
      '6.7 MB',
      'BIA JUPEB 4.0 Academic Excellence Awards: ₦115,000 for the overall best student',
      'Imagine winning ₦115,000 for academic excellence as a JUPEB student!',
      'Oluwoye Samuel Toluwani receives ₦100,000 as Overall Best Student and ₦5,000 each for C.R.S., Government and Literature at the BIA JUPEB 4.0 Academic Excellence Awards, Boma’s Intellectual Academy, Lagos.',
    ),
    photos: [
      { src: samuelBest, alt: 'Oluwoye Samuel Toluwani holding his ₦100,000 Overall Best Student board and ₦5,000 boards for C.R.S., Government and Literature, beside a BIA staff member.' },
      { src: samuelBoma, alt: 'Oluwoye Samuel Toluwani with BIA’s founder, holding his award boards.' },
    ],
  },
  {
    id: 'business-studies',
    name: 'Saheed Faizah',
    headline: 'Overall Best Student in Business Studies',
    summary: 'Saheed Faizah, an aspiring Accounting student at BIA JUPEB, emerged as the Overall Best Student in Business Studies.',
    prizes: [['Business Studies', 5000]] as [string, number][],
    video: video(
      'best-in-business-studies',
      20,
      '3.3 MB',
      'BIA JUPEB 4.0 Academic Excellence Awards: Overall Best Student in Business Studies',
      'Saheed Faizah, an aspiring Accounting student at BIA JUPEB, emerged as the Overall Best Student in Business Studies.',
      'Saheed Faizah, an aspiring Accounting student, receives the Business Studies award as Overall Best Student in Business Studies at the BIA JUPEB 4.0 Academic Excellence Awards, Boma’s Intellectual Academy, Lagos.',
    ),
    photos: [
      { src: faizahBest, alt: 'Saheed Faizah holding her ₦5,000 Business Studies award board beside a BIA staff member.' },
      { src: faizahBoma, alt: 'Saheed Faizah with a fellow student and BIA’s founder, holding her Business Studies award board.' },
    ],
  },
];

export const celebration = video(
  'celebrating-academic-excellence',
  51,
  '7.1 MB',
  'Celebrating academic excellence at BIA JUPEB',
  'Celebrating Academic Excellence at BIA JUPEB',
  'Award presentation at the BIA JUPEB 4.0 Academic Excellence Awards: the overall best student receives his ₦100,000 and subject awards from the BIA team, Boma’s Intellectual Academy, Lagos.',
);

export const allAwardVideos = [...winners.map((w) => w.video), celebration];

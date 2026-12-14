/**
 * /faq — the questions in Hon. Dr MedicBoma's "BIA JUPEB Website Content Plan" (Dec 2026, category 15),
 * answered only from facts already verified elsewhere on the site, plus the homepage FAQs.
 * The plan's rule for ranking questions: present BIA's verified results, teaching methods, achievements
 * and testimonials, let readers judge, and make no unsupported rankings or comparisons with named centres.
 * Left out until BIA sends verified material: "Does BIA offer scholarships?".
 */
import { address, faqs as homeFaqs, office, site } from './site';
import { naira, programmes, registration, tutorialPackage, verified } from './fees';
import { resultGroups, results2026 } from './results-2026';
import { founder } from './identity';

export type Faq = { q: string; a: string; link?: { href: string; label: string } };

const aaa2026 = resultGroups.find((g) => g.points === 16)?.students.length ?? 0;
const evidence = `In the ${results2026.session} session, ${results2026.metCutoff} of ${results2026.total} BIA JUPEB students ${results2026.claim}, and ${aaa2026} scored the maximum 16 points (AAA).`;

const science = programmes.find((p) => p.id === 'science')!;
const nonScience = programmes.find((p) => p.id !== 'science')!;
const nonScienceFee = nonScience.confirm && !verified.nonScienceTotal ? 'confirmed by the admissions office' : naira(nonScience.total);

export const faqGroups: { id: string; title: string; items: Faq[] }[] = [
  {
    id: 'about',
    title: 'About BIA JUPEB',
    items: [
      {
        q: 'Is BIA JUPEB the best JUPEB tutorial centre in Lagos?',
        a: `We would rather show you the evidence than claim a ranking. ${evidence} Our Akoka centre is near UNILAG, and you can see our results, teaching methods and team before you decide.`,
        link: { href: '/hall-of-excellence', label: 'See the results' },
      },
      {
        q: 'Is BIA JUPEB the best JUPEB tutorial centre in Nigeria?',
        a: `No one can fairly rank every JUPEB centre in Nigeria, so we publish what we can show: named results by session, our teaching method (the BIA Robotic Reading System), weekly tests and monthly mock examinations, and online Lecture Banks for students outside Lagos. Judge us on that record.`,
        link: { href: '/success-stories', label: 'Success stories' },
      },
      {
        q: 'Is BIA the best JUPEB tutorial centre in the world?',
        a: 'JUPEB is a Nigerian programme, and we make no world ranking claims. What we offer is a structured, disciplined way of preparing for JUPEB — and results you can check for yourself.',
        link: { href: '/hall-of-excellence', label: 'Hall of Excellence' },
      },
      {
        q: 'What makes BIA JUPEB exceptional?',
        a: 'Structured teaching and discipline: the BIA Robotic Reading System for focused reading and active recall, weekly tests and monthly mock examinations, physical classes near UNILAG with online Lecture Banks, a named academic team with class representatives, and accommodation options close to the centre.',
        link: { href: '/bia-robotic-reading-system', label: 'The BIA Robotic Reading System' },
      },
      {
        q: 'Is BIA JUPEB legitimate?',
        a: `Yes. BIA — Boma’s Intellectual Academy — was established in September 2024 by ${founder.name} (${founder.fullName}). You can visit our physical tutorial centre at ${address.short} and our administrative office at ${office.short}. Our staff, their roles and phone numbers are published, and so are our results. We encourage parents to visit, ask questions and pay only through the channels the admissions office confirms.`,
        link: { href: '/team', label: 'Meet our team' },
      },
      {
        q: 'What is the success rate of BIA JUPEB?',
        a: `${evidence} These figures are from BIA’s ${results2026.session} results announcement, which lists each student by name with their points and course.`,
        link: { href: '/success-stories', label: `${results2026.session} results` },
      },
    ],
  },
  {
    id: 'admissions',
    title: 'Admissions, fees & 200 Level',
    items: [
      homeFaqs[0],
      {
        q: 'How much are BIA JUPEB school fees?',
        a: `For ${site.session}: the registration form is ${naira(registration.amount)} (non-refundable). The full Science programme is ${naira(science.total)}; the Non-Science programme total is ${nonScienceFee}. The fee can be paid in instalments. If you only want physical tutorials, the Physical Tutorial Services Package is ${naira(tutorialPackage.oneTime.amount)} until the exam (or ${naira(tutorialPackage.monthly.amount)} per month) plus a ${naira(tutorialPackage.registrationForm.amount)} form.`,
        link: { href: '/fees', label: 'Full fee breakdown' },
      },
      {
        q: 'Can I gain admission into 200L through JUPEB?',
        a: `Yes. JUPEB is a foundation programme (${site.programmeLength} at BIA) whose results are used for Direct Entry admission into 200 Level at participating Nigerian universities. Your points and subject combination must meet the requirements of your chosen course and university.`,
        link: { href: '/guides/jupeb-unilag-admission', label: 'From JUPEB to UNILAG' },
      },
      ...homeFaqs.slice(1).map(({ q, a }) => ({ q, a })),
    ],
  },
  {
    id: 'study',
    title: 'Classes, accommodation & location',
    items: [
      {
        q: 'Does BIA JUPEB offer online classes?',
        a: 'Yes. Students who cannot attend physical classes, or who prefer online learning, enrol in the Lecture Banks: recorded and live lessons with the essential teaching, materials and guidance needed to succeed.',
        link: { href: '/fees', label: 'Lecture Banks on the fees page' },
      },
      {
        q: 'Does BIA JUPEB have hostel accommodation?',
        a: 'Yes. BIA directly manages accommodation, including a property at 1A Eletu-Odibo Street, Abule Oja, Akoka — about two minutes’ walk from the tutorial centre — and works with partner hostels across Akoka. You can compare options and prices online before resumption.',
        link: { href: '/accommodation', label: 'Accommodation & hostels' },
      },
      {
        q: 'Where is BIA JUPEB located?',
        a: `Our physical tutorial centre is at ${address.short}. Our administrative office, for meetings and business enquiries, is at ${office.short}.`,
        link: { href: '/#location', label: 'Directions & video' },
      },
    ],
  },
];

export const allFaqs = faqGroups.flatMap((g) => g.items);

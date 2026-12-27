/**
 * /faq — category 15 of the "BIA JUPEB Website Content Plan", answered by Hon. Dr MedicBoma
 * (WhatsApp, 15 Dec 2026). Answers use Boma's wording, with these site-side choices:
 *  - Boma's per-points breakdown ("11 students earned 16 points, 16 earned 15, 20 earned 14") was held back
 *    until his history write-up (27 Dec 2026) repeated the same cohort counts. The site's named list of 10
 *    16-point students is BIA's selection of 60, not the whole cohort, so the figures agree (see history.ts).
 *  - Fees come from fees.ts (Science ₦686,700 and Non-Science ₦671,000, both confirmed by Boma 15 Dec 2026).
 * Rule from the plan: the "is BIA the best" answers present results, methods and strengths and let readers
 * judge; no rankings and no comparisons with other centres.
 */
import { faqs as homeFaqs, primaryContact, spaces } from './site';
import { naira, programmes, registration } from './fees';
import { results2026 } from './results-2026';

type Link = { href: string; label: string; external?: boolean };
/** `a` may hold several paragraphs separated by a blank line. */
export type Faq = { q: string; a: string; table?: [string, string][]; note?: string; links?: Link[] };

const passRate = ((results2026.metCutoff / results2026.total) * 100).toFixed(2); // 98.09
const cohort = `${results2026.session} external JUPEB cohort`;
const science = programmes.find((p) => p.id === 'science')!;
const nonScience = programmes.find((p) => p.id !== 'science')!;

const results: Link = { href: '/success-stories', label: `${results2026.session} results` };

export const faqGroups: { id: string; title: string; items: Faq[] }[] = [
  {
    id: 'about',
    title: 'About BIA JUPEB',
    items: [
      {
        q: 'Is BIA JUPEB the best JUPEB tutorial centre in Lagos?',
        a: `BIA JUPEB is a strong choice for students looking for a JUPEB tutorial centre in Lagos with a documented track record and close academic support. In the ${cohort}, ${results2026.metCutoff} of ${results2026.total} BIA students passed, a ${passRate}% pass rate.

At our Akoka tutorial centre, students prepare through physical classes, recorded JUPEB Lecture Banks, overnight marathon revision, selected Sunday classes at UNILAG, and special private classes for topics that need extra attention. Students also have access to student tutors for additional academic support. BIA recognises outstanding performance through prizes, giveaways and awards for overall top scorers and leading students in each department.`,
        links: [results, { href: '/hall-of-excellence', label: 'Hall of Excellence' }],
      },
      {
        q: 'Is BIA JUPEB the best JUPEB tutorial centre in Nigeria?',
        a: `Families comparing JUPEB tutorial centres in Nigeria can assess BIA by its results, teaching methods and student support. In the ${cohort}, ${results2026.metCutoff} of ${results2026.total} students passed.

BIA combines syllabus-based teaching and worked JUPEB past questions with weekly tests, monthly mock examinations and the BIA Robotic Reading System (BIA-RRS). Our alumni success stories show how students used their JUPEB results to pursue university admission in courses such as Medicine and Surgery, Law, Accounting and Political Science.`,
        links: [{ href: '/success-stories', label: 'Success stories' }, { href: '/bia-robotic-reading-system', label: 'BIA-RRS' }],
      },
      {
        q: 'Is BIA JUPEB the best JUPEB tutorial centre in the world?',
        a: `Families searching for JUPEB preparation from anywhere can evaluate BIA through its published results, alumni stories and the support students receive from the start of the programme. Our ${cohort} recorded a ${passRate}% pass rate, and students who study remotely can access recorded lectures, online classes and guided practice.

Before the programme begins, BIA uses a diagnostic entrance assessment to identify each student’s strengths and learning gaps. Tutors use that information to guide support throughout the programme. We track attendance, assignment submissions and assessment performance, and keep parents informed through attendance updates, including video updates where appropriate. Course representatives, student tutors, the Welfare Secretary and the Directorate of Student Affairs help students get academic and welfare support.`,
        links: [{ href: '/team', label: 'Our team' }],
      },
      {
        q: 'What makes BIA JUPEB exceptional?',
        a: `BIA follows each student’s progress from the entrance assessment through to exam preparation. Tutors monitor attendance, track daily assignment submissions, review weekly tests and monthly mock results, and provide targeted support when a student struggles. Students follow a code of conduct that sets expectations for punctuality, participation and respectful behaviour.

During BIA-RRS sessions, students read prepared notes in a phone-free setting, use active recall paragraph by paragraph and write down questions as they study. Tutors address those questions immediately after the reading period. Students then write a short summary from memory, take a multiple-choice test and complete a follow-up assignment.`,
        links: [{ href: '/bia-robotic-reading-system', label: 'The BIA Robotic Reading System' }],
      },
      {
        q: 'Is BIA JUPEB legitimate?',
        a: 'Yes. BIA JUPEB is the JUPEB preparation programme of Boma’s Intellectual Academy, with a physical tutorial centre in Akoka, Lagos. BIA’s external JUPEB pathway is coordinated through its partner centre, Precious Cornerstone University (PCU), Ibadan. Families can visit the tutorial centre or contact BIA Admissions to confirm their registration pathway, fees, assessment schedule and examination arrangements before enrolling.',
        links: [{ href: '/contact', label: 'Contact BIA Admissions' }],
      },
      {
        q: 'What is the success rate of BIA JUPEB?',
        a: `BIA recorded a ${passRate}% pass rate in its ${cohort}, with ${results2026.metCutoff} out of ${results2026.total} students passing. In that cohort, 11 students earned 16 points, 16 earned 15 points, and 20 earned 14 points. University admission is a separate outcome and depends on the student’s grades, subject combination and chosen university’s requirements.`,
        links: [results, { href: '/bia-jupeb-history-academic-achievements', label: 'BIA JUPEB history and results by session' }],
      },
    ],
  },
  {
    id: 'admissions',
    title: 'Admissions, fees & 200 Level',
    items: [
      {
        q: 'Can I register for BIA JUPEB with awaiting WAEC or NECO results?',
        a: `Yes. BIA accepts applications from students awaiting their O’Level results. You can begin your BIA application while waiting for your WAEC or NECO result. Once it is released, submit it promptly to BIA Admissions so your documents can be completed within the applicable registration timeline.

Contact Admissions early to confirm the submission deadline and the O’Level subjects and grades required for your intended course.`,
        links: [{ href: '/#apply', label: 'Start your application' }],
      },
      {
        q: 'Can a 15-year-old register for BIA JUPEB?',
        a: 'Yes. A student who is 15 years old can register for BIA JUPEB, provided they will turn 16 by the time their JUPEB results are released. This allows them to meet the age requirement when applying for Direct Entry admission into 200 Level.',
        note: 'Before registering, parents and students should confirm the age eligibility deadline for their preferred university with BIA Admissions.',
      },
      {
        q: 'How much are BIA JUPEB school fees for 2026/2027?',
        a: `The ${naira(registration.amount)} registration fee is separate from tuition. Programme tuition can be paid in three instalments. Contact BIA Admissions to confirm the initial payment, instalment deadlines and what your package covers.`,
        table: [
          ['Application and registration fee', naira(registration.amount)],
          ['Arts and Commercial programme tuition', naira(nonScience.total)],
          ['Science programme tuition', naira(science.total)],
        ],
        links: [{ href: '/fees', label: 'Full fee breakdown' }],
      },
      {
        q: 'Can I gain admission into 200 Level through JUPEB?',
        a: 'Yes. A qualifying JUPEB result allows you to apply for Direct Entry admission into 200 Level at universities that accept JUPEB for your chosen course. You must meet the university’s requirements for JUPEB points, subject combination, O’Level credits and any additional screening. BIA guides students on subject selection and the Direct Entry application process.',
        links: [{ href: '/guides/jupeb-unilag-admission', label: 'From JUPEB to UNILAG' }],
      },
      {
        q: 'Does BIA offer scholarships?',
        a: 'Yes. BIA offers scholarships and prizes through selected academic competitions and assessments. Oluwoye Samuel Toluwani, a BIA JUPEB 2026/2027 Law aspirant, received a ₦115,000 cash award and a full scholarship valued at ₦700,000. Eligibility and award amounts are announced for each opportunity.',
        links: [{ href: '/awards', label: 'Watch the Academic Excellence Awards' }],
      },
      // The homepage FAQs not covered above (its awaiting-result question is replaced by Boma's).
      ...homeFaqs.slice(1).map(({ q, a }) => ({ q, a })),
    ],
  },
  {
    id: 'study',
    title: 'Classes, accommodation & location',
    items: [
      {
        q: 'Does BIA JUPEB offer online classes?',
        a: 'Yes. BIA offers live online JUPEB classes and recorded Lecture Banks for students studying remotely or revising after physical classes. The Lecture Banks follow the JUPEB syllabus and include topic explanations, worked examples and step-by-step solutions to JUPEB past questions. Students can replay difficult lessons at their own pace and check their understanding through guided practice and assessments.',
        links: [{ href: '/fees', label: 'Lecture Banks on the fees page' }],
      },
      {
        q: 'Does BIA JUPEB have hostel accommodation near UNILAG?',
        a: `Yes. BIA offers BIA-managed accommodation and partner hostel options across Akoka, near UNILAG. Students and parents can compare available rooms based on budget, facilities, room type and distance from the tutorial centre.

Families can view available options and request a reservation through BIA’s accommodation website without making an initial visit. BIA can also help arrange an inspection for families who would like to see a hostel in person.`,
        links: [
          { href: spaces.url, label: 'BIA accommodation website', external: true },
          { href: '/accommodation', label: 'Accommodation & hostels' },
        ],
      },
      {
        q: 'Where is BIA JUPEB located in Lagos?',
        a: `The BIA JUPEB Physical Tutorial Centre is at 12 Ameen Street, Abule-Oja, Akoka, Lagos, approximately five minutes from UNILAG, depending on your starting point and traffic. A nearby landmark is Seventh Day Adventist Primary and Secondary School, Abule-Oja.

Admissions and enquiries: ${primaryContact.display}`,
        links: [{ href: '/#location', label: 'Directions & video' }],
      },
    ],
  },
];

export const allFaqs = faqGroups.flatMap((g) => g.items);

/** Plain text of an answer, for structured data. */
export const faqText = (f: Faq) =>
  [f.a, ...(f.table ?? []).map(([k, v]) => `${k}: ${v}`), f.note ?? ''].filter(Boolean).join('\n\n');

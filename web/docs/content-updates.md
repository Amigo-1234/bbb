# Adding student achievements (photos, flyers, results)

Everything about student achievements lives in **one data file** and **two
folders**. No admin dashboard is needed — a developer (or anyone comfortable
editing a file on GitHub) can do this in a few minutes.

```
web/content/achievements/records.json      ← one entry per photo / flyer / result
web/content/achievements/originals/        ← archive of original files (local only: gitignored, keep a private backup)
web/src/assets/achievements/published/     ← copies cleared for the website (consent granted)
```

## The privacy rule

A student's **name, photograph or congratulations flyer appears on the website
only when their record says `"status": "granted"`** under `consent`.
Until then the site shows the achievement anonymously (grade, course,
university). Appearing on the old V1 website does **not** count as consent.
The build refuses a `publishedImage` on any record that is not `granted`, and
the automated tests fail if any unconsented name reaches the website.

## 1. Add a new photo or flyer (from Grace)

1. Save the original file, unchanged, into `content/achievements/originals/`.
   Name it clearly, e.g. `2026-unilag-law-firstname-lastname.jpg`.
2. Add an entry to `records` in `records.json` (copy the template below).
   Fill in only what you know — leave anything unknown as `null`.
   Never invent grades, universities or years.
3. Leave `"status": "pending"` until written consent is received.

```json
{
  "id": "2026-unilag-law-firstname-lastname",
  "kind": "student-portrait",
  "name": "Firstname Lastname",
  "names": null,
  "grade": "AAA",
  "course": "Law",
  "university": "University of Lagos",
  "level": "200 Level",
  "year": 2026,
  "session": "2025/2026",
  "points": null,
  "category": "law",
  "featured": false,
  "image": "originals/2026-unilag-law-firstname-lastname.jpg",
  "sourceAsset": "Provided by Grace, October 2026",
  "sourceSha256": null,
  "sourceText": null,
  "consent": { "status": "pending", "confirmedBy": null, "date": null, "scope": null },
  "publishedImage": null,
  "review": null
}
```

`session` and `points` are optional — older records without them still work.

Field notes:

- `kind`: `student-portrait`, `group-portrait`, `award-ceremony-photo` or
  `congratulations-graphic` (a designed flyer — shown whole, never cropped).
- `grade`: three letters only (e.g. `AAB`). Do **not** record points totals
  unless BIA has verified them against the A=5 … E=1 scale.
- `category`: `medicine`, `law`, `science`, `business` or `arts` (drives the
  filters on /success-stories).
- `featured: true` puts the result in the featured panels.
- `session`: the academic session exactly as Boma gives it, e.g. `"2025/2026"`.
  **Every `AAA` record appears automatically in the BIA JUPEB Hall of Excellence**
  (`/hall-of-excellence` and the homepage band), grouped by session, newest first.
  Records without a session are listed under "Session being confirmed".
- `points`: leave `null` unless BIA has confirmed the total for that student. The
  card says "Straight As" until a confirmed number is entered.

## 2. When consent is received

1. Keep the signed consent (form, email or message) in BIA's records.
2. In the record set:
   ```json
   "consent": { "status": "granted", "confirmedBy": "Grace", "date": "2026-10-20",
                "scope": "name, photo and grade on the website",
                "allow": ["name", "photo", "result"] }
   ```
   `allow` is what the site enforces: `name`, `photo`, `result`, `quote`. A student
   who agrees to their name but not their photo gets `["name", "result"]`.
3. Copy the image from `originals/` into
   `src/assets/achievements/published/` and set
   `"publishedImage": "<that file name>"`. The site resizes and compresses
   the published copy automatically; the original stays untouched.

If a student declines, set `"status": "declined"` — the record stays anonymous.
To withdraw consent later, set the status back to `"declined"` and delete the
file from `published/`.

## 2a. Add another photograph of a student already in the Hall

Never create a second record or replace the existing `publishedImage`. Copy the new image (EXIF
stripped, longest side 1600px) into `src/assets/achievements/published/` and **append** an entry to
that student's `gallery` list in `records.json`, oldest first:

```json
"gallery": [
  { "file": "v1-019-award-2026-10.jpg", "caption": "Eka Emmanuel at a BIA awards ceremony",
    "source": "Photo from BIA via WhatsApp, Oct 2026 (…zip/…jpeg)", "sha256": "<sha256 of the file BIA sent>",
    "added": "2026-10-19" }
]
```

The build rejects gallery photos on records without granted photo consent, and any file that
repeats the primary image. The Hall of Excellence page then shows every photograph on the card
(swipe, counter, full-screen viewer); the homepage keeps showing the primary photograph.

## 3. Check and publish

```bash
cd web
npm run check     # validates records.json against the schema
npm run build
npm test          # includes the privacy checks
```

Push to the `redesign/homepage-prototype` branch, review the Vercel preview,
then merge to `main` to publish.

## Records needing a decision

`records.json` was seeded with the 43 images from the V1 testimonials
(`assets/images/testii`). All are `pending`. Entries with a `review` note need
a human check before consent is requested (possible duplicates, captions that
do not match the photo, or group photos).

## Fees and timetables

Official fees live in `src/data/fees.ts`; timetables in `src/data/timetable.ts`.
Change the figures there (never in page files) and update the expected values
in `tests/fees.test.ts` to the new official document, so the tests prove the
site matches it. Do not add bank account numbers to the website. To replace the
"view the official timetable" image, crop out any bank details first and save
it in `src/assets/official/`. Open questions on the 2026/27 documents are listed
in `docs/official-content-2026.md`.

## 4. Add a testimonial (a student's own words)

Testimonials live in `content/testimonials/testimonials.json`. Add one entry per quote:

```json
{
  "id": "2026-unilag-mbbs-firstname",
  "quote": "Short quote in the student's own words.",
  "name": "Firstname Lastname",
  "session": "2025/2026",
  "course": "Medicine & Surgery (MBBS)",
  "university": "University of Lagos",
  "grade": "AAA",
  "photo": null,
  "source": "WhatsApp message to Boma, October 2026",
  "featured": true,
  "archive": false,
  "consent": { "status": "granted", "confirmedBy": "Boma", "date": "2026-10-20",
               "scope": "quote and name on the website", "allow": ["quote", "name"] }
}
```

- It is shown only when `status` is `granted` **and** `allow` contains `quote`.
  The name appears only with `name`; the photo (saved in
  `src/assets/testimonials/`) only with `photo`.
- Up to three testimonials (featured first) appear on the homepage right after the
  Hall of Excellence; all of them appear on `/success-stories`.
- **Video testimonials:** convert the clip to MP4 (H.264, metadata stripped, e.g.
  `ffmpeg -i in.mov -map_metadata -1 -vf scale=720:-2 -c:v libx264 -crf 26 -c:a aac -b:a 96k -movflags +faststart out.mp4`),
  save it as `public/media/testimonials/<id>.mp4` (and an optional poster `<id>.jpg`), then add
  `"video": { "file": "<id>.mp4", "poster": "<id>.jpg", "seconds": 45 }` and include `video` in
  `allow`. Put the student's main words from the video in `quote`, so the card reads without sound.
- Quotes transcribed from the old website's WhatsApp screenshots
  (`docs/v1-testimonials-archive.md`) set `"archive": true` and appear under
  "From the BIA archive". Never publish the screenshots themselves.

## Preview placeholders

Vercel preview builds (and local builds with `PUBLIC_SHOW_PLACEHOLDERS=true`) show
clearly labelled placeholder cards where verified achievers and testimonials will go.
Production builds never render them, and the tests fail if one slips through.

# 03. Design system

## Direction

The interface borrows from things every Bangladeshi pupil knows: the blackboard, the routine pinned to the wall and the exercise book with its margin line. It should feel calm, clear and well made. It is not a toy for young children, and it is not an office dashboard.

**One memorable thing: the year ribbon.** All 365 days of the school year in one strip. Every person sees the same ribbon, at the size that suits them. When a class is missed or a school closes, the ribbon changes. Keep everything around it quiet.

The brand colours are yellow and black. The shades come from the public JAAGO website (December 2026); check them against the official brand file [TBC]. All colours are in `design/tokens.css`, so they can be changed in one place.

## Colour

| Token | Hex | Use |
|---|---|---|
| `--page` | #FBF7EE | Page background |
| `--paper` | #FFFFFF | Lists, tables, sheets |
| `--ink` | #1B212D | Text |
| `--ink-2` | #505665 | Supporting text |
| `--board` | #1B212D | Main buttons, links, "done" |
| `--board-deep` | #10141C | Desk side bar, live class background |
| `--marigold` | #FFCD05 | Today, now, current step. Nothing else. |
| `--red` | #B0261C | Not held, behind, closed |
| `--blue` | #1F55A5 | Exams and tests |
| `--plum` | #6A4694 | Suggested by AI and waiting for a person |

Each meaning colour has a `-tint` for backgrounds. All text pairs in the token file reach a contrast of at least 5 to 1.

- Colour never carries meaning alone. Always add a word or an icon.
- Marigold is a background with `--ink` text on it. Never use marigold as text on a light background.
- One solid black button per screen area. Other buttons have a `--line-strong` border.

## Type

| Role | Font | Size and weight |
|---|---|---|
| Screen title | Anek Bangla | 28 px from 1024 px, 22 px below, 600 |
| Large number or time | Anek Bangla | 36 px, 600 |
| Section title | Anek Bangla | 18 px, 600 |
| Body | Hind Siliguri | 16 px, 400, line height 1.6 |
| Table and supporting text | Hind Siliguri | 14 px, 400 or 500 |

Both fonts cover Bangla and Latin letters, so the two languages look like one product. Student and guardian screens never go below 16 px, except day numbers in the calendar. Left-align text and right-align numbers in tables. Use sentence case everywhere, with no all-capital labels.

## Layout

Every screen works at every width from 320 px up. No screen is a narrow phone column on a wide display, and nothing scrolls sideways.

| Width | Name in code | Student and guardian | Teacher, office, exam controller |
|---|---|---|---|
| Under 720 px | (default) | One column, bottom bar | One column, top menu |
| 720 px and up | `tablet:` | Two columns where it helps, bottom bar | One column, top menu |
| 900 px and up | `desk:` | The same | Side bar, two columns |
| 1024 px and up | `laptop:` | Two columns, side bar | The same |

The content area is at most 1440 px wide (`max-w-page`) and is centred on larger displays. The widths are set once, in `app/globals.css`.

**Family shell (student, guardian).** On a phone or tablet, a bottom bar of four items. From 1024 px, the same black side bar as the desk shell. The person's name and role show in the header from 720 px. Only one menu is visible at a time. From 720 px the side margin is 32 px, so the page has room to breathe.

**Desk shell (teacher, office, exam controller).** A 216 px black side bar and the content area. Work screens use a list on the left and the chosen item on the right. Under 900 px the side bar becomes a top menu, and the two columns stack. The side margin is 32 px from 720 px here too.

**Wide tables.** Only the routine and the progress table may be wider than their column. They then scroll inside their own frame, with the first column fixed; the page itself never scrolls sideways. Under 900 px they become lists: one for each day, or one for each class.

**Two columns.** The main thing goes on the left and takes about three fifths. Supporting things go on the right. On a phone they stack, with anything that needs an answer first.

**The margin line.** On day views, times sit in a left margin of 72 px, separated by one thin `--red` line, like an exercise book. Use this on day lists only.

Use dividers and space to group things. Do not put every group in its own rounded box. Only dialogs, menus, sheets and the presenter's panel have a shadow.

## Main components

### Year ribbon

- **Wide:** one row of 365 ticks drawn as SVG, scaled to fill the width it has, with month names below. School days are 28 px tall, weekly holidays 8 px, holidays 16 px.
- **Phone, and any narrow space:** twelve short rows, one per month. The student and guardian Today screens show this form in the right column from 720 px.
- Colours: school day `--board`; holiday `--marigold-tint` with a `--marigold-ink` edge; exam `--blue`; weekly holiday `--line`; closed `--red`. "Results and closing" days are `--board` at 16 px.
- Topic tests can show as small `--blue` ticks above their day, so a moved test is easy to see.
- Today has a marigold flag with the date.
- Days that have passed are at 45% opacity.
- Hover, tap or keyboard arrows show the date and label. Selecting a day opens it in the calendar.
- When the plan changes, only the affected ticks move or change colour, over `--move`.

### Day list

One row per period: time in the margin, subject mark, subject, lesson title, teacher and state. The current period has a marigold band and the action button. States: later, now, done, not held, moved, reserve.

### Subject mark

A 28 px square, `--r-cell` corners, `--board-tint` background, with the first Bangla letter of the subject: বা Bangla, ইং English, গ Mathematics, বি Science, ব Bangladesh and Global Studies, ধ Religion, শি Arts, স্বা Health, প Reading, ক্ল Club, আ ICT, ঐ Optional, ক্যা Career, ১ to ৪ for the group subjects. The letters are in `data/subjects.json`. The full subject name is always beside it.

### Routine grid

Days across the top, periods down the side, with square cells and thin lines. A break shows as a narrow row after period 3. Parallel classes stack inside one cell. Changed cells show the old text crossed out above the new text. Under 900 px the week becomes one list for each day, and a thicker line marks the break.

### Year plan chart

Subjects as rows and months as columns. Each topic is a bar on its own dates, with a blue end for the topic test; exam weeks are pale blue columns. A short bar cuts its name, so choosing a bar shows the full name, periods and dates in one line below. Under 900 px each subject opens to a list of its topics with the same facts.

### Scanned page

A page drawn in HTML, never a picture. The unclear line has a plum frame, and only the unreadable part is blurred. It shows the same facts as the data, so that a person can really compare it with the suggestion.

### Class picker

Ten equal buttons, Class 1 to Class 10: one row from 900 px, two rows of five below that. The chosen class has a thick black edge. The choice is in the address, so Back works.

### Step list

Work that takes a moment, such as building the plan. The steps get a tick one after another, the current step has a marigold band, and "Skip" goes to the end.

### Status label

An icon, a word and a tint. The only labels are: On time, At risk, Behind, Done, Not held, Moved, Waiting for approval, Approved, Date may change, Updated.

"Updated" is white on black. It shows on the first visit after a change, with one sentence on what changed.

### Plan option

Used for the three catch-up plans. It shows a title, one sentence, a mini timeline of 15 to 22 April, three facts (reserve periods used, days the test moves, extra periods today), who must approve, and a "Choose this plan" button. The suggested plan comes first and gives its reason. All three have the same size and weight, so the teacher makes a real choice.

### Change list

Before and after, side by side: lesson, old date and period, new date and period, and when the class is back on plan. Always start with one sentence that gives the total. A long list shows the first rows and a button such as "Show all 23 changes". Its layout follows the width of the list, not of the screen, because it also stands in narrow columns.

### AI note

A plum dotted border and the words "Suggested by AI", followed by the source and who must check it. When a person approves, the border turns solid black and the label becomes "Checked by Farhana Kabir".

### Answer input

The place for one test answer. Choices are full-width rows, at least 56 px high, with a round button; the chosen row has a thick black edge and a grey tint. Numbers and short answers have one line with a hint, and written answers a larger box. Fractions are always stacked, and a typed answer counts with English or Bangla digits.

### Time left

The time counts down in the corner of the test, with a bar for the questions answered. It counts only while the test is on screen and stops at 00:00. The buttons for the eight questions show a tick when answered, and the current one is marigold.

### Skill bars

One black bar for each topic with its percentage. The lowest one is red and has the word "lowest", so colour is never the only sign.

### Approval queue

The list on the left, the chosen item with Approve and Send back on the right, one below the other on a phone. The coordinator and the exam controller use the same one.

### Header

On every screen: the "Prototype" badge on the left; the bell and the person on the right. Student and guardian also have the language button. The bell shows the number of new messages and opens a list; each one leads to its screen. The person's menu has "Report a concern" and "Sign out".

### Presenter's panel

A sheet that opens and closes with the `H` key, and has no button on screen. It holds the eight days, "Next scene", the seven people, the language, "Start again" and, during the test, the internet switch and "Fill in Tuli's answers". It is only for the person who presents.

### Lists that open

Earlier tests and the question bank are lists where each row opens to its details. The whole row can be selected, and it has the same focus ring as a button.

### Calendar on paper

Twelve months with a key for the colours, then the tests and the holidays, on white A4 pages. It carries the "Prototype" badge, because paper leaves the app.

## Movement

Movement only shows what changed: ribbon ticks, a lesson moving to its new period, and a status changing. Do not animate page sections on load. Do not move cards on hover. Respect the reduced-motion setting.

## Writing

- Say what is happening and what to do next: "Class 5 needs a catch-up plan. Three lessons are left and there is one period before the test."
- A button says exactly what it does, and the confirmation uses the same word: "Publish plan", then "Plan published".
- Empty states tell people what comes next: "Nothing to approve. New items appear here when a teacher sends them."
- Errors give the fix and do not blame anyone: "No internet. Your answers are safe. Keep going."
- Dates look like "Thursday 22 April", with the year only when it is not 2027. Times use 24 hours: "10:30".

## Avoid

- Rows of identical rounded cards with soft grey shadows
- Gradients, glass effects, floating shapes, emoji and mascots
- A big number with a small label as the first thing on a screen
- Labels in capital letters, or text joined with middle dots
- Stock photos, or pictures of children

## Accessibility

- Touch targets are at least 48 px on student and guardian screens, at every width.
- Everything works with a keyboard, including the ribbon and routine grid.
- Status changes are announced to screen readers.
- Set `lang="bn"` on Bangla text.

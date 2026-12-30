# 03. Design system

## Direction

The interface borrows from things every Bangladeshi pupil knows: the green blackboard, the routine pinned to the wall and the exercise book with its margin line. It should feel calm, clear and well made. It is not a toy for young children, and it is not an office dashboard.

**One memorable thing: the year ribbon.** All 365 days of the school year in one strip. Every person sees the same ribbon, at the size that suits them. When a class is missed or a school closes, the ribbon changes. Keep everything around it quiet.

No official JAAGO brand file was available when this was written. All colours are in `design/tokens.css`, so brand colours can replace them in one place [TBC].

## Colour

| Token | Hex | Use |
|---|---|---|
| `--page` | #EAF0F1 | Page background |
| `--paper` | #FFFFFF | Lists, tables, sheets |
| `--ink` | #17233D | Text |
| `--ink-2` | #4B5871 | Supporting text |
| `--board` | #0E5148 | Main buttons, links, "done" |
| `--board-deep` | #093A34 | Desk side bar, live class background |
| `--marigold` | #FFC21A | Today, now, current step. Nothing else. |
| `--red` | #B0261C | Not held, behind, closed |
| `--blue` | #1F55A5 | Exams and tests |
| `--plum` | #6A4694 | Suggested by AI and waiting for a person |

Each meaning colour has a `-tint` for backgrounds. All text pairs in the token file reach a contrast of at least 5 to 1.

- Colour never carries meaning alone. Always add a word or an icon.
- Marigold is a background with `--ink` text on it. Never use marigold as text on a light background.
- One solid green button per screen area. Other buttons have a `--line-strong` border.

## Type

| Role | Font | Size and weight |
|---|---|---|
| Screen title | Anek Bangla | 28 px desktop, 22 px phone, 600 |
| Large number or time | Anek Bangla | 36 px, 600 |
| Section title | Anek Bangla | 18 px, 600 |
| Body | Hind Siliguri | 16 px, 400, line height 1.6 |
| Table and supporting text | Hind Siliguri | 14 px, 400 or 500 |

Both fonts cover Bangla and Latin letters, so the two languages look like one product. Student and guardian screens never go below 16 px, except day numbers in the calendar. Left-align text and right-align numbers in tables. Use sentence case everywhere, with no all-capital labels.

## Layout

**Phone shell (student, guardian).** Width 360 to 480 px in one column, with a bottom bar of four items. On a wide screen, show the same column centred, with the year ribbon to its left.

**Desk shell (teacher, office, exam controller).** A 216 px green side bar and a content area up to 1200 px wide. Work screens use a list on the left and the chosen item on the right. Under 900 px the side bar becomes a top menu, and the two columns stack.

**The margin line.** On day views, times sit in a left margin of 72 px, separated by one thin `--red` line, like an exercise book. Use this on day lists only.

Use dividers and space to group things. Do not put every group in its own rounded box. Only dialogs, sheets and the demo panel have a shadow.

## Main components

### Year ribbon

- **Wide:** one row of 365 ticks drawn as SVG, scaled to fill the width it has, with month names below. School days are 28 px tall, weekly holidays 8 px, holidays 16 px.
- **Phone:** twelve short rows, one per month.
- Colours: school day `--board`; holiday `--marigold-tint` with a `--marigold-ink` edge; exam `--blue`; weekly holiday `--line`; closed `--red`. Today has a marigold flag with the date.
- Days that have passed are at 45% opacity.
- Hover, tap or keyboard arrows show the date and label. Selecting a day opens it in the calendar.
- When the plan changes, only the affected ticks move or change colour, over `--move`.

### Day list

One row per period: time in the margin, subject mark, subject, lesson title, teacher and state. The current period has a marigold band and the action button. States: later, now, done, not held, moved, reserve.

### Subject mark

A 28 px square, `--r-cell` corners, `--board-tint` background, with the first Bangla letter of the subject: বা Bangla, ইং English, গ Mathematics, বি Science, ব Bangladesh and Global Studies, ধ Religion, শি Arts, স্বা Health, প Reading, ক্ল Club. The full subject name is always beside it.

### Routine grid

Days across the top, periods down the side, with square cells and thin lines. A break shows as a narrow row after period 3. Parallel classes stack inside one cell. Changed cells show the old text crossed out above the new text.

### Status label

An icon, a word and a tint. The only labels are: On time, At risk, Behind, Done, Not held, Moved, Waiting for approval, Approved, Date may change.

### Plan option

Used for the three catch-up plans. It shows a title, one sentence, a mini timeline of 15 to 22 April, three facts (reserve periods used, days the test moves, extra periods today), who must approve, and a "Choose this plan" button. The suggested plan comes first and gives its reason. All three have the same size and weight, so the teacher makes a real choice.

### Change list

Before and after, side by side: lesson, old date and period, new date and period, and when the class is back on plan. Always start with one sentence that gives the total.

### AI note

A plum dotted border and the words "Suggested by AI", followed by the source and who must check it. When a person approves, the border turns solid green and the label becomes "Checked by Farhana Kabir".

### Demo panel

A small tab at the right edge that opens a sheet. It holds the scene list, "Next scene", the five people, the demo clock, the internet switch, "Fill in Tuli's answers" and "Start again". It can be hidden with the `H` key while presenting.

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

- Touch targets are at least 48 px on phone screens.
- Everything works with a keyboard, including the ribbon and routine grid.
- Status changes are announced to screen readers.
- Set `lang="bn"` on Bangla text.

# Digital School prototype

A clickable prototype of an online school for Classes 1 to 10 in Bangladesh. It looks and works like the real product, for seven fictional people. Eight prepared days tell one story. It is for presenting and collecting feedback. All data is made up, and nothing is sent anywhere.

## Run it

You need Node.js. In this folder:

```
npm install
npm run build
npm run serve
```

Open `http://localhost:4173`. To change the code and see the result at once, use `npm run dev` and `http://localhost:3000` instead.

The finished site is the `out/` folder. Any static web host can show it. Put it at the root of a web address, because the links start with `/`. It cannot be opened by double-clicking a file.

## Use it

Open the address and choose an account on the sign-in page. Name and password are filled in already; nothing can be typed there. The app starts on a normal school day, Monday 12 April 2027 at 09:40. To see it as another person, use **Sign out** in the menu at the top right.

| Account | Can do |
|---|---|
| Tuli Akter, student | Join classes, homework, tests, results, calendar |
| Salma Khatun, guardian | Follow Tuli, messages, permissions, ask for re-marking |
| Farhana Kabir, teacher | Teach, attendance, absence, catch-up, questions, marking |
| Imtiaz Rahim, coordinator | Approvals, year plan, calendar, progress, missed lessons, closures |
| Shirin Sultana, exam controller | Papers, results, make-up tests |
| Rashed Mahmud, administrator | Admission, accounts |
| Laila Arzu, safeguarding focal person | Reports of a concern |

## Present it

Press **H** to open the presenter's panel, and again to close it. Nothing on screen shows that it exists, and it needs a keyboard. If the cursor is in a text field, click beside the field first.

| In the panel | What it does |
|---|---|
| Days in the story, Next scene | Sets the date, the person and everything that happened before |
| People | Shows the same moment as another person |
| Student and guardian language | English or Bangla. The other people's screens are in English. |
| Internet, Fill in Tuli's answers | Only on the day of the test |
| Start again | Returns everything to the beginning |

For the full story, open the panel, choose **Plan the year** and follow `docs/05-user-journeys.md`.

Good to know:

- What you do is kept in this browser, also after a reload. Use **Start again** before each presentation.
- Opening a day sets it back to its beginning. Things you did on another day are gone.
- All ten classes have a plan for the whole year. The topics of the nine classes besides Class 5 are made up. They are not the official syllabus.
- Dates and times belong to the story. The real date is never used.
- Please do not type real names or real concerns into the forms.

## Check it

| Command | What it does |
|---|---|
| `npm run lint`, `npm run typecheck` | Checks the code |
| `npm run test:unit` | Checks the data and the story, in seconds |
| `npm run test:walk` | Builds the site, then runs the eight scenes, the actions of any other day, and the screen size and accessibility checks in a browser |

The browser tests need Chromium once: `npx playwright install chromium`.

## Read more

`memory.md` says where the project stands, what was decided and what is still open. `CLAUDE.md` has the rules for changes, and `docs/` has the details.

Before a public showing, a native-speaking teacher must check the Bangla text.

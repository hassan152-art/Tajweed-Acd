# Tajweed Academy

| Folder | What it is | Runs on |
|---|---|---|
| `website/` | Public website (React) | http://localhost:5180 |
| `admin/` | Admin CMS (React) | http://localhost:5181/admin/ |
| `server/` | API (Node.js + Express + PostgreSQL) | http://localhost:4000 |
| `shared/seed.json` | Starting content: texts, courses, teachers, reviews, prices, 23 sessions, 18 names | |

## First run

```
cd server  && npm install && npm run setup   # creates server/.env with an admin email and a random password
cd website && npm install
cd admin   && npm install
```

Start all three (three terminals): `npm run dev` in `server`, `website` and `admin`.
Sign in to the admin with ADMIN_EMAIL and ADMIN_PASSWORD from `server/.env`, then change the password under **My account**.

## Database

- **No `DATABASE_URL`**: the server uses PGlite, PostgreSQL that runs inside Node. Data is kept in `server/.data`. Good for trying things out.
- **PostgreSQL installed on this computer** (the easy way): stop the server, then in `server` run `npm run use-postgres`. It asks for the password of the `postgres` user (typing is hidden), creates the `tajweed` database, copies everything from PGlite into it, and sets `DATABASE_URL` in `server/.env`. Then `npm run dev` again.
- **Real PostgreSQL by hand** (installed on the computer or on the hosting server):
  1. Create a database: `psql -U postgres -c "create database tajweed"`
  2. In `server/.env`: `DATABASE_URL=postgres://postgres:YOUR_PASSWORD@localhost:5432/tajweed`
  3. `npm run dev` in `server`. Tables are created and filled with the starting content on the first start.

`npm run seed -- --reset` puts the starting content back (keeps bookings and admins).

## One-time content updates

Scripts in `server/scripts` that change a running server's database through the admin API (admin email and password come from `server/.env`), and keep anything else the admin edited:

- `content-fixes.mjs`: the client's December 2026 review: WhatsApp number, no partner schools, free trial and free level check first, Tarbiya one-on-one in 30, 45 or 60 minutes, no "Most chosen", the Names of Allah course hidden until it has a price, teacher and ages. `node scripts/content-fixes.mjs --seed` fixes `shared/seed.json` instead.
- `real-reviews.mjs`: removes the sample reviews and adds the real ones from `shared/seed.json`.
- `one-teacher.mjs`: leaves only the teacher in `shared/seed.json` (Sualeha Maryam), removes the sample teachers and links the real reviews to her profile.
- `client-dec18.mjs`: the client's review and two videos of 18 December 2026: Rabiyya teaches Tarbiya, a live 60-minute group class with no free trial; three steps in How to begin; reviews say who and where. Run it after `content-fixes.mjs`, never before. `--seed` fixes `shared/seed.json` instead; `--ask` asks for the admin login, for when the live password differs from `server/.env`.

```
cd server
node --env-file=.env scripts/real-reviews.mjs http://localhost:4000
node --env-file=.env scripts/real-reviews.mjs https://tajweed-website-beta.vercel.app
```

## Admin dashboard

The first admin page shows what needs attention (new free trial requests, new consultations and messages, fees due, families without a login), requests per day for the last 14 days, where requests are (New to Enrolled), the latest requests, class reports and fees due, and totals. "+ Add a family" and "+ Class report" open an empty form; any admin list opens a new form with `?new` or an item with `?open=ID`.

## What the admin edits

Requests (free trial and consultation forms), website texts (hero, cycle words, ayah, steps, why choose us, partners, WhatsApp number, price calculator), courses, teachers, parent reviews, prices, Tarbiya modules and sessions, and the Names of Allah. Photos can be uploaded (JPEG, PNG or WebP, up to 4 MB, saved in the database).

## Going live

```
cd website && npm run build
cd admin   && npm run build
cd server  && npm start
```

The server then also serves the website at `/` and the admin at `/admin`. Put it behind HTTPS, set a strong `SESSION_SECRET`, and back up the database and `server/uploads`.

## Client demo

`cd website && npm run demo` makes `website/dist-demo/tajweed-demo.html`: one file with the starting content, no server needed. Its forms open WhatsApp instead of saving to the database.

## Online on Vercel

Everything is live at https://tajweed-website-beta.vercel.app (Vercel project `tajweed-website`, team `hassan-857d`):

- the website at `/`, the admin at `/admin`, the parent portal at `/parent-login`
- the API runs as one Vercel function (`server/src`), with a free Neon PostgreSQL database (`tajweed-db`) connected through the Vercel Marketplace
- uploaded files are kept in the database (Vercel has no disk). A file over 4 MB is sent in 3 MB pieces, up to 40 MB

The settings live in the Vercel project (Settings → Environment Variables), not in a file: `DATABASE_URL` (added by Neon), `SESSION_SECRET` (its own, different from the local one), and `ADMIN_EMAIL` / `ADMIN_PASSWORD` for the first admin (the same as in `server/.env`; change the password after the first login, in the admin under Account).

To put changes online, from this folder:

```
node online/build.mjs
cd online/out
vercel deploy --prod --yes
```

`online/build.mjs` builds the website and admin and puts them, with the server, into `online/out`. The database tables are created on the first request, and the starting content is added if the database is empty.

The older website-only preview (`npm run preview-site`, sample content, no server) still works for showing the design without a database.

## Parent portal

Families log in at `/parent-login` and see their portal at `/parent`: class times and the live class link, a report after every class (attendance, what was covered, homework, the teacher's note, stars), books and files, and fees.

How a family gets a login:

1. In the admin, open **Parent portal → Parents** and add the parent (name, email, WhatsApp number).
2. Open the parent and press **Make a login password**. The password is shown once; press **Send on WhatsApp**.
3. At the first login the parent must choose their own password. If they forget it, make a new one the same way.

Then add their children under **Students** (course, teacher, class times, class link), and after each class add a **Class report**. **Books and files** can be given to a whole course or to one student (PDF or MP3 up to 40 MB, or a Google Drive link for bigger files). **Fees** are added per parent.

### Counting the classes of a month

On each student choose the class days, the first class date and the fee for one class. `shared/schedule.js` then counts the classes of each month ("1/3"). The parent sees the count in the portal. When a month is complete, the dashboard shows it, with a button that makes the next month's fee (classes in that month × fee for one class).

### Text updates that run by themselves

`server/src/updates.js` runs once when the server starts. It changes only text that nobody edited in the admin, and keeps the earlier text in the `settings` table.

Passwords are stored only as scrypt hashes. Parent and admin logins use separate tokens, so a parent can never open the admin. `/parent?sample` shows a made-up sample family, to show the client what parents will see. Wrong passwords are limited to 10 tries in 15 minutes per address.

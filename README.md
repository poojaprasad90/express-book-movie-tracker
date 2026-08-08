# Book & Movie Catalogue

CST8326 · Assignment 2 — a full-stack, database-driven web app with full CRUD.

**Stack:** Node.js · Express · MongoDB (Mongoose) · Pug

Manage a personal catalogue of **books and movies** — create, list, view, edit,
and delete entries, with server-side validation.

## Quick Start

**How to run (identical on macOS and Windows):**
```
npm install
npm start        # → http://localhost:3000   (npm run dev for auto-reload)
```
No MongoDB install needed by default — it uses an in-process `mongodb-memory-server`
(auto-downloads the right binary per OS) and seeds sample data. For a real DB, set
`MONGODB_URI` in `.env` (local mongod or Atlas) and `npm run seed`.

**Cross-platform (Mac dev → Windows test):**
- npm scripts are plain `node`/`nodemon` (no Unix `VAR=val` syntax); config via `.env`.
- `.gitattributes` normalizes line endings (`eol=lf`).
- `node_modules` + `.env` are git-ignored → on Windows just `npm install && npm start`.

## Team
- Solo submission (approved by the professor).

## Features
- Full **CRUD** on catalogue entries (one `Item` collection covers both books & movies).
- **Create** (form + server-side validation), **Read** (list + detail views),
  **Update** (pre-filled edit form), **Delete** (with a confirmation prompt).
- Mongoose schema with 6 fields + validation (required fields, rating 1–5, Book/Movie enum).
- Pug **layout + partials** (nav, flash messages); all HTML is server-rendered.
- Flash messages and error handling (custom 404 + 500 pages — no crashes).
- Sample data seeded for the live demo.

## Schema (`Item`)
| Field    | Type   | Required | Notes                          |
|----------|--------|----------|--------------------------------|
| title    | String | yes      | name of the book or movie      |
| creator  | String | yes      | author (book) / director (movie) |
| genre    | String | yes      | e.g. Fiction, Sci-Fi, Drama    |
| rating   | Number | yes      | 1–5 (validated with min/max)   |
| review   | String | no       | optional personal notes        |
| type     | String | yes      | "Book" or "Movie"              |

## Project structure
```
app.js                        Express app + middleware + startup
config/db.js                  MongoDB connection (env URI or in-memory fallback)
models/Item.js                Mongoose schema + validation
controllers/itemsController.js
routes/items.js               RESTful routes
views/  layout.pug, partials/(nav, flash), items/(list, detail, form), error.pug
public/css/style.css
seedData.js                   sample data + seed function
seed.js                       CLI seeder (npm run seed)
```

## Requirements
- **Node.js 18+** (developed on Node 23) and npm.
- MongoDB is **optional** for local runs (see below).

## Setup & Run  (identical on macOS and Windows)

**1. Install**
```
npm install
```

**2. (Optional) configure the database**
Copy `.env.example` to `.env`. By **default you don't need to** — with no
`MONGODB_URI` set, the app starts an **in-process MongoDB**
(`mongodb-memory-server`) that auto-downloads the correct binary for your OS.
So it runs with **zero database install on both macOS and Windows** and seeds
sample data automatically on startup.

To use a **real, persistent** database instead, set `MONGODB_URI` in `.env`:
- Local mongod: `MONGODB_URI=mongodb://127.0.0.1:27017/bookmovie`
- MongoDB Atlas: `MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/bookmovie`

Then seed it once:
```
npm run seed
```

**3. Start**
```
npm start
```
Open http://localhost:3000

For auto-reload during development: `npm run dev`

## Cross-platform notes (Mac dev / Windows test)
- npm scripts use plain `node`/`nodemon` (no Unix-only `VAR=val node ...`), so
  they work in Windows `cmd`/PowerShell; configuration comes from `.env`.
- `.gitattributes` normalizes line endings (`eol=lf`) so files behave the same
  on both OSes.
- `node_modules` and `.env` are git-ignored; on Windows just clone/unzip,
  `npm install`, then `npm start`.

## Routes (CRUD)
| Method | Path              | Action                         |
|--------|-------------------|--------------------------------|
| GET    | /items            | list all entries (Read)        |
| GET    | /items/new        | show create form               |
| POST   | /items            | create                         |
| GET    | /items/:id        | entry detail (Read)            |
| GET    | /items/:id/edit   | show pre-filled edit form      |
| PUT    | /items/:id        | update (via method-override)   |
| DELETE | /items/:id        | delete (via method-override)   |

HTML forms POST with a hidden `_method` field to perform PUT/DELETE.

## Validation & errors
- Server-side validation via `express-validator` plus Mongoose schema rules.
- Invalid submissions re-render the form with error messages and the values you
  entered (nothing is lost).
- Bad ids and missing entries redirect with a flash message; unexpected errors
  render a 500 page instead of crashing.

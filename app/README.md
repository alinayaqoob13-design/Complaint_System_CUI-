# CampusCare — Campus Complaint and Maintenance Management System

COMSATS University Islamabad, Sahiwal Campus  
Software Project Management (CSE-494) — Final-term Project  
**Student:** Alina Yaqqoob · **Registration:** FA23-BSE-013

## Project scope

CampusCare contains exactly **three main functional modules**:

1. **Student complaint management:** secure demo login, validated complaint submission, tracking and chronological status history.
2. **Administrator complaint management:** campus complaint inbox, search/filtering, review, status updates and progress notes.
3. **Complaint summary:** live totals, category/status distribution, resolution rate and recent activity.

The two additional features are **search/filtering** and **CSV/JSON export**. No additional module is included.

## Technology and database

- React, TypeScript, Vite, Tailwind CSS and Radix/shadcn UI primitives.
- XAMPP PHP 8.2 API using PDO prepared statements and PHP sessions.
- One XAMPP MySQL/MariaDB database named `campuscare`.
- Exactly three related tables: `users`, `complaints` and `activity_logs`.
- Bcrypt password hashes; exports contain no password or password-hash field.
- COMSATS logo and official Sahiwal Campus photographs bundled locally.

The application uses no AI, cloud service, payment gateway, external runtime API or third-party automation integration.

## Demo accounts

| Role | Username | Password |
|---|---|---|
| Student | `student` | `student123` |
| Administrator | `admin` | `admin123` |

## Run with XAMPP

Requirements: Node.js 20 or later, npm, and XAMPP with PHP/MySQL.

1. Open the **XAMPP Control Panel** and start **MySQL**.
2. Open a terminal in this `app/` (or extracted `source/`) directory.
3. Run `npm ci` on the first setup.
4. Run `npm run dev`.
5. Open the local URL printed by Vite.

`npm run dev` starts the XAMPP PHP API at `127.0.0.1:8000` and the Vite frontend. Vite forwards `/api` requests to PHP. The first health check creates `campuscare`, its three tables and demonstration data automatically if they do not exist.

Host and port arguments are forwarded to Vite:

```bash
npm run dev -- --host 0.0.0.0 --port 7100
```

### Production build with local backend

```bash
npm run build
npm run preview
```

The preview command also starts the PHP API and forwards API requests. Keep XAMPP MySQL running. The application is a local academic project; no public deployment is required.

### phpMyAdmin and manual database import

If Apache is started in XAMPP, open `http://localhost/phpmyadmin` and select the `campuscare` database. The complete export is available at `../submission/database/campuscare-mysql.sql` during development, or `database/campuscare-mysql.sql` in the extracted submission package.

To restore manually, import that SQL file through phpMyAdmin. The standalone table definitions and initial seed data are in `schema.sql`. Automatic initialization is normally sufficient for a fresh setup.

Optional database configuration environment variables:

- `CAMPUSCARE_DB_HOST` — default `127.0.0.1`
- `CAMPUSCARE_DB_PORT` — default `3306`
- `CAMPUSCARE_DB_USER` — default `root`
- `CAMPUSCARE_DB_PASSWORD` — default empty for the local XAMPP demo
- `PHP_BINARY` — optional PHP executable override; otherwise `C:\xampp\php\php.exe` is detected

## Verification

```bash
npm run build
npm run lint
npm test
```

With the production preview running on port 4173:

```bash
npm run preview -- --host 127.0.0.1 --port 4173
# In another terminal:
node scripts/browser-qa.mjs
node scripts/api-qa.mjs
```

Final recorded result: **27 checks passed, 0 failed**:

- 5 Vitest unit/functional tests.
- 11 Chromium workflow and responsive-layout checks.
- 11 PHP API, authentication, authorization and validation checks.

The intentional wrong-password test produces an expected HTTP 401; it is reported separately from unexpected browser/network failures. Browser evidence is saved in `../submission/screenshots`, `../submission/test-results` and `../submission/database` during development.

## Reused assets

See `CREDITS.md` for software licenses and the official COMSATS image sources. University imagery is used only for this academic submission.

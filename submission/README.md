# CampusCare — Complete XAMPP Submission Package

CampusCare is a Campus Complaint and Maintenance Management System developed for the CSE-494 lab final at COMSATS University Islamabad, Sahiwal Campus. The application uses a COMSATS-inspired dark interface with official campus imagery and a local XAMPP PHP/MySQL backend.

**Student:** Alina Yaqqoob  
**Registration number:** FA23-BSE-013

## Package contents

- `source/` — React/TypeScript frontend, XAMPP PHP API, MySQL schema, automated tests, local assets and setup instructions.
- `working-application/` — Production frontend build. It requires the PHP/MySQL backend; use `npm run preview` from `source/`, not a standalone static server.
- `CampusCare-Project-Management-Report.docx` — Editable 38-page Word report with native headings, updateable TOC, dot leaders, page numbers and chapter-based captions.
- `CampusCare-Project-Management-Report.pdf` — Matching 42-page PDF following the template chapters: Introduction, Planning, Design, Implementation, Testing, Deployment, Close Report and References.
- `CampusCare-Project-Management-Report.html`, `report-content.json` and `report-assets/` — Structured report source, COMSATS logo and locally stored charts/diagrams.
- `database/campuscare-mysql.sql` — Populated XAMPP MySQL/MariaDB database dump containing the tested seven-complaint state.
- `database/schema.sql` — Executable schema and initial demonstration data.
- `database/campuscare-database.json` — Password-free JSON snapshot exported by the administrator workflow.
- `screenshots/` — Eight final desktop and mobile screenshots of the revised COMSATS interface.
- `test-results/` — Eleven browser checks, eleven API/security checks and the exported complaint-summary CSV.

## Demonstration accounts

| Role | Username | Password |
| --- | --- | --- |
| Student | `student` | `student123` |
| Administrator | `admin` | `admin123` |

## Run the application with XAMPP

Requirements: Node.js 20 or later, npm, and XAMPP with PHP/MySQL.

1. Open the **XAMPP Control Panel** and start **MySQL**.
2. Open a terminal in the extracted `source/` folder.
3. For the first setup, run `npm ci`.
4. Run `npm run dev`.
5. Open the local URL printed by Vite.

The command starts the XAMPP PHP API and Vite frontend together. On the first connection, CampusCare automatically creates the `campuscare` database, its three tables and initial demonstration records if they are missing.

To use the production frontend build:

```bash
npm run build
npm run preview
```

Keep XAMPP MySQL running during the demonstration. No public hosting, cloud service or external runtime API is required.

### View or restore through phpMyAdmin

1. Start **Apache** and **MySQL** in XAMPP.
2. Open `http://localhost/phpmyadmin`.
3. Select `campuscare` to inspect `users`, `complaints` and `activity_logs`.
4. To restore the tested state manually, import `database/campuscare-mysql.sql` through phpMyAdmin.

Additional configuration and verification instructions are in `source/README.md`.

## Verification

The final recorded verification passed **27 checks with 0 failures**:

- 5 Vitest unit/functional tests.
- 11 Chromium workflow, persistence, export and responsive-layout checks.
- 11 PHP API, authentication, authorization and server-side validation checks.

The intentional wrong-password case returns an expected HTTP 401. This expected rejection is distinguished from unexpected console and network failures.

To repeat the checks, follow `source/README.md`. The browser and API scripts expect the production preview at `http://127.0.0.1:4173`.

## Scope and data behavior

The system contains exactly three main modules:

1. Student complaint submission and tracking.
2. Administrator complaint and maintenance-status management.
3. Complaint summary reporting.

There are two roles: Student and Administrator. The only two additional features are search/filtering and CSV/JSON export.

One XAMPP MySQL/MariaDB database stores all application records in three related tables. PHP sessions preserve the signed-in account across refreshes. Students receive only their own complaints; status updates and full database exports are restricted to administrators on the server.

COMSATS photographs and the logo are bundled locally. Their official sources and software licenses are documented in `source/CREDITS.md`.

## Originality and demonstration

The report's project-specific narrative was written for CampusCare. The supplied mid-paper PDF was used as a formatting reference, not as a source of project prose. No particular third-party similarity percentage can be guaranteed without running the institution's approved plagiarism checker.

Before the viva, understand the XAMPP setup, PHP API, MySQL relationships and the student-to-administrator workflow. Perform the working demonstration yourself as required by the question paper.

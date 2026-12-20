"""Build and verify the clean CampusCare submission archive."""

from __future__ import annotations

import json
from pathlib import Path, PurePosixPath
import zipfile

ROOT = Path(__file__).resolve().parents[2]
APP = ROOT / "app"
SUBMISSION = ROOT / "submission"
ARCHIVE = SUBMISSION / "CampusCare-Complete-Submission.zip"

SCREENSHOTS = [
    "01-login.png",
    "02-student-dashboard.png",
    "03-complaint-form.png",
    "04-student-tracking.png",
    "05-admin-inbox.png",
    "06-admin-status-update.png",
    "07-summary-report.png",
    "08-mobile-student.png",
]
SOURCE_EXCLUSIONS = {
    ".git",
    ".vite",
    "__pycache__",
    "coverage",
    "dist",
    "node_modules",
    "playwright-report",
    "test-results",
}


def add_file(files: dict[str, Path], source: Path, destination: str) -> None:
    if not source.is_file():
        raise FileNotFoundError(f"Required submission file is missing: {source}")
    files[PurePosixPath(destination).as_posix()] = source


def add_tree(
    files: dict[str, Path],
    source_root: Path,
    destination_root: str,
    *,
    exclude: set[str] | None = None,
) -> None:
    if not source_root.is_dir():
        raise FileNotFoundError(f"Required submission folder is missing: {source_root}")
    excluded = exclude or set()
    for source in sorted(source_root.rglob("*")):
        if not source.is_file():
            continue
        relative = source.relative_to(source_root)
        if any(part in excluded for part in relative.parts):
            continue
        add_file(files, source, f"{destination_root}/{relative.as_posix()}")


def collect_files() -> dict[str, Path]:
    files: dict[str, Path] = {}
    add_tree(files, APP, "source", exclude=SOURCE_EXCLUSIONS)
    add_tree(files, APP / "dist", "working-application")
    add_tree(files, SUBMISSION / "report-assets", "report-assets")
    add_tree(files, SUBMISSION / "database", "database")
    add_tree(files, SUBMISSION / "test-results", "test-results")

    for name in (
        "README.md",
        "CampusCare-Project-Management-Report.pdf",
        "CampusCare-Project-Management-Report.docx",
        "CampusCare-Project-Management-Report.html",
        "report-content.json",
        "report-page-map.json",
    ):
        add_file(files, SUBMISSION / name, name)

    for name in SCREENSHOTS:
        add_file(files, SUBMISSION / "screenshots" / name, f"screenshots/{name}")
    return files


def verify_archive(required_entries: set[str]) -> None:
    with zipfile.ZipFile(ARCHIVE, "r") as archive:
        corrupt = archive.testzip()
        if corrupt is not None:
            raise RuntimeError(f"Corrupt ZIP entry: {corrupt}")

        names = set(archive.namelist())
        missing = required_entries - names
        if missing:
            raise RuntimeError(f"ZIP is missing required entries: {sorted(missing)}")
        if any("node_modules/" in name or name.startswith("source/dist/") for name in names):
            raise RuntimeError("ZIP contains excluded dependencies or duplicate build output")
        if any("qa-failure" in name or "pdf-qa" in name for name in names):
            raise RuntimeError("ZIP contains temporary QA artifacts")

        database = json.loads(archive.read("database/campuscare-database.json"))
        if database.get("database") != "campuscare" or database.get("version") != 2:
            raise RuntimeError("Unexpected MySQL database identity in archived export")
        if database.get("databaseType") != "MySQL / MariaDB (XAMPP)":
            raise RuntimeError("The export is not identified as XAMPP MySQL/MariaDB")
        if not {"users", "complaints", "activityLogs"}.issubset(database):
            raise RuntimeError("Archived database is missing a required data collection")
        if len(database["complaints"]) != 7:
            raise RuntimeError("Archived database does not contain the seven tested complaints")
        if not any(item.get("id") == "CC-2026-007" for item in database["complaints"]):
            raise RuntimeError("Submitted test complaint is missing from archived database")
        if any("password" in user or "password_hash" in user for user in database["users"]):
            raise RuntimeError("Password data must not appear in the database export")
        primary_student = next(user for user in database["users"] if user.get("id") == "USR-STU-001")
        if primary_student.get("name") != "Alina Yaqqoob":
            raise RuntimeError("The primary student name is not personalized correctly")
        if primary_student.get("registrationNo") != "FA23-BSE-013":
            raise RuntimeError("The primary student registration number is incorrect")
        if any(
            item.get("studentName") != "Alina Yaqqoob" or item.get("registrationNo") != "FA23-BSE-013"
            for item in database["complaints"]
            if item.get("studentId") == "USR-STU-001"
        ):
            raise RuntimeError("A primary-student complaint has an outdated student name")
        if any(item.get("actorName") == "Areeba Khan" for item in database["activityLogs"]):
            raise RuntimeError("Activity history contains the previous student name")

        report_html = archive.read("CampusCare-Project-Management-Report.html").decode("utf-8")
        if "Alina Yaqqoob" not in report_html or "FA23-BSE-013" not in report_html:
            raise RuntimeError("The report cover is missing personalized student details")
        if "color: #245f4e" in report_html or "color: #66736d" in report_html:
            raise RuntimeError("The report still contains colored document text")
        if "body { margin: 0; padding: 0; color: #000; background: #fff;" not in report_html:
            raise RuntimeError("The report is missing its black-and-white document theme")
        if not all(marker in report_html for marker in ("LAB FINAL", "List of Tables", "List of Figures", "mysql-schema.png", 'id="references"')):
            raise RuntimeError("The report is missing template formatting, MySQL evidence or references")
        csv_summary = archive.read("test-results/complaint-summary.csv").decode("utf-8")
        if (
            "Alina Yaqqoob" not in csv_summary
            or "FA23-BSE-013" not in csv_summary
            or "Areeba Khan" in csv_summary
            or "FA23-BSE-001" in csv_summary
        ):
            raise RuntimeError("The CSV summary contains incorrect student details")

        results = json.loads(archive.read("test-results/browser-test-results.json"))
        if results.get("summary") != {"passed": 11, "failed": 0}:
            raise RuntimeError("Browser QA summary does not show eleven passing checks")
        if len(results.get("checks", [])) != 11:
            raise RuntimeError("Browser QA check list is incomplete")
        if results.get("consoleErrors") or results.get("failedResponses"):
            raise RuntimeError("Archived browser QA contains unexpected runtime errors")

        api_results = json.loads(archive.read("test-results/api-test-results.json"))
        if api_results.get("summary") != {"passed": 11, "failed": 0}:
            raise RuntimeError("API/security QA does not show eleven passing checks")
        if len(api_results.get("checks", [])) != 11:
            raise RuntimeError("API/security QA check list is incomplete")

        overlap = json.loads(archive.read("test-results/reference-overlap-check.json"))
        if not overlap.get("not_an_official_plagiarism_score"):
            raise RuntimeError("Reference overlap must not be presented as an official plagiarism score")
        if overlap["5_word_shingles"]["current_report_overlap_percent"] >= 30:
            raise RuntimeError("Direct wording overlap with the supplied reference exceeds the requested limit")

        sql_dump = archive.read("database/campuscare-mysql.sql").decode("utf-8")
        schema = archive.read("database/schema.sql").decode("utf-8")
        if "CC-2026-007" not in sql_dump or "CREATE TABLE" not in sql_dump:
            raise RuntimeError("Populated MySQL dump is incomplete")
        if not all(table in schema for table in ("users", "complaints", "activity_logs")):
            raise RuntimeError("Executable MySQL schema is missing a required table")

        word_report = archive.read("CampusCare-Project-Management-Report.docx")
        if word_report[:2] != b"PK":
            raise RuntimeError("The editable Word report is not a valid DOCX package")
        report_content = json.loads(archive.read("report-content.json"))
        if len(report_content.get("chapters", [])) != 8:
            raise RuntimeError("The report does not contain all eight template chapters")

        if archive.read("CampusCare-Project-Management-Report.pdf")[:5] != b"%PDF-":
            raise RuntimeError("The archived report is not a valid PDF file")
        if archive.read("working-application/index.html") == b"":
            raise RuntimeError("The production application entry point is empty")

        print(f"Verified {len(names)} ZIP entries; CRC checks passed.")
        print("Verified 7 complaints, 27 checks, MySQL exports and final DOCX/PDF.")
        print(f"Archive size: {ARCHIVE.stat().st_size / (1024 * 1024):.2f} MiB")


def main() -> None:
    files = collect_files()
    ARCHIVE.unlink(missing_ok=True)
    with zipfile.ZipFile(ARCHIVE, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for destination, source in sorted(files.items()):
            archive.write(source, destination)
    verify_archive(set(files))
    print(f"Created: {ARCHIVE}")


if __name__ == "__main__":
    main()

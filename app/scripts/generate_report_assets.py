from pathlib import Path
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "submission" / "report-assets"
OUT.mkdir(parents=True, exist_ok=True)
GREEN = "#238467"
DARK = "#26332f"
LIGHT = "#edf5f1"
AMBER = "#d59b36"
BLUE = "#548da3"

plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 10, "axes.titleweight": "bold"})

# Three-day Gantt chart
activities = [
    ("Initiation, charter and scope", 0.0, 0.55, "Day 1"),
    ("UI/UX and database design", 0.35, 0.65, "Day 1"),
    ("React/PHP setup and XAMPP MySQL", 0.75, 0.75, "Day 1–2"),
    ("Student complaint module", 1.0, 0.9, "Day 2"),
    ("Admin and summary modules", 1.55, 0.85, "Day 2–3"),
    ("Testing and defect correction", 2.0, 0.55, "Day 3"),
    ("PM report and evidence", 2.15, 0.55, "Day 3"),
    ("Demonstration and closure", 2.7, 0.3, "Day 3"),
]
fig, ax = plt.subplots(figsize=(11, 5.8))
for i, (task, start, duration, _) in enumerate(activities):
    y = len(activities) - i - 1
    ax.barh(y, duration, left=start, height=0.55, color=GREEN if i < 5 else BLUE)
    ax.text(start + 0.04, y, f"{duration:.2f}d", va="center", ha="left", color="white", fontsize=8, fontweight="bold")
ax.set_yticks(range(len(activities)), [a[0] for a in activities][::-1])
ax.set_xticks([0, 1, 2, 3], ["Day 1 start", "Day 2 start", "Day 3 start", "Close"])
ax.set_xlim(0, 3.05)
ax.set_title("CampusCare — Three-Day Project Schedule", loc="left", color=DARK, pad=16)
ax.grid(axis="x", alpha=.25)
ax.set_axisbelow(True)
for spine in ax.spines.values(): spine.set_visible(False)
fig.tight_layout()
fig.savefig(OUT / "gantt-chart.png", dpi=180, bbox_inches="tight", facecolor="white")
plt.close(fig)

# Work breakdown structure
fig, ax = plt.subplots(figsize=(12, 6.2))
ax.set_xlim(0, 12); ax.set_ylim(0, 7); ax.axis("off")
def box(x, y, w, h, text, color=LIGHT, edge=GREEN, size=9):
    patch = FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.02,rounding_size=0.04", facecolor=color, edgecolor=edge, linewidth=1.2)
    ax.add_patch(patch)
    ax.text(x+w/2, y+h/2, text, ha="center", va="center", fontsize=size, color=DARK, fontweight="bold" if y > 4 else "normal")
box(3.5, 5.7, 5, .75, "1.0 CampusCare Project", color="#dcece5", size=11)
parents = [(0.5, "2.0 Management\n& Design"), (4.5, "3.0 Application\nDevelopment"), (8.5, "4.0 Quality\n& Closure")]
for x, text in parents:
    box(x, 3.8, 3, .9, text)
    ax.plot([6, x+1.5], [5.7, 4.7], color="#7c9188", lw=1)
children = [
    (0.5, ["2.1 Charter & scope\n2.2 WBS / schedule\n2.3 UI & DB design"]),
    (4.5, ["3.1 Student module\n3.2 Admin module\n3.3 Summary module"]),
    (8.5, ["4.1 Test & fix\n4.2 Evidence & report\n4.3 Demo & closure"]),
]
for x, lines in children:
    for j, line in enumerate(lines[0].split("\n")):
        box(x, 2.65-j*.85, 3, .58, line, color="#f7f9f8", edge="#9fb3aa", size=8.5)
        ax.plot([x+1.5, x+1.5], [3.8, 3.23-j*.85], color="#a4b3ac", lw=.8)
ax.set_title("Work Breakdown Structure (Deliverable-Oriented)", loc="left", color=DARK, pad=12)
fig.tight_layout()
fig.savefig(OUT / "wbs.png", dpi=180, bbox_inches="tight", facecolor="white")
plt.close(fig)

# Earned Value Management snapshot
fig, ax = plt.subplots(figsize=(10.5, 5.4))
labels = ["Planned Value\n(PV)", "Earned Value\n(EV)", "Actual Cost\n(AC)"]
values = [14840, 13780, 14600]
bars = ax.bar(labels, values, color=[BLUE, GREEN, AMBER], width=.55)
for bar, value in zip(bars, values):
    ax.text(bar.get_x()+bar.get_width()/2, value+280, f"PKR {value:,}", ha="center", fontweight="bold", color=DARK)
ax.set_ylim(0, 18000); ax.set_ylabel("Budgeted / actual cost (PKR)")
ax.set_title("EVM Snapshot at End of Day 2 — SPI 0.93, CPI 0.94", loc="left", color=DARK, pad=16)
ax.grid(axis="y", alpha=.2); ax.set_axisbelow(True)
for spine in ax.spines.values(): spine.set_visible(False)
fig.tight_layout()
fig.savefig(OUT / "evm.png", dpi=180, bbox_inches="tight", facecolor="white")
plt.close(fig)

# Stakeholder power-interest analysis
fig, ax = plt.subplots(figsize=(10, 6))
ax.set_xlim(0, 10); ax.set_ylim(0, 10)
ax.axvline(5, color="#a8b4ae"); ax.axhline(5, color="#a8b4ae")
ax.fill_between([5,10], 5, 10, color="#e2f0e9")
ax.fill_between([0,5], 5, 10, color="#f4f1e7")
ax.fill_between([5,10], 0, 5, color="#eaf1f4")
points = {
    "Course Instructor": (8.7, 9.0), "Campus Administrator": (8.0, 7.5),
    "Head of Department": (7.0, 5.8), "Students": (3.0, 8.0),
    "Maintenance Team": (4.0, 6.2), "Lab Attendants": (3.4, 3.4),
    "Student Representative": (6.2, 4.1),
}
for name, (x,y) in points.items():
    ax.scatter(x,y,s=85,color=GREEN,zorder=3)
    ax.annotate(name,(x,y),xytext=(6,6),textcoords="offset points",fontsize=9,color=DARK)
ax.text(9.7,9.6,"MANAGE CLOSELY",ha="right",fontsize=9,fontweight="bold",color=GREEN)
ax.text(.3,9.6,"KEEP SATISFIED",fontsize=9,fontweight="bold",color="#887334")
ax.text(9.7,.35,"KEEP INFORMED",ha="right",fontsize=9,fontweight="bold",color=BLUE)
ax.text(.3,.35,"MONITOR",fontsize=9,fontweight="bold",color="#66736d")
ax.set_xlabel("Interest in project →"); ax.set_ylabel("Power / influence →")
ax.set_title("Stakeholder Power / Interest Analysis", loc="left", color=DARK, pad=16)
ax.set_xticks([]); ax.set_yticks([])
for spine in ax.spines.values(): spine.set_visible(False)
fig.tight_layout()
fig.savefig(OUT / "power-interest.png", dpi=180, bbox_inches="tight", facecolor="white")
plt.close(fig)

# Verification results
fig, ax = plt.subplots(figsize=(10.5, 4.8))
suites = ["Unit / functional tests", "Browser workflow checks", "API and authorization checks"]
passed = [5, 11, 11]
bars = ax.barh(suites, passed, color=[GREEN, BLUE], height=.45)
for bar, value in zip(bars, passed):
    ax.text(value+.2, bar.get_y()+bar.get_height()/2, f"{value} passed", va="center", fontweight="bold", color=DARK)
ax.set_xlim(0, 13); ax.set_xlabel("Passed checks (0 failed)")
ax.set_title("Final Verification Results — 27 Checks Passed", loc="left", color=DARK, pad=16)
ax.grid(axis="x", alpha=.2); ax.set_axisbelow(True)
for spine in ax.spines.values(): spine.set_visible(False)
fig.tight_layout()
fig.savefig(OUT / "test-results.png", dpi=180, bbox_inches="tight", facecolor="white")
plt.close(fig)

# MySQL relational schema
fig, ax = plt.subplots(figsize=(11.5, 5.8))
ax.set_xlim(0, 12); ax.set_ylim(0, 7); ax.axis("off")
def schema_box(x, title, fields):
    patch = FancyBboxPatch((x, 1.2), 3.35, 4.3, boxstyle="square,pad=0.02", facecolor="#f7f9fc", edgecolor="#344f83", linewidth=1.4)
    ax.add_patch(patch)
    ax.add_patch(plt.Rectangle((x, 4.65), 3.35, .85, facecolor="#344f83", edgecolor="#344f83"))
    ax.text(x+1.675, 5.08, title, ha="center", va="center", color="white", fontsize=12, fontweight="bold")
    for index, field in enumerate(fields):
        ax.text(x+.18, 4.3-index*.55, field, ha="left", va="center", color="#17243a", fontsize=9, family="monospace")
schema_box(.25, "users", ["PK  id", "UQ  username", "    password_hash", "    name / registration_no", "    role / department"])
schema_box(4.3, "complaints", ["PK  id", "FK  student_id", "    title / category", "    location / priority", "    status / timestamps"])
schema_box(8.35, "activity_logs", ["PK  id", "FK  complaint_id", "FK  actor_id", "    status / note", "    created_at"])
ax.annotate("", xy=(4.3, 3.35), xytext=(3.6, 3.35), arrowprops=dict(arrowstyle="->", color="#344f83", lw=1.7))
ax.annotate("", xy=(8.35, 2.75), xytext=(7.65, 2.75), arrowprops=dict(arrowstyle="->", color="#344f83", lw=1.7))
ax.text(3.95, 3.55, "1:N", fontsize=9, color="#344f83", ha="center")
ax.text(8.0, 2.95, "1:N", fontsize=9, color="#344f83", ha="center")
ax.set_title("CampusCare XAMPP MySQL / MariaDB Relational Schema", loc="left", color="#17243a", pad=14, fontweight="bold")
fig.tight_layout()
fig.savefig(OUT / "mysql-schema.png", dpi=180, bbox_inches="tight", facecolor="white")
plt.close(fig)

print(f"Generated report assets in {OUT}")

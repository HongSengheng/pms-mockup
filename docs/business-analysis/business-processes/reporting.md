# Management and reporting

**Menus:**
- Dashboard (`dashboard`)
- Work Package (`myturn`)
- Reports → Management (`managementreport`), Admin / Data Quality (`adminreport`)
- Project Control → Timesheet (`timesheet`); every team page → Timesheet

**Files:** [js/pages.js](../../../js/pages.js) (dashboard, management summary, admin report, CSV export), [js/myturn.js](../../../js/myturn.js), [js/workflows.js](../../../js/workflows.js) (role workspace, report tabs), [js/timesheet.js](../../../js/timesheet.js)
**API:** none (client-side only)

## Current implementation

### Dashboard

Top to bottom (`dashboardPage`, [pages.js:1353-1368](../../../js/pages.js#L1353-L1368)):

1. **Role workspace line.** One sentence for the selected role, with links to its main screens (`FOCUS`, `focusOf`, [workflows.js:363-386](../../../js/workflows.js#L363-L386)).
2. **Waiting on you.** The first six items of Work Package, with a link to all of them (`waitingOnYou`, [pages.js:1347-1351](../../../js/pages.js#L1347-L1351)).
3. **Project versions in progress.** For each version not signed off: the stage strip (Planning, Execution, Release, Sign-off), progress, health (or the pause) and target.
4. **Totals.** Projects, queue items (planned and unplanned), open versions, and projects at risk or critical.

### Work Package

Every step where it is the selected role's turn to act (`myTurnItems`, [myturn.js:21-113](../../../js/myturn.js#L21-L113)). The administrator sees every role's turns. Items are sorted most urgent first (ticket priority), then the newest. Each row shows the reference, what to do with the ticket's Khmer and English titles, the status, how long it has waited (red when long) and a button that does the step.

| Tab | Examples | Who |
|---|---|---|
| Decisions | Record management's decision on an action or request; review and sign a sign-off; record the Deputy Director's or Director's signature on a charter or sign-off | PM (Director and Deputy Director if they use it) |
| Tickets & teams | Decide when to start waiting teams (not QA, which starts with an approved FQA); pick up and choose the crew (one card per project); start the work; complete the review; overdue tasks | PM, chiefs, leaders, members |
| Initialization & charters | Draft, finalize or revise project initialization (or continue a saved draft); set the version; create the charter or finish a saved charter draft; sign the charter as PM | Dev Leader, PM |
| Requests | Sign a DBR001, FQA03 or FQA04 at your step of its route (DBR001: R&D Chief, PM, DB officer, DB deputy chief, DB Chief; FQA: R&D deputy chief, PM, R&D Chief, Deputy Director, QA Leader; the PM also decides on a QA Leader's rejection; a deputy chief sees only the projects their chief assigned); assign testers; test; verify; fix and retest; record the UAT decision and the PM's and Director's production approval; collect missing FQA03 documents; attach the approval document; deploy; assign or do a DB request; revise a returned request | PM, Deputy Director, chiefs, deputy chiefs, QA, Dev Leader, Deployment, DB |
| Meetings | Meeting with the requester today or tomorrow; record a meeting whose planned date has passed, or set a new date | PM, Coordinator |
| Timesheets | Review (chief), approve (PM), fix a returned sheet (its officer) | Chiefs, PM, the sheet's officer |
| Follow-up | Prepare the sign-off; resolve an open High risk; overdue tasks | PM, task owners |

The menu shows the count beside *Work Package*, refreshed on every page change (`refreshTurnCount`, [myturn.js:165-171](../../../js/myturn.js#L165-L171)). **Status: Implemented.**

```mermaid
flowchart TD
  S(["Officer opens Dashboard or Work Package"]) --> R["System reads the selected role"]
  R --> W["Collect turns from tickets, team assignments,<br/>initializations, charters, sign-offs, QA and DB requests,<br/>timesheets, risks, tasks"]
  W --> F["Keep the turns of this role<br/>(administrator: all)"]
  F --> O["Sort: priority, then newest"]
  O --> Q{"Any items?"}
  Q -->|"No"| N["Nothing is waiting on you"]
  Q -->|"Yes"| L["List with reference, what to do,<br/>status, waiting since, action button"]
  L --> A["Officer does the step from the list"]
  R --> V["For each version not signed off:<br/>stage from the SDLC plan"]
  V --> T["Versions in progress table"]
```

### Management report

The page has a live summary and eight report tabs, each with *Export CSV* ([pages.js:1198-1208](../../../js/pages.js#L1198-L1208), `REPORTS` [workflows.js:319-354](../../../js/workflows.js#L319-L354)).

| Part | Data | Status |
|---|---|---|
| *Management summary*: tasks, done, overdue, completion %, grouped by bureau, work unit, project / version or officer | Live from tasks | Implemented |
| *Portfolio & Delivery*: every version with its PM, status, health, target against the approved baseline, progress and where it is | Live | Implemented |
| *Backlog & Action Plan*: every ticket, most urgent first, with decision, teams and status | Live | Implemented |
| *SDLC Bottlenecks*: activities blocked, delayed or past due in running versions | Live | Implemented |
| *Risks & Exceptions*: open risks, overdue tasks and health warnings | Live | Implemented |
| *Approvals & Signatures*: decisions to record, charters and sign-offs waiting for a signature, releases waiting for approval | Live | Implemented |
| *QA & Releases*: every build of every version with its request, stage and RQA05 | Live | Implemented |
| *Jenkins Build & DEV*: builds run from Build & Deploy | Live (simulated builds) | Implemented |
| *GitLab Activity*: commits, branches, open MRs per repository | Fixed rows, labelled sample data | UI Only |

Coverage of the reporting needs in the brief:

| Need | Status |
|---|---|
| Project portfolio | Implemented (Portfolio & Delivery, dashboard) |
| Version progress | Implemented (calculated from tasks; SDLC progress separately) |
| Team workload | Partial (task counts by officer or work unit; timesheet hours by ticket and BA code) |
| Task progress | Implemented (task %, management summary) |
| Jenkins reports | Implemented on simulated builds |
| GitLab reports | UI Only |

### Admin / data quality report

Live counts (`adminReport`, [pages.js:1383-1389](../../../js/pages.js#L1383-L1389)) of inactive accounts, tasks owned by no active officer, overdue tasks and versions without a charter. **Status: Implemented.** The last check also counts versions whose ticket said no charter is required (W2).

### Weekly timesheets

One sheet per officer per week. The sheet starts filled with the officer's tasks that were active that week; *Fill suggested hours* shares 8 hours a day across them. The officer corrects the hours and submits. The bureau chief reviews, then the PM approves; either can return the sheet with a reason ([timesheet.js:1-8](../../../js/timesheet.js#L1-L8)).

```mermaid
flowchart TD
  S(["Week of work"]) --> M1
  subgraph TM["Officer (chief, leader or member)"]
    M1["Open the week's sheet:<br/>rows = tasks active that week + Other"]
    M2["Fill suggested hours (8 a day)<br/>and correct"]
    M3["Save draft or Submit"]
    M4["Fix and resubmit"]
  end
  subgraph SYS["System"]
    V{"Any day over 24 h?<br/>Any hours at all?"}
    X["Alert"]
  end
  subgraph CH["Bureau chief (own bureau)"]
    C1["Review"]
  end
  subgraph PM["Project Manager"]
    P1["Approve"]
  end
  M1 --> M2 --> M3 --> V
  V -->|"No"| X
  V -->|"Yes"| S1["In Review"] --> C1
  C1 -->|"Reviewed"| P1 --> A(["Approved"])
  C1 -->|"Return (reason)"| R["Returned"]
  P1 -->|"Return (reason)"| R
  R --> M4 --> M3
```

| Step | Evidence | Status |
|---|---|---|
| Rows from the officer's tasks active each day; an *Other* row | `sheetRows`, `taskActiveOn` [timesheet.js:53-66](../../../js/timesheet.js#L53-L66) | Implemented |
| Suggested hours: 8 a day in half hours; days still to come stay empty | `suggestHours` [timesheet.js:61-69](../../../js/timesheet.js#L61-L69) | Implemented |
| Submit: no day over 24 hours; at least some hours | `saveSheet` [timesheet.js:126-136](../../../js/timesheet.js#L126-L136) | Implemented |
| Review (chief of the officer's bureau), approve (PM), return with reason (either) | `decideSheet`, `canReviewFor` [timesheet.js:138-140](../../../js/timesheet.js#L138-L140), [timesheet.js:71-79](../../../js/timesheet.js#L71-L79) | Implemented |
| Week view per team and for all officers, with status counts | `timesheetView`, `timesheetMain` [timesheet.js:155-194](../../../js/timesheet.js#L155-L194) | Implemented |
| Hours by ticket and BA code (submitted sheets) | `hoursByWork` [timesheet.js:167-181](../../../js/timesheet.js#L167-L181) | Implemented |
| Hours on a version | `versionHours` [timesheet.js:183-189](../../../js/timesheet.js#L183-L189) | Implemented |

Sheet statuses: `Draft`, `In Review`, `Reviewed`, `Approved`, `Returned`.

### Export

Every register and report panel has *Export CSV*. Only the visible rows are exported, and formula-like cells are escaped (`exportCsv`, [pages.js:787-799](../../../js/pages.js#L787-L799)). **Status: Implemented.**

## Observations

- **GitLab activity is the only report on sample data.**
- **There is no per-officer workload view** that combines open tasks, SDLC activities and ticket assignments.
- **Anyone with the fill permission can open another officer's sheet**; there is no sign-in to limit it to their own.

## Proposed improvements

1. Feed the GitLab report from repository data.
2. Add a workload view per officer and per bureau.
3. Limit timesheet entry to the signed-in officer once sign-in exists.
4. Count versions without a charter only where one is required.

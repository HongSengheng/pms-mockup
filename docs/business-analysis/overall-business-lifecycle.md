# Overall business lifecycle

## Current implementation

The sidebar groups the screens in lifecycle order ([index.html:13-60](../../index.html#L13-L60)): Dashboard → Work Queue → Initiation & Planning → Execution → Release & Handover → Project Control → Reports → Administration. The dashboard's stage strip uses four phases for each version: Planning, Execution, Release and Sign-off (`PHASES`, [js/pages.js:1136-1141](../../js/pages.js#L1136-L1141)).

The diagram shows the path a piece of work takes through the screens. Dashed lines are hand-offs that happen outside the system and are recorded by the PM.

```mermaid
flowchart TD
  S(["Work identified"]) --> Q{"Planned?"}
  Q -->|"Yes"| AP["PM registers Action Plan item<br/>AP-nnn (Draft)"]
  Q -->|"No, urgent"| UP["PM registers Unplanned Request<br/>UP-nnn (Pending Director)"]
  AP -.->|"management approves"| DEC1["PM records decision:<br/>who, date, DT / MoM"]
  UP -.->|"management decides"| DEC2["PM records decision:<br/>Approved / Rejected / Deferred"]
  DEC2 -->|"Rejected"| STOP(["Stops"])
  DEC2 -->|"Deferred"| UP
  DEC1 --> ASSIGN
  DEC2 -->|"Approved"| ASSIGN["PM assigns SDLC teams<br/>(any of 9), start now or later"]
  ASSIGN --> PICK["Each bureau chief picks up<br/>their team and chooses the crew"]
  PICK --> BA["BA: one card per BA code,<br/>Flow then UI/UX, user demo, printed"]
  PICK --> DEVT["Development picked up"]
  DEVT --> INIT["Dev Leader drafts<br/>project initialization"]
  INIT --> FIN{"PM finalizes?"}
  FIN -->|"Return"| INIT
  FIN -->|"Finalize"| CREATE["System creates project, version,<br/>tasks; related teams join as Waiting"]
  CREATE --> CHQ{"Charter required?"}
  CHQ -->|"Yes"| CHARTER["PM drafts charter:<br/>scope + SDLC delivery plan"]
  CHARTER --> SIGN["Signatures: PM → Deputy Director → Director<br/>(Director's recorded by the PM)"]
  SIGN --> BASE["Plan frozen as baseline"]
  CHQ -->|"No"| PLAN["PM plans the SDLC<br/>on Version Detail → Delivery"]
  BASE --> EXEC
  PLAN --> EXEC["Teams work their boards:<br/>tasks and %, SDLC activity status"]
  EXEC --> DBR["Dev Leader → DB team: DBR001"]
  EXEC --> JEN["Dev Leader: Jenkins build to DEV<br/>(simulated)"]
  EXEC --> QAR["Dev Leader → QA: FQA03 Beta n / Release,<br/>FQA04 small update"]
  QAR --> UAT["Dev Leader → R&D Chief → PM confirm<br/>→ QA tests → verify → RQA05"]
  UAT -.->|"management approves"| MGMT["PM records production approval"]
  UAT -->|"Beta not deployed"| KEEP(["Kept as test build"])
  MGMT --> PROD["Deployment team releases<br/>to production"]
  EXEC --> REL["Instruction, Media, Training<br/>team boards"]
  PROD --> DONE["Every ticket of the version Completed"]
  REL --> DONE
  DONE --> SO["Sign-off: PM reviews and signs<br/>→ Deputy Director → Director"]
  SO --> E(["Version Closed"])
  EXEC -.-> RPT["Dashboard, Work Package, reports,<br/>weekly timesheets"]
```

### Stages and how complete each one is

| Stage | Screens | Status | Detail |
|---|---|---|---|
| Department backlog / action plan | Action Plan, Unplanned Requests, Work Package | **Implemented** | [backlog-action-plan.md](business-processes/backlog-action-plan.md) |
| Business analysis | Business Analyst | **Implemented** | [business-analysis.md](business-processes/business-analysis.md) |
| Project / version initiation | Project Initialization, Project Charter, Projects & Versions | **Implemented** | [project-management.md](business-processes/project-management.md), [version-management.md](business-processes/version-management.md) |
| Configurable SDLC | Charter Detail, Version Detail → Delivery, SDLC Overview | **Implemented**; activity status not linked to team boards | [sdlc-workflow.md](business-processes/sdlc-workflow.md) |
| Development / GitLab / Jenkins | Development (Board, Requests, Build & Deploy), Database (DB Requests) | **Partial**: DBR001 implemented, Jenkins simulated, GitLab **UI Only** | [development-integration.md](business-processes/development-integration.md) |
| QA / UAT | Quality Assurance → QA Requests & UAT | **Implemented** | [qa-uat.md](business-processes/qa-uat.md) |
| Production deployment | QA request (production steps), Deployment board | **Implemented** | [qa-uat.md](business-processes/qa-uat.md#production-approval-and-deployment) |
| Release, handover and sign-off | Instruction, Media, Training, Project Sign-off | **Implemented** | [sdlc-workflow.md](business-processes/sdlc-workflow.md#release-handover-and-sign-off) |
| Management reporting | Dashboard, Work Package, Reports, Timesheet | **Implemented**; GitLab report **UI Only** | [reporting.md](business-processes/reporting.md) |
| Administration | Officers, Bureaus, System Settings | **Implemented**; no edit or delete of officers and bureaus | [administration.md](business-processes/administration.md) |

## Requirement comparison

The intended lifecycle is:

> Department Backlog / Action Plan → BA → Project / Version Initiation → Configurable SDLC → Development / GitLab / Jenkins → QA / UAT → Production Deployment → Management Reporting

### Implemented processes

| Process | Evidence |
|---|---|
| Register Action Plan items and Unplanned Requests; reference codes are never reused | `newReference` [pages.js:757-763](../../js/pages.js#L757-L763) |
| Record management's decision: outcome, who decided, decision date (not in the future), DT / MoM reference; a reason for anything but approval | `decideDialog`, `saveDecision` [pages.js:474-500](../../js/pages.js#L474-L500) |
| Assign any of the nine SDLC teams; start now or later; reopen a finished team | `assignDialog`, `confirmAssign` [tickets.js:177-223](../../js/tickets.js#L177-L223) |
| Chief picks up their own bureau's team and chooses a crew (leader, members, P for main focus) | `pickDialog`, `confirmPick` [tickets.js:269-399](../../js/tickets.js#L269-L399) |
| Team boards: Tickets and Tasks views, drag or click to move, remarks on every step, review step | `teamBoard`, `taskBoard`, `nextStep` [tickets.js:607-866](../../js/tickets.js#L607-L866) |
| Break a ticket into tasks (leader, chief or PM chooses the owners); tasks move Not started → In progress → In review → Done or Blocked; members change only their own tasks; task progress % rolls up to the card and the version | `breakdownDialog`, `taskPct`, `versionProgress` [tickets.js:61-72](../../js/tickets.js#L61-L72), [pages.js:1005-1011](../../js/pages.js#L1005-L1011) |
| A ticket can be Completed only when every team is Done | `notReadyToComplete` [pages.js:617-623](../../js/pages.js#L617-L623) |
| BA codes per project, Flow and UI/UX cards, user demo, printed as Done | [tickets.js:80-158](../../js/tickets.js#L80-L158), `nextStep` [tickets.js:607-621](../../js/tickets.js#L607-L621) |
| Dev Leader drafts project initialization; PM finalizes (creates project, version, tasks) or returns | [tickets.js:431-564](../../js/tickets.js#L431-L564), [tickets.js:881-968](../../js/tickets.js#L881-L968) |
| Charter with SDLC delivery plan; three signatures; Director's signature freezes the baseline | [signoff.js](../../js/signoff.js), [sdlc.js:84-175](../../js/sdlc.js#L84-L175) |
| DBR001 DB requests; FQA03 / FQA04 QA requests with numbered betas; RQA05 result report | [requests.js](../../js/requests.js), [workflows.js:43-227](../../js/workflows.js#L43-L227) |
| Production approval recorded by the PM; deployment team releases, fails, retries | `qaDecide` [workflows.js:130-138](../../js/workflows.js#L130-L138) |
| Sign-off review of everything about the version; three signatures; closes the version | `pages.signoffdetail` [signoff.js:157-197](../../js/signoff.js#L157-L197) |
| Print a charter or sign-off form with three signature boxes | `printCharter`, `printSignoff` [signoff.js:200-234](../../js/signoff.js#L200-L234) |
| Meetings with the requester recorded on the ticket by the PM or its SDLC teams; the next-meeting date reminds the PM | `meetingDialog`, `meetingsPanel` [meetings.js:18-60](../../js/meetings.js#L18-L60) |
| Work Package: every step waiting for the selected role | `myTurnItems` [myturn.js:21-113](../../js/myturn.js#L21-L113) |
| Weekly timesheets filled from tasks; chief reviews, PM approves | [timesheet.js](../../js/timesheet.js) |
| Live management reports (7 of 8) | `REPORTS` [workflows.js:247-282](../../js/workflows.js#L247-L282) |
| Roles, account mapping, permissions and menus configurable by the administrator | [admin.js:113-264](../../js/admin.js#L113-L264) |
| Full trace of one ticket, and a version's own audit history | `traceReference` [tickets.js:1086-1120](../../js/tickets.js#L1086-L1120), `versionAudit` [pages.js:1125-1133](../../js/pages.js#L1125-L1133) |

### Partially implemented processes

| Process | What is missing |
|---|---|
| SDLC activity progress | Activities are updated by hand on the Delivery tab. Only QA / UAT and Production Deployment follow the QA requests. Ticket team states and tasks do not move other activities. |
| Jenkins build and DEV deploy | Simulated result, fixed version and branch lists for one project (Human Resource System). Builds are not linked to QA requests or the DEV Rollout activity. |
| Defect reporting | A failed QA item needs a remark or defect reference. There is no defect register, owner or severity. |
| Documents | Tracked as share-drive paths with a status the PM sets (Collected, Collected (soft copy only), Missing). Files are not uploaded. |
| QA approval document | The PM can attach a file name after approval; it is not required before deployment. |

### Missing processes

| Process | Notes |
|---|---|
| GitLab repository and branch linking; merge request and commit tracking | Only a settings toggle, an *Integrations* status panel and a sample report |
| Defect register and defect lifecycle | See above |
| Sign-in and per-officer audit | The role is chosen in the top bar; logs record the role |
| Workflow template and activity configuration | The ten activities and three templates are fixed in code ([sdlc.js:8-24](../../js/sdlc.js#L8-L24)) |
| Editing or deleting officers and bureaus | Only add, change bureau / team / role, activate and deactivate |
| Team workload view | Task counts and timesheet hours exist, but no per-officer load across tickets, tasks and activities |

### Inconsistent navigation

| # | Issue | Evidence |
|---|---|---|
| N1 | **Project Control → Project Management** opens a team page for a "Project Management" work unit, not a project screen. | `UNITS.pm` [pages.js:3](../../js/pages.js#L3) |
| N2 | Production deployment is a step of the QA request (Quality Assurance menu). The **Deployment** menu is the Deployment team's own board. Deployment roles get both menus to bridge this. | `menuDefaults` [admin.js:221-222](../../js/admin.js#L221-L222) |
| N3 | The SDLC plan is edited inside the charter (when there is one) or on Version Detail → Delivery (when not). **SDLC Overview** only lists versions. | `planEditor` [sdlc.js:143](../../js/sdlc.js#L143), `pages.sdlc` [sdlc.js:214](../../js/sdlc.js#L214) |

### Workflow gaps

| # | Gap | Evidence |
|---|---|---|
| W1 | Nine ticket teams and ten SDLC activities are separate lists. A ticket's team finishing does not complete the version's activity. | `TEAMS` [tickets.js:7-17](../../js/tickets.js#L7-L17), `ACTIVITIES` [sdlc.js:8-19](../../js/sdlc.js#L8-L19) |
| W2 | The admin report counts "versions without a charter" even when the ticket said no charter is required. | `adminReport` [pages.js:1210-1216](../../js/pages.js#L1210-L1216) |
| W3 | The integration settings are stored but nothing reads them. | `settingsForm` [pages.js:1218-1222](../../js/pages.js#L1218-L1222) |

### Decided on 16 Dec 2026

| # | Question | Decision | Now in the mockup |
|---|---|---|---|
| Q1 | Do production approval, Unplanned Request decisions, Action Plan approval and project suspension also need the three signatures? | Keep the current behaviour. | One decision recorded by the PM: outcome, who decided, date, reference. |
| Q2 | Should a change to an approved charter go through the three signatures again? | Yes. | The charter shows *Changed · sign again*; the PM, the Deputy Director and the Director sign the revision ([project-management.md](business-processes/project-management.md#project-charter)). |
| Q3 | How are FQA03, FQA04 and DBR001 approved before the other team gets them? | Dev Leader, then R&D Chief, then PM confirm. | All three forms pass the three confirmations ([qa-uat.md](business-processes/qa-uat.md), [development-integration.md](business-processes/development-integration.md#db-requests-dbr001)). FQA04 still follows FQA03 after QA, including the recorded production approval. |

### Open questions

These business rules are waiting for the department's answer. The current behaviour is noted.

| # | Question | Current behaviour |
|---|---|---|
| Q4 | Can the Security Review run in parallel with QA? | The default plan lets Security start after Development; production waits for both QA and Security ([sdlc.js:14-18](../../js/sdlc.js#L14-L18)). |
| Q5 | Should a Deputy Bureau Chief have fewer rights than the Bureau Chief? | Both map to the same chief role. |

## Proposed improvements

These are not implemented. They follow from the gaps above.

1. **Drive SDLC activities from the team boards**: a team's work on the version's tickets moves the matching activity, as QA requests already do for QA / UAT and Production.
2. **Connect Jenkins and GitLab per project**: link each project to a repository and each version to a branch or tag, and let a successful DEV deploy feed the DEV Rollout activity and the QA request.
3. **Add a defect register** linked to failed QA items, with severity, owner and status.
4. **Sign in with GitLab** and take the role from the officer account, so logs name the officer.
5. **Make the SDLC templates and activities editable** in Administration.
6. **Rename or repurpose Project Control → Project Management.**
7. **Settle the open questions** Q4 and Q5 and adjust the flows.

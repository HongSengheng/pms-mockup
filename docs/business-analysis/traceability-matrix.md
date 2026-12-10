# Traceability matrix

Every use case is traced to the frontend that implements it. **Route** is the page key passed to `go()` ([js/app.js:48-60](../../js/app.js#L48-L60)); a key after "tab:" is a tab inside a menu page. **API endpoint** is "None" throughout: the mockup makes no network calls and keeps data in localStorage. Actor names follow [actors-and-roles.md](actors-and-roles.md); the PMS Administrator can perform every use case and is not repeated.

## Work Queue

| ID | Use case | Module | Actor | Route | Files | User actions | API | Status | Observations |
|---|---|---|---|---|---|---|---|---|---|
| UC-01 | Register Action Plan item | Backlog | Project Manager | `action` | [pages.js:102](../../js/pages.js#L102), [pages.js:181-287](../../js/pages.js#L181-L287) | ＋ Add Action, Save, Edit, Delete, Search, Export CSV | None | Implemented | Reference code AP-nnn never reused |
| UC-02 | Approve Action Plan item | Backlog | Project Manager | `action` | [pages.js:275](../../js/pages.js#L275), [tickets.js:19](../../js/tickets.js#L19) | Edit → Status Approved | None | Partial | No separate approver (U1) |
| UC-03 | Register Unplanned Request | Backlog | Project Manager | `unplanned` | [pages.js:103](../../js/pages.js#L103) | ＋ Add Request, Save, Edit, Delete | None | Implemented | Requesting unit can be typed |
| UC-04 | Record Director decision | Backlog | Project Manager (IT Director views) | `unplanned`, `dashboard` | [pages.js:276](../../js/pages.js#L276), [pages.js:418](../../js/pages.js#L418) | Edit → Decision | None | Partial | IT Director cannot act (R1) |
| UC-05 | Assign SDLC teams | Backlog | Project Manager | `action`, `unplanned` | [tickets.js:30-72](../../js/tickets.js#L30-L72) | Assign teams, Start now, Reopen, Save | None | Implemented | 5 teams only (W5) |
| UC-06 | Pick up ticket and assign people | Backlog | Chief | `ba`, `dev`, `db`, `qa`, `security` (Task List) | [tickets.js:75-97](../../js/tickets.js#L75-L97), [tickets.js:187-209](../../js/tickets.js#L187-L209) | Pick up & assign, choose leader and members | None | Implemented | Development requires a leader |
| UC-07 | Work a ticket assignment | Backlog | Team Member, Team Leader, Chief | same | [tickets.js:98-106](../../js/tickets.js#L98-L106) | Start work, Mark done, Send for review | None | Implemented | Development gated by project initialization |
| UC-08 | Complete leader review | Backlog | Team Leader | `dev` | [tickets.js:180-184](../../js/tickets.js#L180-L184) | Complete review | None | Implemented | Development only |
| UC-09 | Trace a ticket | Backlog | Any officer | `action`, `unplanned`, `projectinit`, team pages | [tickets.js:307-350](../../js/tickets.js#L307-L350) | Trace | None | Implemented | — |

## Business analysis

| ID | Use case | Module | Actor | Route | Files | User actions | API | Status | Observations |
|---|---|---|---|---|---|---|---|---|---|
| — | Work BA ticket | Business Analysis | Chief, Team Member | `ba` | [pages.js:325-345](../../js/pages.js#L325-L345) | as UC-06, UC-07 | None | Implemented | Generic team page |
| — | Requirements gathering, process flow, UI/UX, approval | Business Analysis | — | — | — | — | None | Missing | No BA role (R8) |

## Initiation & Planning

| ID | Use case | Module | Actor | Route | Files | User actions | API | Status | Observations |
|---|---|---|---|---|---|---|---|---|---|
| UC-10 | Draft project initialization | Project Mgmt | Team Leader | `dev` (Task List) | [tickets.js:158-179](../../js/tickets.js#L158-L179) | Draft project initialization, Add another project, Add task, Submit to PM | None | Implemented | Several projects per ticket |
| UC-11 | Finalize project initialization | Project Mgmt | Project Manager | `projectinit` | [tickets.js:212-255](../../js/tickets.js#L212-L255) | Finalize (edit fields) | None | Implemented | Creates project, version, tasks; new project has no PM (W6) |
| UC-12 | Return project initialization | Project Mgmt | Project Manager | `projectinit` | [tickets.js:256-264](../../js/tickets.js#L256-L264) | Return (reason prompt) | None | Implemented | — |
| UC-13 | Set version | Project Mgmt | Project Manager | `projectinit` | [tickets.js:266-279](../../js/tickets.js#L266-L279) | Set version | None | Implemented | Moves tasks to the version |
| UC-14 | Create project charter | Project Mgmt | Project Manager | `projectinit` | [tickets.js:280-288](../../js/tickets.js#L280-L288) | Create charter | None | Implemented | Only when charter is Required |
| UC-15 | Maintain charter and approval status | Project Mgmt | Project Manager (IT Director views) | `charter`, `versiondetail` | [pages.js:104](../../js/pages.js#L104), [pages.js:419](../../js/pages.js#L419) | Add, Edit, Delete | None | UI Only (approval) | Approval is a field; signed copy is a typed file name |

## Projects & Versions

| ID | Use case | Module | Actor | Route | Files | User actions | API | Status | Observations |
|---|---|---|---|---|---|---|---|---|---|
| UC-16 | Manage projects | Project Mgmt | Project Manager | `projectversion`, `workspace` | [pages.js:100](../../js/pages.js#L100), [pages.js:226-229](../../js/pages.js#L226-L229), [pages.js:290](../../js/pages.js#L290) | Add, Edit, Delete, Open | None | Implemented | PM is free text |
| UC-17 | View project detail | Project Mgmt | Any officer | `workspace` | [pages.js:347-356](../../js/pages.js#L347-L356) | Switch project, Edit project | None | Implemented | No members or participating bureaus |
| UC-18 | Manage versions | Version Mgmt | Project Manager | `projectversion`, `workspace` | [pages.js:101](../../js/pages.js#L101), [pages.js:221](../../js/pages.js#L221), [pages.js:230-233](../../js/pages.js#L230-L233) | Add, Edit, Delete, Open | None | Implemented | Progress typed by hand |
| UC-19 | View version detail | Version Mgmt | Any officer | `versiondetail` | [pages.js:358-374](../../js/pages.js#L358-L374) | Six tabs | None | Implemented | Audit tab not filtered; Delivery tab ABC-only |
| UC-20 | Manage documents | Project Mgmt | Project Manager | `documents`, `workspace`, `versiondetail` | [pages.js:105](../../js/pages.js#L105), [pages.js:421](../../js/pages.js#L421) | Add, Edit, Delete | None | Partial | No upload; review by PM only |
| UC-21 | Manage risks | Project Mgmt | Project Manager | `workspace`, `versiondetail` | [pages.js:106](../../js/pages.js#L106), [pages.js:422](../../js/pages.js#L422) | Add, Edit, Delete | None | Implemented | No menu entry of its own |

## SDLC Workflow

| ID | Use case | Module | Actor | Route | Files | User actions | API | Status | Observations |
|---|---|---|---|---|---|---|---|---|---|
| UC-22 | Set up version workflow | SDLC | Project Manager | `sdlc` (Setup) | [sdlc.js:73-118](../../js/sdlc.js#L73-L118) | Pick version, Apply template, tick required, due date, starts after | None | Implemented | Templates fixed in code |
| UC-23 | Update activity | SDLC | Project Manager, Chief, Team Member | `sdlc` (Progress) | [sdlc.js:44](../../js/sdlc.js#L44), [sdlc.js:90-93](../../js/sdlc.js#L90-L93), [sdlc.js:120-141](../../js/sdlc.js#L120-L141) | Status, deliverable, evidence | None | Implemented | Team Leader and QA roles excluded (R6) |
| UC-24 | Assign members to an activity | SDLC | Project Manager, Chief (R&DB) | `sdlc` (Progress) | [sdlc.js:46](../../js/sdlc.js#L46), [sdlc.js:94-103](../../js/sdlc.js#L94-L103) | ＋ Assign member, × remove | None | Implemented | Chief bureau assumed (R5) |
| UC-25 | Use team page | SDLC | Any officer (edits: PM) | `db`, `dev`, `qa`, `security`, `instruction`, `media`, `training`, `deployment`, `pm`, `ba` | [pages.js:325-345](../../js/pages.js#L325-L345) | Task List, Project List, Label List, Timesheet tabs | None | Implemented | Not linked to SDLC activities (W1); `pm` page misnamed (N1) |
| UC-26 | Record project sign-off | SDLC | Project Manager (IT Director views) | `signoff` | [pages.js:107](../../js/pages.js#L107), [pages.js:420](../../js/pages.js#L420) | Add, Edit, Delete | None | UI Only | No approver action; open items not checked |

## Development & Integration

| ID | Use case | Module | Actor | Route | Files | User actions | API | Status | Observations |
|---|---|---|---|---|---|---|---|---|---|
| UC-27 | Build and deploy to DEV | Dev & Integration | Team Leader | `dev` tab: `jenkins` | [workflows.js:183-194](../../js/workflows.js#L183-L194) | Choose version, branch, simulated result; Build & Deploy | None (Jenkins not called) | Partial | ABC only; fixed lists |
| — | GitLab repository and branch linking | Dev & Integration | — | — | [admin.js:79](../../js/admin.js#L79), [workflows.js:223](../../js/workflows.js#L223) | — | None | UI Only / Missing | Health and report are sample data |

## QA / UAT

| ID | Use case | Module | Actor | Route | Files | User actions | API | Status | Observations |
|---|---|---|---|---|---|---|---|---|---|
| UC-28 | Submit QA request | QA/UAT | Team Leader | `qa` tab: `qarequest` | [workflows.js:62-69](../../js/workflows.js#L62-L69), [workflows.js:125-131](../../js/workflows.js#L125-L131) | Select items, UAT reference, Submit / Resubmit | None | Partial | One hardcoded request |
| UC-29 | Review QA request | QA/UAT | Project Manager | `qarequest` | [workflows.js:70-75](../../js/workflows.js#L70-L75), [workflows.js:133](../../js/workflows.js#L133) | Forward to QA, Return (comment) | None | Implemented | — |
| UC-30 | Assign testers | QA/UAT | Chief (QA) | `qarequest` | [workflows.js:135-137](../../js/workflows.js#L135-L137) | Tester per item, Assign and start UAT | None | Partial | Fixed tester list |
| UC-31 | Record Pass / Fail | QA/UAT | Team Member (tester) | `qarequest` | [workflows.js:76-87](../../js/workflows.js#L76-L87), [workflows.js:165-170](../../js/workflows.js#L165-L170) | Remark, Pass, Fail, Send for verification | None | Implemented | No defect register |
| UC-32 | Verify results | QA/UAT | Chief (QA) | `qarequest` | [workflows.js:88-97](../../js/workflows.js#L88-L97) | Verify results | None | Implemented | Attempts recorded per item |
| UC-33 | Record fix and request retest | QA/UAT | Team Leader | `qarequest` | [workflows.js:98-104](../../js/workflows.js#L98-L104) | New UAT reference, Record rollout and request retest | None | Implemented | — |
| UC-34 | Record management approval | QA/UAT | Project Manager | `qarequest` | [workflows.js:105-114](../../js/workflows.js#L105-L114), [workflows.js:172-174](../../js/workflows.js#L172-L174) | Telegram reference, Record Management Approved, Upload document | None | Partial | Director has no step; document optional |
| UC-35 | Deploy to production | QA/UAT | Team Member (ITIB) | `qarequest` | [workflows.js:115-120](../../js/workflows.js#L115-L120), [workflows.js:146-153](../../js/workflows.js#L146-L153) | Start, Mark Released, Mark Failed (reason), Retry | None | Implemented | Not linked to `deployment` page (N4) |

## Reports & Timesheet

| ID | Use case | Module | Actor | Route | Files | User actions | API | Status | Observations |
|---|---|---|---|---|---|---|---|---|---|
| UC-36 | View dashboard | Reporting | Any officer | `dashboard` | [pages.js:376-449](../../js/pages.js#L376-L449), [workflows.js:234-255](../../js/workflows.js#L234-L255) | Open waiting items, open versions | None | Implemented | Director items have no action behind them |
| UC-37 | View management summary and report tabs | Reporting | Any officer | `managementreport` | [pages.js:452-462](../../js/pages.js#L452-L462), [workflows.js:218-258](../../js/workflows.js#L218-L258) | Group by, report tabs, Export CSV | None | Partial | Summary live; 6 tabs UI Only |
| UC-38 | View data-quality report | Reporting | Any officer | `adminreport` | [pages.js:473-479](../../js/pages.js#L473-L479) | Export CSV | None | Implemented | Charter check ignores "Not required" |
| UC-39 | Record time | Timesheet | Team Member | `timesheet` (My Entries), team pages | [workflows.js:198-203](../../js/workflows.js#L198-L203), [workflows.js:213](../../js/workflows.js#L213) | Officer, task, hours, Submit entry | None | Implemented | Can record for another officer |
| UC-40 | Approve time | Timesheet | Project Manager, Chief | `timesheet` | [workflows.js:204-210](../../js/workflows.js#L204-L210) | Approve | None | Implemented | No return or reject |
| UC-41 | Export CSV | Reporting | Any officer | every register and report | [pages.js:160-171](../../js/pages.js#L160-L171) | Export CSV | None | Implemented | Exports visible rows only |

## Administration

| ID | Use case | Module | Actor | Route | Files | User actions | API | Status | Observations |
|---|---|---|---|---|---|---|---|---|---|
| UC-42 | Manage officers | Administration | PMS Administrator | `officers` | [admin.js:19-34](../../js/admin.js#L19-L34), [admin.js:47-59](../../js/admin.js#L47-L59) | Add officer, change bureau or role, Activate, Deactivate | None | Implemented | Role does not control access (R3) |
| UC-43 | Manage bureaus | Administration | PMS Administrator | `bureaus` | [admin.js:35-42](../../js/admin.js#L35-L42), [admin.js:61-67](../../js/admin.js#L61-L67) | Add bureau | None | Partial | No edit or retire |
| UC-44 | Change system settings | Administration | PMS Administrator | `systemsettings` | [pages.js:481-485](../../js/pages.js#L481-L485) | Period, timezone, GitLab, Jenkins | None | UI Only | Settings never read (U6) |
| UC-45 | View audit history | Administration | Any officer | `systemsettings`, `versiondetail` | [admin.js:15-18](../../js/admin.js#L15-L18), [admin.js:69-72](../../js/admin.js#L69-L72) | — | None | Implemented | Records role, not officer |
| UC-46 | Reset demo data | Administration | PMS Administrator | `systemsettings` | [app.js:41-45](../../js/app.js#L41-L45) | Reset all demo data | None | Implemented | Mockup feature |
| — | Configure roles and permissions | Administration | — | — | [workflows.js:4-14](../../js/workflows.js#L4-L14), [admin.js:4](../../js/admin.js#L4) | — | None | Missing | Hardcoded |
| — | Configure workflow templates | Administration | — | — | [sdlc.js:18-22](../../js/sdlc.js#L18-L22) | — | None | Missing | Hardcoded |

## Status totals

| Status | Count of numbered use cases (UC-01 to UC-46) |
|---|---|
| Implemented | 34 |
| Partial | 9 |
| UI Only | 3 |
| Unclear | 0 |

Separately, unnumbered rows list intended functions with no use case in the code (BA activities, GitLab linking, role and template configuration). Unclear business rules are listed in [overall-business-lifecycle.md](overall-business-lifecycle.md#unclear-business-rules).

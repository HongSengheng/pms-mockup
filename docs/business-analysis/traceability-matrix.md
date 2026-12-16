# Traceability matrix

Every use case is traced to the frontend that implements it. **Route** is the page key passed to `go()` ([js/app.js:48-62](../../js/app.js#L48-L62)); "tab:" names a tab inside a page. **API endpoint** is "None" throughout: the mockup makes no network calls and keeps data in localStorage. Actor names follow [actors-and-roles.md](actors-and-roles.md); the PMS Administrator can perform every use case and is not repeated. "Team" means the chief, leader and members of the team concerned.

## Work Queue

| ID | Use case | Module | Actor | Route | Files | User actions | API | Status | Observations |
|---|---|---|---|---|---|---|---|---|---|
| UC-01 | Register Action Plan item | Backlog | PM, Coordinator | `action` | [pages.js:420](../../js/pages.js#L420), `register` [pages.js:587-608](../../js/pages.js#L587-L608) | ＋ Add Action, Save, Edit, Delete, Search, Export CSV | None | Implemented | AP-nnn never reused |
| UC-02 | Record management approval of an action | Backlog | PM (Director, Deputy if used) | `action`, `myturn` | `decideDialog`, `saveDecision` [pages.js:474-500](../../js/pages.js#L474-L500) | Record decision: who, date, reference | None | Implemented | Single decision (Q1 decided: keep) |
| UC-03 | Register Unplanned Request | Backlog | PM, Coordinator | `unplanned` | [pages.js:421](../../js/pages.js#L421) | ＋ Add Request, Save, Edit, Delete | None | Implemented | — |
| UC-04 | Record management decision on a request | Backlog | PM (Director, Deputy if used) | `unplanned`, `myturn` | [pages.js:464-500](../../js/pages.js#L464-L500) | Approved / Rejected / Deferred, reason unless approved | None | Implemented | Q1 decided: keep |
| UC-05 | Assign SDLC teams | Backlog | PM, Coordinator | `action`, `unplanned` | `assignDialog`, `confirmAssign` [tickets.js:177-223](../../js/tickets.js#L177-L223) | Tick teams, Start now, Reopen | None | Implemented | 9 teams |
| UC-06 | Pick up a ticket and choose the crew for each project | Backlog | Chief (own bureau) | team page tab: Board | `pickDialog`, `confirmPick` [tickets.js:331](../../js/tickets.js#L331), [tickets.js:419](../../js/tickets.js#L419); `prefillProject` [roster.js:125](../../js/roster.js#L125) | Project, project lead, co-lead, members, P | None | Implemented | One project lead per project block; version only when a team recorded it |
| UC-07 | Break a ticket down into tasks | Backlog | Team Leader, Chief (own team); PM, Coordinator | team page tab: Board | `breakdownDialog`, `confirmBreakdown`, `canAssignTasks` [tickets.js:184](../../js/tickets.js#L184), [tickets.js:700-762](../../js/tickets.js#L700-L762) | Task lines, labels, owners, dates | None | Implemented | Late due dates flagged; permission `taskAssign` |
| UC-08 | Work a ticket on the board | Backlog | Team | team page tab: Board | `nextStep`, `advance`, `dropCard` [tickets.js:407-430](../../js/tickets.js#L407-L430), [tickets.js:607-621](../../js/tickets.js#L607-L621) | Start work, Send for review, drag, remark | None | Implemented | Dev gated by initialization |
| UC-09 | Update task status and progress % | Backlog | Task owner, Team Leader, Chief | team page tab: Board (Tasks), Task List | `canMoveTask`, `setTaskPct`, `taskStatusChanged`, `dropTask` [tickets.js:65-71](../../js/tickets.js#L65-L71), [tickets.js:181](../../js/tickets.js#L181), [tickets.js:854-886](../../js/tickets.js#L854-L886) | Move task (Not started / In progress / Blocked / In review / Done), % box | None | Implemented | Members change only their own tasks; permission `taskAny` for the rest; rolls up to the version |
| UC-10 | Complete a team review | Backlog | Team Leader, Chief | team page tab: Board | `completeReview` [tickets.js:565-571](../../js/tickets.js#L565-L571) | Complete review | None | Implemented | — |
| UC-11 | Complete a ticket | Backlog | PM, Coordinator | `action`, `unplanned` | `notReadyToComplete`, `quickSet` [pages.js:617-636](../../js/pages.js#L617-L636) | Status → Completed | None | Implemented | Refused while a team is not Done |
| UC-12 | Trace a ticket | Backlog | Any officer | registers, boards, `projectinit` | `journey`, `traceReference` [tickets.js:1030-1120](../../js/tickets.js#L1030-L1120) | Trace | None | Implemented | — |
| UC-13 | Act on Work Package | Backlog | Any officer | `myturn`, `dashboard` | `myTurnItems` [myturn.js:21-113](../../js/myturn.js#L21-L113) | Tabs, action buttons | None | Implemented | Urgent first, then newest |
| UC-66 | Record a meeting with the requester | Backlog | PM, Coordinator, the ticket's SDLC teams | Trace (any register or board), `myturn` | `meetingDialog`, `saveMeeting`, `meetingsPanel` [meetings.js:18-60](../../js/meetings.js#L18-L60) | ＋ Record meeting, Edit | None | Implemented | Date, type, both sides, summary, result & to-do, next meeting, remark; next date reminds the PM |

## Business analysis

| ID | Use case | Module | Actor | Route | Files | User actions | API | Status | Observations |
|---|---|---|---|---|---|---|---|---|---|
| UC-14 | Pick up a BA ticket by BA code | Business Analysis | R&D Chief | `ba` tab: Board | `confirmPick` [tickets.js:414](../../js/tickets.js#L414), `prefillByCode` [roster.js:156](../../js/roster.js#L156) | BA code, project, stage, weight, crew per code, shared Flow | None | Implemented | One project per code |
| UC-15 | Work Flow and UI/UX cards to a printed document | Business Analysis | BA Leader, BA Member | `ba` tab: Board | `streams`, `syncCodes`, `nextStep` [tickets.js:80-158](../../js/tickets.js#L80-L158), [tickets.js:614-615](../../js/tickets.js#L614-L615) | Start, Send for review (demo), Printed, mark done | None | Implemented | Flow first is a reminder only |

## Initiation & Planning

| ID | Use case | Module | Actor | Route | Files | User actions | API | Status | Observations |
|---|---|---|---|---|---|---|---|---|---|
| UC-16 | Draft project initialization | Project Mgmt | Dev Leader | `dev` tab: Board, `projectinit` | `draftDialog`, `confirmDraft`, `saveInitDraft` [initform.js:259-300](../../js/initform.js#L259-L300) | 8 steps: projects, problem and objective, scope and deliverables, risks, Development team, needs, dates, timeline; Save draft, Submit to PM | None | Implemented | Several projects per ticket; working-day timeline |
| UC-17 | Finalize project initialization | Project Mgmt | PM | `projectinit` | `finalizeDialog`, `confirmFinalize` [initform.js:303-320](../../js/initform.js#L303-L320), `approveInit`, `ensureProject` [tickets.js:970-1020](../../js/tickets.js#L970-L1020) | Correct any step, decide charter and teams, add new-project details, Save draft, Finalize | None | Implemented | Creates project, version, tasks (also for related projects), risks |
| UC-18 | Return project initialization | Project Mgmt | PM | `projectinit` | `returnDialog`, `confirmReturn` [tickets.js:1022-1036](../../js/tickets.js#L1022-L1036) | Return with reason | None | Implemented | — |
| UC-19 | Set version | Project Mgmt | PM | `projectinit` | `versionDialog`, `confirmVersion` [tickets.js:1037-1062](../../js/tickets.js#L1037-L1062) | Set version | None | Implemented | Moves tasks to the version |
| UC-20 | Create project charter | Project Mgmt | PM | `projectinit`, `charter` (Add Charter) | `pickCharterInit` [charterform.js:331](../../js/charterform.js#L331), `charterDialog`, `confirmCharter` [tickets.js:1219-1294](../../js/tickets.js#L1219-L1294), `saveCharterDraft` [charterform.js:309](../../js/charterform.js#L309) | Pick a finalized initialization (grouped by ticket); review the template in 6 steps; Save draft, Create charter | None | Implemented | Fields filled in from the system, editable |
| UC-21 | Plan the SDLC in the charter | Project Mgmt | PM, Coordinator | `charterdetail` | `planEditor`, `applyTemplate` [sdlc.js:143-210](../../js/sdlc.js#L143-L210) | Template (New system, Enhancement, Fix bug), required, start, due, starts after | None | Implemented | Locked while signing |
| UC-22 | Sign the charter as PM | Project Mgmt | PM | `charterdetail`, `myturn` | `signDialog`, `saveSign` [signoff.js:72-111](../../js/signoff.js#L72-L111) | Sign | None | Implemented | Needs a plan without gaps |
| UC-23 | Record the Deputy Director's and Director's charter signatures, or a return; sign the changes to an approved charter again | Project Mgmt | PM (Director, Deputy if used) | `charterdetail`, `myturn` | same; `captureBaseline`, `charterChanges`, `startResign` [sdlc.js:104-135](../../js/sdlc.js#L104-L135), `charterTextChanges` [charterform.js:118](../../js/charterform.js#L118) | Record signature, Return with reason, Sign the changes as PM | None | Implemented | Director's signature = baseline; a changed charter is signed again (Q2) |
| UC-24 | Print a charter or sign-off for signature | Project Mgmt | PM | `charterdetail`, `signoffdetail` | `printCharter`, `charterAnnex` [charterform.js:257-290](../../js/charterform.js#L257-L290), `printSheet` [signoff.js](../../js/signoff.js), `printSignoff` [signoffform.js:211](../../js/signoffform.js#L211) | Print for signature | None | Implemented | Paper charter layout, then the timeline annex with a month chart; paper sign-off layout (planned and actual dates, resource with SDLC weights, four comments, Deputy Director and Director) |

## Projects & Versions

| ID | Use case | Module | Actor | Route | Files | User actions | API | Status | Observations |
|---|---|---|---|---|---|---|---|---|---|
| UC-25 | Manage projects | Project Mgmt | PM, Coordinator | `projectversion`, `workspace` | [pages.js:411-418](../../js/pages.js#L411-L418), `problem` [pages.js:719-738](../../js/pages.js#L719-L738) | Add, Edit, Delete, Open | None | Implemented | Code DICT-platform-shortcut |
| UC-26 | Pause, suspend or restart a project | Project Mgmt | PM | `workspace` | `projectFields`, `pauseBanner` [pages.js:1020-1029](../../js/pages.js#L1020-L1029) | On Hold with reason, Suspended with decision, restart | None | Implemented | Single decision (Q1 decided: keep) |
| UC-27 | View project detail | Project Mgmt | Any officer | `workspace` | `workspacePage` [pages.js:1078-1090](../../js/pages.js#L1078-L1090) | Switch project, Edit | None | Implemented | Health with warning signs |
| UC-28 | Manage versions | Version Mgmt | PM, Coordinator | `workspace`, `versiondetail` | [pages.js:419](../../js/pages.js#L419), `versionProgress` [pages.js:1005-1011](../../js/pages.js#L1005-L1011) | Add, Edit, Delete, override progress | None | Implemented | Closed only by sign-off |
| UC-29 | View version detail | Version Mgmt | Any officer | `versiondetail` | `versionPage` [pages.js:1092-1133](../../js/pages.js#L1092-L1133) | Six tabs | None | Implemented | Audit filtered to the version |
| UC-30 | Manage documents | Project Mgmt | PM, Coordinator | `documents`, team pages, `workspace`, `versiondetail` | [pages.js:424](../../js/pages.js#L424), `docCascade` [pages.js:352-358](../../js/pages.js#L352-L358) | Add, Edit, Delete, copy path | None | Partial | Share-drive paths; no upload |
| UC-31 | Manage risks | Project Mgmt | PM, Coordinator | `workspace`, `versiondetail` | [pages.js:425](../../js/pages.js#L425) | Add, Edit, Delete | None | Implemented | — |

## SDLC

| ID | Use case | Module | Actor | Route | Files | User actions | API | Status | Observations |
|---|---|---|---|---|---|---|---|---|---|
| UC-32 | Plan the SDLC of a version without a charter | SDLC | PM, Coordinator | `versiondetail` tab: Delivery | `versionDelivery`, `planEditor` [pages.js:1117-1123](../../js/pages.js#L1117-L1123) | as UC-21 | None | Implemented | No approval step |
| UC-33 | Update an SDLC activity | SDLC | PM, Coordinator, Chief, Team Leader | `versiondetail` tab: Delivery | `activityCard`, `setStatus` [sdlc.js:127-130](../../js/sdlc.js#L127-L130), [sdlc.js:175-197](../../js/sdlc.js#L175-L197) | Status, deliverable, evidence | None | Implemented | Not linked to boards (W1) |
| UC-34 | Assign members to an activity | SDLC | PM, Coordinator, Chief (own bureau) | `versiondetail` tab: Delivery | `canAssign`, `addMember`, `removeMember` [sdlc.js:52](../../js/sdlc.js#L52), [sdlc.js:131-140](../../js/sdlc.js#L131-L140) | ＋ Assign member, × remove | None | Implemented | — |
| UC-35 | View SDLC Overview | SDLC | Any officer | `sdlc` | `pages.sdlc` [sdlc.js:214-231](../../js/sdlc.js#L214-L231) | Open version, open charter, Export CSV | None | Implemented | — |
| UC-36 | Prepare and review a sign-off | SDLC | PM | `signoff`, `signoffdetail`, `myturn` | `pickSignoffVersion`, `prepareSignoff`, `signoffCheck`, `pages.signoffdetail`, `signedCopyDialog` [signoff.js:45-70](../../js/signoff.js#L45-L70), [signoff.js:165-214](../../js/signoff.js#L165-L214) | Add Sign-off (versions ready to close), list filters, nine review tabs, Record signed copy, Delete a Draft | None | Implemented | One per version |
| UC-37 | Sign the sign-off as PM | SDLC | PM | `signoffdetail`, `myturn` | `canSign`, `saveSign` [signoff.js:38-41](../../js/signoff.js#L38-L41), [signoff.js:91-111](../../js/signoff.js#L91-L111) | Tick reviewed, Sign | None | Implemented | Every ticket Completed |
| UC-38 | Record the Deputy Director's and Director's sign-off signatures, or a return | SDLC | PM (Director, Deputy if used) | `signoffdetail`, `myturn` | same | Record signature, Return | None | Implemented | Director's signature closes the version |

## Development & Integration

| ID | Use case | Module | Actor | Route | Files | User actions | API | Status | Observations |
|---|---|---|---|---|---|---|---|---|---|
| UC-39 | Raise a DB request (DBR001) | Dev & Integration | Dev Leader, Dev Member | `dev` tab: Requests | `requestDialog`, `saveRequest` [requests.js:61-118](../../js/requests.js#L61-L118) | New DBR001, resubmit, cancel | None | Implemented | Confirmed by Dev Leader → R&D Chief → PM before the DB Chief |
| UC-40 | Confirm, assign or return a DB request | Dev & Integration | Dev Leader → R&D Chief → PM (confirm); DB Chief (assign) | `dev` / `db` tabs, `myturn` | `dbConfirm`, `dbAssign`, `dbReturn` [requests.js:154-190](../../js/requests.js#L154-L190) | Confirm, Assign officer and due, Return with reason | None | Implemented | Each confirmation stamped with who and when |
| UC-41 | Record a DB request's result | Dev & Integration | DB Chief, Leader, Member | `db` tab: DB Requests | `dbDone` [requests.js:191-205](../../js/requests.js#L191-L205) | Mark done with result and date | None | Implemented | — |
| UC-42 | Build and deploy to DEV | Dev & Integration | Dev Leader | `dev` tab: Build & Deploy (`jenkins`) | `runBuild`, `jenkinsPage` [workflows.js:246-256](../../js/workflows.js#L246-L256) | Version, branch, simulated result, Build & Deploy | None (Jenkins not called) | Partial | One project; fixed lists |
| — | Link a repository and branches; GitLab activity | Dev & Integration | — | `managementreport` | [workflows.js:280-281](../../js/workflows.js#L280-L281) | — | None | UI Only / Missing | Sample report |

## QA / UAT

| ID | Use case | Module | Actor | Route | Files | User actions | API | Status | Observations |
|---|---|---|---|---|---|---|---|---|---|
| UC-43 | Raise a QA request (FQA03 Release / Beta n, FQA04) | QA/UAT | Dev Leader, Dev Member | `dev` tab: Requests | `requestDialog`, `saveRequest`, `addScopeRow` [requests.js:61-151](../../js/requests.js#L61-L151) | Build, scope from tasks with what to check, UAT ref | None | Implemented | Beta rules enforced |
| UC-44 | Confirm a QA request | QA/UAT | Dev Leader → R&D Chief → PM | `qarequest`, `myturn` | `qaConfirm`, `qaReturn` [workflows.js:88-101](../../js/workflows.js#L88-L101), `qaActions` [workflows.js:174-180](../../js/workflows.js#L174-L180) | Confirm, Confirm and forward to QA (PM), Return (comment) | None | Implemented | Leader's own request starts at the R&D Chief |
| UC-45 | Assign testers | QA/UAT | QA Leader, QA Chief | `qarequest` | [workflows.js:181-184](../../js/workflows.js#L181-L184) | Tester per item, start UAT | None | Implemented | QA team officers |
| UC-46 | Record Pass / Fail | QA/UAT | QA Member, QA Leader | `qarequest` | `qaResult`, `qaSendForVerification` [workflows.js:102-113](../../js/workflows.js#L102-L113) | Remark, Pass, Fail, Send for verification | None | Implemented | No defect register |
| UC-47 | Verify results and issue RQA05 | QA/UAT | QA Leader, QA Chief | `qarequest` | `qaVerify`, `makeRqa05` [workflows.js:114-124](../../js/workflows.js#L114-L124), [requests.js:308-314](../../js/requests.js#L308-L314) | Verify results | None | Implemented | Attempts per item |
| UC-48 | Record a fix and request a retest | QA/UAT | Dev Leader | `qarequest` | `qaRetest` [workflows.js:125-131](../../js/workflows.js#L125-L131) | New UAT reference, request retest | None | Implemented | — |
| UC-49 | Record the production decision, or keep a beta as a test build | QA/UAT | PM | `qarequest`, `myturn` | `qaDecide`, `qaKeepBeta` [workflows.js:133-149](../../js/workflows.js#L133-L149) | Approved / Not approved, who, date, reference | None | Implemented | Single decision (Q1 decided: keep); FQA04 too |
| UC-50 | Attach the official approval document | QA/UAT | PM | `qarequest` | `qaUpload` [workflows.js:140-145](../../js/workflows.js#L140-L145) | Upload document | None | Partial | File name only; optional |
| UC-51 | Deploy to production | QA/UAT | Deployment Member, Deployment Leader | `qarequest` | [workflows.js:187-194](../../js/workflows.js#L187-L194), `qaDeployFail` [workflows.js:146-151](../../js/workflows.js#L146-L151) | Start, Mark Released, Mark Failed (reason), Retry | None | Implemented | Drives the Production activity |

## Reports & Timesheet

| ID | Use case | Module | Actor | Route | Files | User actions | API | Status | Observations |
|---|---|---|---|---|---|---|---|---|---|
| UC-52 | View dashboard | Reporting | Any officer | `dashboard` | `dashboardPage` [pages.js:1180-1195](../../js/pages.js#L1180-L1195), `focusOf` [workflows.js:309-314](../../js/workflows.js#L309-L314) | Open waiting items, open versions | None | Implemented | — |
| UC-53 | View management summary and reports | Reporting | Roles with the menu | `managementreport` | `managementPage` [pages.js:1198-1208](../../js/pages.js#L1198-L1208), `REPORTS` [workflows.js:247-282](../../js/workflows.js#L247-L282) | Group by, eight tabs, Export CSV | None | Implemented | GitLab tab sample data |
| UC-54 | View data-quality report | Reporting | Roles with the menu | `adminreport` | `adminReport` [pages.js:1210-1216](../../js/pages.js#L1210-L1216) | Export CSV | None | Implemented | Charter check ignores "Not required" |
| UC-55 | Fill in and submit a weekly timesheet | Timesheet | Chief, Team Leader, Team Member | `timesheet`, team page tab: Timesheet | `sheetDialog`, `suggestHours`, `saveSheet` [timesheet.js:50-126](../../js/timesheet.js#L50-L126) | Fill suggested hours, Save, Submit | None | Implemented | Rows from tasks |
| UC-56 | Review a timesheet | Timesheet | Chief (own bureau) | same | `decideSheet` [timesheet.js:128-136](../../js/timesheet.js#L128-L136) | Review, Return (reason) | None | Implemented | — |
| UC-57 | Approve a timesheet | Timesheet | PM | same | same | Approve, Return (reason) | None | Implemented | — |
| UC-58 | Export CSV | Reporting | Any officer | every register and report | `exportCsv` [pages.js:641-653](../../js/pages.js#L641-L653) | Export CSV | None | Implemented | Visible rows only |

## Administration

| ID | Use case | Module | Actor | Route | Files | User actions | API | Status | Observations |
|---|---|---|---|---|---|---|---|---|---|
| UC-59 | Manage officers | Administration | PMS Administrator | `officers` | `addOfficer`, `setOfficer`, `toggleOfficer` [admin.js:53-69](../../js/admin.js#L53-L69) | Add, change bureau / team / role, Activate, Deactivate | None | Implemented | No edit of name or email, no delete |
| UC-60 | Manage bureaus | Administration | PMS Administrator | `bureaus` | `addBureau` [admin.js:70-77](../../js/admin.js#L70-L77) | Add bureau | None | Partial | No edit or retire |
| UC-61 | Configure permissions, menus and the role mapping | Administration | PMS Administrator | `systemsettings` tab: Roles & Permissions | `rolesAndPermissions` [admin.js:163-263](../../js/admin.js#L163-L263) | Tick permissions and menus, map account roles, Reset | None | Implemented | No new roles |
| UC-62 | Change system settings | Administration | PMS Administrator | `systemsettings` tab: General | `settingsForm` [pages.js:1218-1222](../../js/pages.js#L1218-L1222) | Period, timezone, GitLab, Jenkins | None | UI Only | Settings never read |
| UC-63 | View audit history | Administration | Any officer | `systemsettings` tab: Audit history, `versiondetail` | `auditTable` [admin.js:106-109](../../js/admin.js#L106-L109), `versionAudit` [pages.js:1125-1133](../../js/pages.js#L1125-L1133) | — | None | Implemented | Records role, not officer |
| UC-64 | Reset demo data | Administration | PMS Administrator | `systemsettings` | `resetData` [app.js:41-45](../../js/app.js#L41-L45) | Reset all demo data | None | Implemented | Mockup feature |
| UC-65 | Switch the style and collapse the menu | Administration | Any officer | top bar, sidebar | [app.js:74-122](../../js/app.js#L74-L122) | Style: Workspace / Registry / Route line; Collapse menu | None | Implemented | Kept per browser |
| UC-67 | Set a project's team | Project Control | Chief (own bureau) | `workspace`: Teams on this project | `teamPanel`, `rosterDialog`, `confirmRoster` [roster.js:47](../../js/roster.js#L47), [roster.js:59](../../js/roster.js#L59) | Project lead, co-lead, members, P; BA code for Business Analyst | None | Implemented | Kept in the browser; fills pick-up |
| UC-68 | Verify related teams and start them | Project Control | PM | `projectinit` tab: Waiting for PM | `involveRows`, `approveInit` [tickets.js:586](../../js/tickets.js#L586), [tickets.js:1024](../../js/tickets.js#L1024) | Related teams, Start now | None | Implemented | A team already on the ticket gets the project recorded |
| UC-69 | Combine initializations in one charter | Project Control | PM | Approved initialization, *Create charter* / *Change combined projects* / Add Charter form | `charterDialog`, `confirmCharter` [tickets.js](../../js/tickets.js) | Base project, covered projects | None | Implemented | Same ticket only; base version sign-off closes all |
| UC-70 | Review teams and tasks of a charter | Project Control | PM | *Create charter*: Timeline step; *Change combined projects* dialog | `confirmCharter`, `charterBlock`, `applyTeams`, `applyTasks` [tickets.js](../../js/tickets.js) | Create: teams with a task in the timeline join; Change combined projects: teams involved, tasks | None | Implemented | No team is taken off at create; Waiting teams and Not Started tasks only when changing |
| UC-71 | Edit the charter sections, resource and timeline | Project Mgmt | PM, Coordinator | `charterdetail` | `charterEditDialog`, `saveCharterForm`, `refillTimeline` [charterform.js:231-255](../../js/charterform.js#L231-L255) | Edit charter, Edit project resource, Edit timeline, Fill again from the ticket | None | Implemented | Locked while signing; a change after approval is signed again |
| UC-73 | Fill the sign-off form | SDLC | PM (admin after the PM signs) | `signoffdetail` tab: Sign-off form | `signoffFormTab`, `signoffEditDialog`, `saveSignoffForm` [signoffform.js:156-209](../../js/signoffform.js#L156-L209) | Edit sign-off form: header, scope, actual dates, people, Document / Scope / Quality / Time ticks; Fill again from the charter and timesheets | None | Implemented | Filled in from the charter, the timesheets and the release; SDLC weights from timesheet hours, frozen when the PM signs |
| UC-74 | Change a pick-up after it was saved | Backlog | Chief (own bureau); administrator also after Done | team page tab: Board; Trace | `pickDialog(id, team, true)`, `fillPickEdit`, `pickEditProblem`, `pickChanges` [tickets.js:494-585](../../js/tickets.js#L494-L585) | Edit pick-up, Save changes | None | Implemented | While Assigned, In Progress or In Review (administrator: also Done, logged as override); codes without stages stay one card; status kept; work-bearing codes, projects and task owners cannot be removed |
| UC-75 | Delete a charter draft | Project Mgmt | PM (administrator: any charter, logged) | `charter` | `CHARTER_LIST.canDelete` [pages.js:574](../../js/pages.js#L574), `charterDeleteEffects`, `freeCharterInits` [charterform.js:374-392](../../js/charterform.js#L374-L392), `deleteMessage` [pages.js:932](../../js/pages.js#L932) | Delete (confirmation lists what happens) | None | Implemented | Frees the initializations; removes still-Waiting teams the charter added; tasks stay |
| UC-72 | Keep the public holidays | Administration | PMS Administrator | `systemsettings` tab: Public holidays | `holidayPanel`, `addHoliday`, `removeHoliday` [initform.js:33-49](../../js/initform.js#L33-L49) | Add, Remove | None | Implemented | Used by every timeline |
| — | Configure SDLC templates, activities and teams | Administration | — | — | [sdlc.js:8-25](../../js/sdlc.js#L8-L25), [tickets.js:7-17](../../js/tickets.js#L7-L17) | — | None | Missing | Fixed in code |

## Status totals

| Status | Count of numbered use cases (UC-01 to UC-75) |
|---|---|
| Implemented | 70 |
| Partial | 4 |
| UI Only | 1 |
| Unclear | 0 |

Partial: UC-30 (documents not uploaded), UC-42 (Jenkins simulated), UC-50 (approval document), UC-60 (bureaus). UI Only: UC-62 (settings). Separately, unnumbered rows list intended functions with no use case in the code (GitLab linking, template and team configuration). Open business rules are listed in [overall-business-lifecycle.md](overall-business-lifecycle.md#open-questions).

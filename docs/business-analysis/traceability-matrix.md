# Traceability matrix

Every use case is traced to the frontend that implements it. **Route** is the page key passed to `go()` ([js/app.js:49-63](../../js/app.js#L49-L63)); "tab:" names a tab inside a page. **API endpoint** is "None" throughout: the mockup makes no network calls and keeps data in localStorage. Actor names follow [actors-and-roles.md](actors-and-roles.md); the PMS Administrator can perform every use case and is not repeated. "Team" means the chief, leader and members of the team concerned.

## Work Queue

| ID | Use case | Module | Actor | Route | Files | User actions | API | Status | Observations |
|---|---|---|---|---|---|---|---|---|---|
| UC-01 | Register Action Plan item | Backlog | PM, Coordinator | `action` | [pages.js:1399](../../js/pages.js#L1399), `register` [pages.js:730-751](../../js/pages.js#L730-L751) | ＋ Add Action, Save, Edit, Delete, Search, Export CSV | None | Implemented | AP-nnn never reused |
| UC-02 | Record management approval of an action | Backlog | PM (Director, Deputy if used) | `action`, `myturn` | `decideDialog`, `saveDecision` [pages.js:1399-1425](../../js/pages.js#L1399-L1425) | Record decision: who, date, reference | None | Implemented | Single decision (Q1 decided: keep) |
| UC-03 | Register Unplanned Request | Backlog | PM, Coordinator | `unplanned` | [pages.js:230](../../js/pages.js#L230) | ＋ Add Request, Save, Edit, Delete | None | Implemented | — |
| UC-04 | Record management decision on a request | Backlog | PM (Director, Deputy if used) | `unplanned`, `myturn` | [pages.js:230-266](../../js/pages.js#L230-L266) | Approved / Rejected / Deferred, reason unless approved | None | Implemented | Q1 decided: keep |
| UC-05 | Assign SDLC teams | Backlog | PM, Coordinator | `action`, `unplanned` | `assignDialog`, `confirmAssign` [tickets.js:213-259](../../js/tickets.js#L213-L259) | Tick teams, Start now, Reopen | None | Implemented | 9 teams |
| UC-06 | Pick up a ticket and choose the crew for each project | Backlog | Chief (own bureau) | team page tab: Board | `pickDialog`, `confirmPick` [tickets.js:349](../../js/tickets.js#L349), [tickets.js:437](../../js/tickets.js#L437); `prefillProject` [roster.js:132](../../js/roster.js#L132) | Project, project lead, co-lead, members, P | None | Implemented | One project lead per project block; version only when a team recorded it |
| UC-07 | Break a ticket down into tasks | Backlog | Team Leader, Chief (own team); PM, Coordinator | team page tab: Board | `breakdownDialog`, `confirmBreakdown`, `canAssignTasks` [tickets.js:921](../../js/tickets.js#L921), [tickets.js:964-1026](../../js/tickets.js#L964-L1026) | Task lines, labels, owners, dates | None | Implemented | Late due dates flagged; permission `taskAssign` |
| UC-08 | Work a ticket on the board | Backlog | Team | team page tab: Board | `nextStep`, `advance`, `dropCard` [tickets.js:840-863](../../js/tickets.js#L840-L863), [tickets.js:611-625](../../js/tickets.js#L611-L625) | Start work, Send for review, drag, remark | None | Implemented | Dev gated by initialization |
| UC-09 | Update task status and progress % | Backlog | Task owner, Team Leader, Chief | team page tab: Board (Tasks), Task List | `canMoveTask`, `setTaskPct`, `taskStatusChanged`, `dropTask` [tickets.js:200-206](../../js/tickets.js#L200-L206), [tickets.js:65](../../js/tickets.js#L65), [tickets.js:1083-1115](../../js/tickets.js#L1083-L1115) | Move task (Not started / In progress / Blocked / In review / Done), % box | None | Implemented | Members change only their own tasks; permission `taskAny` for the rest; rolls up to the version |
| UC-10 | Complete a team review | Backlog | Team Leader, Chief | team page tab: Board | `completeReview` [tickets.js:797-803](../../js/tickets.js#L797-L803) | Complete review | None | Implemented | — |
| UC-11 | Complete a ticket | Backlog | PM, Coordinator | `action`, `unplanned` | `notReadyToComplete`, `quickSet` [pages.js:1399-1418](../../js/pages.js#L1399-L1418) | Status → Completed | None | Implemented | Refused while a team is not Done |
| UC-12 | Trace a ticket | Backlog | Any officer | registers, boards, `projectinit` | `journey`, `traceReference` [tickets.js:1396-1486](../../js/tickets.js#L1396-L1486) | Trace | None | Implemented | — |
| UC-13 | Act on Work Package | Backlog | Any officer | `myturn`, `dashboard` | `myTurnItems` [myturn.js:21-113](../../js/myturn.js#L21-L113) | Tabs, action buttons | None | Implemented | Urgent first, then newest |
| UC-66 | Record a meeting with the requester | Backlog | PM, Coordinator, the ticket's SDLC teams | Trace (any register or board), `myturn` | `meetingDialog`, `saveMeeting`, `meetingsPanel` [meetings.js:18-60](../../js/meetings.js#L18-L60) | ＋ Record meeting, Edit | None | Implemented | Date, type, both sides, summary, result & to-do, next meeting, remark; next date reminds the PM |

## Business analysis

| ID | Use case | Module | Actor | Route | Files | User actions | API | Status | Observations |
|---|---|---|---|---|---|---|---|---|---|
| UC-14 | Pick up a BA ticket by BA code | Business Analysis | R&D Chief | `ba` tab: Board | `confirmPick` [tickets.js:437](../../js/tickets.js#L437), `prefillByCode` [roster.js:162](../../js/roster.js#L162) | BA code, project, stage, weight, crew per code, shared Flow | None | Implemented | One project per code |
| UC-15 | Work Flow and UI/UX cards to a printed document | Business Analysis | BA Leader, BA Member | `ba` tab: Board | `streams`, `syncCodes`, `nextStep` [tickets.js:480-558](../../js/tickets.js#L480-L558), [tickets.js:480-481](../../js/tickets.js#L480-L481) | Start, Send for review (demo), Printed, mark done | None | Implemented | Flow first is a reminder only |

## Initiation & Planning

| ID | Use case | Module | Actor | Route | Files | User actions | API | Status | Observations |
|---|---|---|---|---|---|---|---|---|---|
| UC-16 | Draft project initialization | Project Mgmt | Dev Leader | `dev` tab: Board, `projectinit` | `draftDialog`, `confirmDraft`, `saveInitDraft` [initform.js:356-383](../../js/initform.js#L356-L383) | 9 steps: projects, problem and objective, scope and deliverables, risks, Development team, needs, dates, features and updates, timeline; Save draft, Submit to PM | None | Implemented | Several projects per ticket; opened from a project card it starts with that project; working-day timeline |
| UC-17 | Finalize project initialization | Project Mgmt | PM | `projectinit` | `finalizeDialog`, `confirmFinalize` [initform.js:384-401](../../js/initform.js#L384-L401), `approveInit`, `ensureProject` [tickets.js:1151-1201](../../js/tickets.js#L1151-L1201) | Correct any step, decide charter and teams, add new-project details, Save draft, Finalize | None | Implemented | Creates project, version, tasks (also for related projects), risks |
| UC-18 | Return project initialization | Project Mgmt | PM | `projectinit` | `returnDialog`, `confirmReturn` [tickets.js:1182-1196](../../js/tickets.js#L1182-L1196) | Return with reason | None | Implemented | — |
| UC-19 | Set version | Project Mgmt | PM | `projectinit` | `versionDialog`, `confirmVersion` [tickets.js:1197-1222](../../js/tickets.js#L1197-L1222) | Set version | None | Implemented | Moves tasks to the version |
| UC-20 | Create project charter | Project Mgmt | PM | `projectinit`, `charter` (Add Charter) | `pickCharterInit` [charterform.js:331](../../js/charterform.js#L331), `charterDialog`, `confirmCharter` [tickets.js:1270-1345](../../js/tickets.js#L1270-L1345), `saveCharterDraft` [charterform.js:309](../../js/charterform.js#L309) | Pick a finalized initialization (grouped by ticket); review the template in 6 steps; Save draft, Create charter | None | Implemented | Fields filled in from the system, editable |
| UC-21 | Plan the SDLC in the charter | Project Mgmt | PM, Coordinator | `charterdetail` | `planEditor`, `applyTemplate` [sdlc.js:176-243](../../js/sdlc.js#L176-L243) | Template (New system, Enhancement, Fix bug), required, start, due, starts after | None | Implemented | Locked while signing |
| UC-22 | Sign the charter as PM | Project Mgmt | PM | `charterdetail`, `myturn` | `signDialog`, `saveSign` [signoff.js:72-111](../../js/signoff.js#L72-L111) | Sign | None | Implemented | Needs a plan without gaps |
| UC-23 | Record the Deputy Director's and Director's charter signatures, or a return; sign the changes to an approved charter again | Project Mgmt | PM (Director, Deputy if used) | `charterdetail`, `myturn` | same; `captureBaseline`, `charterChanges`, `startResign` [sdlc.js:104-135](../../js/sdlc.js#L104-L135), `charterTextChanges` [charterform.js:118](../../js/charterform.js#L118) | Record signature, Return with reason, Sign the changes as PM | None | Implemented | Director's signature = baseline; a changed charter is signed again (Q2) |
| UC-24 | Print a charter or sign-off for signature | Project Mgmt | PM | `charterdetail`, `signoffdetail` | `printCharter`, `charterAnnex` [charterform.js:257-290](../../js/charterform.js#L257-L290), `printSheet` [signoff.js](../../js/signoff.js), `printSignoff` [signoffform.js:220](../../js/signoffform.js#L220) | Print for signature | None | Implemented | Paper charter layout, then the timeline annex with a month chart; paper sign-off layout (planned and actual dates, resource with SDLC weights, four comments, Deputy Director and Director) |

## Projects & Versions

| ID | Use case | Module | Actor | Route | Files | User actions | API | Status | Observations |
|---|---|---|---|---|---|---|---|---|---|
| UC-25 | Manage projects | Project Mgmt | PM, Coordinator | `projectversion`, `workspace` | [pages.js:411-418](../../js/pages.js#L411-L418), `problem` [pages.js:865-884](../../js/pages.js#L865-L884) | Add, Edit, Delete, Open | None | Implemented | Code DICT-platform-shortcut |
| UC-26 | Pause, suspend or restart a project | Project Mgmt | PM | `workspace` | `projectFields`, `pauseBanner` [pages.js:1195-1204](../../js/pages.js#L1195-L1204) | On Hold with reason, Suspended with decision, restart | None | Implemented | Single decision (Q1 decided: keep) |
| UC-27 | View project detail | Project Mgmt | Any officer | `workspace` | `workspacePage` [pages.js:1250-1262](../../js/pages.js#L1250-L1262) | Switch project, Edit | None | Implemented | Health with warning signs |
| UC-28 | Manage versions | Version Mgmt | PM, Coordinator | `workspace`, `versiondetail` | [pages.js:419](../../js/pages.js#L419), `versionProgress` [pages.js:1177-1183](../../js/pages.js#L1177-L1183) | Add, Edit, Delete, override progress | None | Implemented | Closed only by sign-off |
| UC-29 | View version detail | Version Mgmt | Any officer | `versiondetail` | `versionPage` [pages.js:1265-1306](../../js/pages.js#L1265-L1306) | Six tabs | None | Implemented | Audit filtered to the version |
| UC-30 | Manage documents | Project Mgmt | PM, Coordinator | `documents`, team pages, `workspace`, `versiondetail` | [pages.js:293](../../js/pages.js#L293), `docCascade` [pages.js:488-494](../../js/pages.js#L488-L494) | Add, Edit, Delete, copy path | None | Partial | Share-drive paths; no upload |
| UC-31 | Manage risks | Project Mgmt | PM, Coordinator | `workspace`, `versiondetail` | [pages.js:425](../../js/pages.js#L425) | Add, Edit, Delete | None | Implemented | — |

## SDLC

| ID | Use case | Module | Actor | Route | Files | User actions | API | Status | Observations |
|---|---|---|---|---|---|---|---|---|---|
| UC-32 | Plan the SDLC of a version without a charter | SDLC | PM, Coordinator | `versiondetail` tab: Delivery | `versionDelivery`, `planEditor` [pages.js:1290-1296](../../js/pages.js#L1290-L1296) | as UC-21 | None | Implemented | No approval step |
| UC-33 | Update an SDLC activity | SDLC | PM, Coordinator, Chief, Team Leader | `versiondetail` tab: Delivery | `activityCard`, `setStatus` [sdlc.js:211-214](../../js/sdlc.js#L211-L214), [sdlc.js:211-233](../../js/sdlc.js#L211-L233) | Status, deliverable, evidence | None | Implemented | Not linked to boards (W1) |
| UC-34 | Assign members to an activity | SDLC | PM, Coordinator, Chief (own bureau) | `versiondetail` tab: Delivery | `canAssign`, `addMember`, `removeMember` [sdlc.js:53](../../js/sdlc.js#L53), [sdlc.js:53-62](../../js/sdlc.js#L53-L62) | ＋ Assign member, × remove | None | Implemented | — |
| UC-35 | View SDLC Overview | SDLC | Any officer | `sdlc` | `pages.sdlc` [sdlc.js:214-231](../../js/sdlc.js#L214-L231) | Open version, open charter, Export CSV | None | Implemented | — |
| UC-36 | Prepare and review a sign-off | SDLC | PM | `signoff`, `signoffdetail`, `myturn` | `pickSignoffVersion`, `prepareSignoff`, `signoffCheck`, `pages.signoffdetail`, `signedCopyDialog` [signoff.js:170-195](../../js/signoff.js#L170-L195), [signoff.js:165-214](../../js/signoff.js#L165-L214) | Add Sign-off (versions ready to close), list filters, nine review tabs, Record signed copy, Delete a Draft | None | Implemented | One per version |
| UC-37 | Sign the sign-off as PM | SDLC | PM | `signoffdetail`, `myturn` | `canSign`, `saveSign` [signoff.js:38-41](../../js/signoff.js#L38-L41), [signoff.js:91-111](../../js/signoff.js#L91-L111) | Tick reviewed, Sign | None | Implemented | Every ticket Completed |
| UC-38 | Record the Deputy Director's and Director's sign-off signatures, or a return | SDLC | PM (Director, Deputy if used) | `signoffdetail`, `myturn` | same | Record signature, Return | None | Implemented | Director's signature closes the version |

## Development & Integration

| ID | Use case | Module | Actor | Route | Files | User actions | API | Status | Observations |
|---|---|---|---|---|---|---|---|---|---|
| UC-39 | Raise a DB request (DBR001) | Dev & Integration | Dev Leader, Dev Member | `dev` tab: Requests | `requestDialog`, `saveRequest` [requestforms.js:99-216](../../js/requestforms.js#L99-L216) | New DBR001 (paper fields), resubmit, cancel, print | None | Implemented | Signed on the paper route (UC-40) |
| UC-40 | Sign a DB request | Dev & Integration | R&D deputy chief → R&D Chief → Deputy Director → PM → DB Leader → DB deputy chief → DB Chief | `dev` / `db` tabs, `myturn` | `chainOf`, `reqSignDialog`, `saveReqSign`, `reqReturn` [requests.js:30-185](../../js/requests.js#L30-L185) | Confirm, Approve or reject, Receive, Agree or disagree, Approve and assign (officer, due, priority), Return | None | Implemented | Deputy steps named per project; skipped when none; reject returns to Development |
| UC-41 | Record a DB request's result | Dev & Integration | DB Chief, Leader, Member | `db` tab: DB Requests | `dbDoneDialog`, `dbDone` [requests.js:188-203](../../js/requests.js#L188-L203) | Mark done with result and date | None | Implemented | — |
| UC-42 | Build and deploy to DEV | Dev & Integration | Dev Leader | `dev` tab: Build & Deploy (`jenkins`) | `runBuild`, `jenkinsPage` [workflows.js:303-313](../../js/workflows.js#L303-L313) | Version, branch, simulated result, Build & Deploy | None (Jenkins not called) | Partial | One project; fixed lists |
| — | Link a repository and branches; GitLab activity | Dev & Integration | — | `managementreport` | [workflows.js:395-396](../../js/workflows.js#L395-L396) | — | None | UI Only / Missing | Sample report |

## QA / UAT

| ID | Use case | Module | Actor | Route | Files | User actions | API | Status | Observations |
|---|---|---|---|---|---|---|---|---|---|
| UC-43 | Raise a QA request (FQA03 Release / Beta n, FQA04) | QA/UAT | Dev Leader, Dev Member | `dev` tab: Requests | `requestDialog`, `taskTable`, `featureGroups`, `saveRequest` [requestforms.js:99-259](../../js/requestforms.js#L99-L259) | Paper sections; features and updates with their tasks and commits as items, other tasks, extra items; UAT ref; print | None | Implemented | Beta rules enforced; feature reference is the item ID |
| UC-44 | Sign a QA request | QA/UAT | R&D deputy chief → R&D Chief → Deputy Director → PM → QA Leader → QA deputy chief → QA Chief | `qarequest`, `myturn` | `chainOf`, `canSignStep`, `saveReqSign` [requests.js:30-172](../../js/requests.js#L30-L172), `qaActions` [workflows.js:223](../../js/workflows.js#L223) | Confirm, Approve or reject (priority), Receive, Agree or disagree, Return | None | Implemented | Decided 17 Dec 2026; a disagreement goes on to the chief |
| UC-45 | Assign testers | QA/UAT | QA Leader, QA Chief | `qarequest` | [workflows.js:181-184](../../js/workflows.js#L181-L184) | Tester per item, start UAT | None | Implemented | QA team officers |
| UC-46 | Record Pass / Fail | QA/UAT | QA Member, QA Leader | `qarequest` | `qaResult`, `qaSendForVerification` [workflows.js:154-165](../../js/workflows.js#L154-L165) | Remark, Pass, Fail, Send for verification | None | Implemented | No defect register |
| UC-47 | Verify results and issue the RQA05 | QA/UAT | QA Leader, QA Chief | `qarequest` | `qaVerify` [workflows.js:166](../../js/workflows.js#L166), `rqa05Dialog`, `saveRqa05`, `printRqa05` [rqa05.js:34-105](../../js/rqa05.js#L34-L105) | Verify results, complete the RQA05, print | None | Implemented | Paper V1.1.1 layout |
| UC-48 | Record a fix and request a retest | QA/UAT | Dev Leader | `qarequest` | `qaRetest` [workflows.js:176-182](../../js/workflows.js#L176-L182) | New UAT reference, request retest | None | Implemented | — |
| UC-49 | Record the signed RQA05, or keep a beta as a test build | QA/UAT | PM | `qarequest`, `myturn` | `qaDecide`, `qaKeepBeta` [workflows.js:194-224](../../js/workflows.js#L194-L224) | Deputy Director's and Director's decisions and dates, reference, reason | None | Implemented | FQA03 and FQA04 alike; Director only after the DD approves |
| UC-50 | Attach the official approval document | QA/UAT | PM | `qarequest` | `qaUpload` [workflows.js:210-215](../../js/workflows.js#L210-L215) | Upload document | None | Partial | File name only; optional |
| UC-51 | Deploy to production | QA/UAT | Deployment Member, Deployment Leader | `qarequest` | [workflows.js:187-194](../../js/workflows.js#L187-L194), `qaDeployFail` [workflows.js:216-221](../../js/workflows.js#L216-L221) | Start, Mark Released, Mark Failed (reason), Retry | None | Implemented | Drives the Production activity |

## Reports & Timesheet

| ID | Use case | Module | Actor | Route | Files | User actions | API | Status | Observations |
|---|---|---|---|---|---|---|---|---|---|
| UC-52 | View dashboard | Reporting | Any officer | `dashboard` | `dashboardPage` [pages.js:1353-1368](../../js/pages.js#L1353-L1368), `focusOf` [workflows.js:381-386](../../js/workflows.js#L381-L386) | Open waiting items, open versions | None | Implemented | — |
| UC-53 | View management summary and reports | Reporting | Roles with the menu | `managementreport` | `managementPage` [pages.js:1371-1381](../../js/pages.js#L1371-L1381), `REPORTS` [workflows.js:319-354](../../js/workflows.js#L319-L354) | Group by, eight tabs, Export CSV | None | Implemented | GitLab tab sample data |
| UC-54 | View data-quality report | Reporting | Roles with the menu | `adminreport` | `adminReport` [pages.js:1383-1389](../../js/pages.js#L1383-L1389) | Export CSV | None | Implemented | Charter check ignores "Not required" |
| UC-55 | Fill in and submit a weekly timesheet | Timesheet | Chief, Team Leader, Team Member | `timesheet`, team page tab: Timesheet | `sheetDialog`, `suggestHours`, `saveSheet` [timesheet.js:82-158](../../js/timesheet.js#L82-L158) | Fill suggested hours, Save, Submit | None | Implemented | Rows from tasks |
| UC-56 | Review a timesheet | Timesheet | Chief (own bureau) | same | `decideSheet` [timesheet.js:138-146](../../js/timesheet.js#L138-L146) | Review, Return (reason) | None | Implemented | — |
| UC-57 | Approve a timesheet | Timesheet | PM | same | same | Approve, Return (reason) | None | Implemented | — |
| UC-58 | Export CSV | Reporting | Any officer | every register and report | `exportCsv` [pages.js:787-799](../../js/pages.js#L787-L799) | Export CSV | None | Implemented | Visible rows only |

## Administration

| ID | Use case | Module | Actor | Route | Files | User actions | API | Status | Observations |
|---|---|---|---|---|---|---|---|---|---|
| UC-59 | Manage officers | Administration | PMS Administrator | `officers` tab: Officer List | `addOfficerDialog`, `addOfficer`, `setOfficer`, `toggleOfficer` [admin.js:11-61](../../js/admin.js#L11-L61) | Add (dialog), change bureau / team / role / Also leads projects, Activate, Deactivate | None | Implemented | Management has no bureau; one chief per bureau; no edit of name or email, no delete |
| UC-60 | Manage bureaus | Administration | PMS Administrator | `bureaus` tab: Bureau List | `bureausPage`, `addBureau` [admin.js:9](../../js/admin.js#L9), [admin.js:255](../../js/admin.js#L255) | Add bureau | None | Partial | Shows Deputy Directors, chief, deputy chiefs; no edit or retire |
| UC-61 | Configure permissions and menus | Administration | PMS Administrator | `officers` tab: Roles & Permissions (`roles`) | `rolesAndPermissions` [admin.js:11-47](../../js/admin.js#L11-L47) | Tick permissions and menus, Reset; the role mapping is read-only | None | Implemented | No new roles |
| UC-62 | Change system settings | Administration | PMS Administrator | `systemsettings` tab: General | `settingsForm` [pages.js:1391-1395](../../js/pages.js#L1391-L1395) | Period, timezone, GitLab, Jenkins | None | UI Only | Settings never read |
| UC-63 | View audit history | Administration | Any officer | `systemsettings` tab: Audit history, `versiondetail` | `auditTable` [admin.js:448-451](../../js/admin.js#L448-L451), `versionAudit` [pages.js:1298-1306](../../js/pages.js#L1298-L1306) | — | None | Implemented | Records role, not officer |
| UC-64 | Reset demo data | Administration | PMS Administrator | `systemsettings` | `resetData` [app.js:42-46](../../js/app.js#L42-L46) | Reset all demo data | None | Implemented | Mockup feature |
| UC-65 | Switch the style and collapse the menu | Administration | Any officer | top bar, sidebar | [app.js:74-122](../../js/app.js#L74-L122) | Style: Workspace / Registry / Route line; Collapse menu | None | Implemented | Kept per browser |
| UC-67 | Set a project's team | Project Control | Chief (own bureau) | `workspace`: Teams on this project | `teamPanel`, `rosterDialog`, `confirmRoster` [roster.js:54](../../js/roster.js#L54), [roster.js:54-67](../../js/roster.js#L54-L67) | Project lead, co-lead, members, P; BA code for Business Analyst | None | Implemented | Kept in the browser; fills pick-up |
| UC-68 | Verify related teams and start them | Project Control | PM | `projectinit` tab: Waiting for PM | `involveRows`, `approveInit` [tickets.js:731](../../js/tickets.js#L731), [tickets.js:731](../../js/tickets.js#L731) | Related teams, Start now | None | Implemented | A team already on the ticket gets the project recorded |
| UC-69 | Combine initializations in one charter | Project Control | PM | Approved initialization, *Create charter* / *Change combined projects* / Add Charter form | `charterDialog`, `confirmCharter` [tickets.js](../../js/tickets.js) | Base project, covered projects | None | Implemented | Same ticket only; base version sign-off closes all |
| UC-70 | Review teams and tasks of a charter | Project Control | PM | *Create charter*: Timeline step; *Change combined projects* dialog | `confirmCharter`, `charterBlock`, `applyTeams`, `applyTasks` [tickets.js](../../js/tickets.js) | Create: teams with a task in the timeline join; Change combined projects: teams involved, tasks | None | Implemented | No team is taken off at create; Waiting teams and Not Started tasks only when changing |
| UC-71 | Edit the charter sections, resource and timeline | Project Mgmt | PM, Coordinator | `charterdetail` | `charterEditDialog`, `saveCharterForm`, `refillTimeline` [charterform.js:231-255](../../js/charterform.js#L231-L255) | Edit charter, Edit project resource, Edit timeline, Fill again from the ticket | None | Implemented | Locked while signing; a change after approval is signed again |
| UC-73 | Fill the sign-off form | SDLC | PM (admin after the PM signs) | `signoffdetail` tab: Sign-off form | `signoffFormTab`, `signoffEditDialog`, `saveSignoffForm` [signoffform.js:156-209](../../js/signoffform.js#L156-L209) | Edit sign-off form: header, scope, actual dates, people, Document / Scope / Quality / Time ticks; Fill again from the charter and timesheets | None | Implemented | Filled in from the charter, the timesheets and the release; SDLC weights from timesheet hours, frozen when the PM signs |
| UC-74 | Change a pick-up after it was saved | Backlog | Chief (own bureau); administrator also after Done | team page tab: Board; Trace | `pickDialog(id, team, true)`, `fillPickEdit`, `pickEditProblem`, `pickChanges` [tickets.js:349-440](../../js/tickets.js#L349-L440) | Edit pick-up, Save changes | None | Implemented | While Assigned, In Progress or In Review (administrator: also Done, logged as override); codes without stages stay one card; status kept; work-bearing codes, projects and task owners cannot be removed |
| UC-75 | Delete a charter draft | Project Mgmt | PM (administrator: any charter, logged) | `charter` | `CHARTER_LIST.canDelete` [pages.js:1401](../../js/pages.js#L1401), `charterDeleteEffects`, `freeCharterInits` [charterform.js:374-392](../../js/charterform.js#L374-L392), `deleteMessage` [pages.js:1003](../../js/pages.js#L1003) | Delete (confirmation lists what happens) | None | Implemented | Frees the initializations; removes still-Waiting teams the charter added; tasks stay |
| UC-72 | Keep the public holidays | Administration | PMS Administrator | `systemsettings` tab: Public holidays | `holidayPanel`, `addHoliday`, `removeHoliday` [initform.js:33-49](../../js/initform.js#L33-L49) | Add, Remove | None | Implemented | Used by every timeline |
| — | Configure SDLC templates, activities and teams | Administration | — | — | [sdlc.js:8-25](../../js/sdlc.js#L8-L25), [tickets.js:7-17](../../js/tickets.js#L7-L17) | — | None | Missing | Fixed in code |

## Organisation and features (added 17–18 Dec 2026)

| ID | Use case | Module | Actor | Route | Files | User actions | API | Status | Observations |
|---|---|---|---|---|---|---|---|---|---|
| UC-76 | Assign deputy chiefs to projects | Administration | Chief (own bureau), administrator | `bureaus` tab: Deputy Chiefs (`deputychiefs`) | `deputyPanel`, `depTable`, `depBulk`, `setProjectDeputy` [admin.js:9-67](../../js/admin.js#L9-L67) | Choose bureau, filter, search, select per project, bulk assign or remove | None | Implemented | One per project per bureau; 50 per page |
| UC-77 | Set the bureaus and teams each Deputy Director leads | Administration | PM, Director, administrator | `bureaus` tab: Deputy Directors (`deputydirectors`) | `ddPanel`, `setDdBureau`, `setDdTeam` [admin.js:9-20](../../js/admin.js#L9-L20) | Whole bureau, per team | None | Implemented | One Deputy Director per team |
| UC-78 | Work one card per project crew | Backlog | The team | team page tab: Board | `perProject`, `syncCrews`, `advanceCrew`, `rollCrews` [tickets.js:97-109](../../js/tickets.js#L97-L109), [tickets.js:100](../../js/tickets.js#L100) | Start work, send for review, complete review, tasks, remarks per card | None | Implemented | All teams but BA; team status rolls up |
| UC-79 | Key in features and updates | Project Mgmt | Dev Leader, PM | `projectinit` | `featuresEditor`, `ftRefresh`, `readFeatures`, `featRef` [initform.js:237-303](../../js/initform.js#L237-L303) | Add, type, title, project, remove | None | Implemented | Reference = project code + F/U + number per project |
| UC-80 | Put a task under a feature or update | Backlog | Dev Leader, R&D Chief; PM | `projectinit` (timeline), `dev` tab: Board (breakdown, Edit tasks) | `breakRow`, `confirmBreakdown`, `ticketTasksDialog`, `saveTicketTasks` [tickets.js:1416-1550](../../js/tickets.js#L1416-L1550) | Feature or update picker | None | Implemented | Groups the tasks in the QA request |
| UC-81 | See a feature's commit history | Dev & Integration | Any officer | `projectinit` (View), QA request dialog | `gitCommits`, `commitHistory`, `featureTree` [initform.js:202-210](../../js/initform.js#L202-L210), [initform.js:202](../../js/initform.js#L202) | Open the commit list | None | Partial | Sample commits; GitLab not connected |

## Status totals

| Status | Count of numbered use cases (UC-01 to UC-81) |
|---|---|
| Implemented | 75 |
| Partial | 5 |
| UI Only | 1 |
| Unclear | 0 |

Partial: UC-30 (documents not uploaded), UC-42 (Jenkins simulated), UC-50 (approval document), UC-60 (bureaus), UC-81 (sample commits). UI Only: UC-62 (settings). Separately, unnumbered rows list intended functions with no use case in the code (GitLab linking, template and team configuration). Open business rules are listed in [overall-business-lifecycle.md](overall-business-lifecycle.md#open-questions).

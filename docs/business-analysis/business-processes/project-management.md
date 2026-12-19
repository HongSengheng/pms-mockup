# Project management

**Menus:**
- Initiation & Planning → Project Initialization (`projectinit`), Project Charter (`charter` → `charterdetail`)
- Project Control → Projects & Versions (`projectversion` → `workspace`), Document Tracking (`documents`)

**Files:** [js/initform.js](../../../js/initform.js) (the project initialization form, its timeline and the public holidays), [js/charterform.js](../../../js/charterform.js) (the charter form, its template, print and the Add charter picker), [js/tickets.js](../../../js/tickets.js) (initialization list, finalizing, charter creation), [js/signoff.js](../../../js/signoff.js) (signatures), [js/sdlc.js](../../../js/sdlc.js) (delivery plan in the charter), [js/pages.js](../../../js/pages.js) (registers, project detail, health)
**API:** none (client-side only)

## Current implementation

### Project initialization

Project initialization turns a ticket into projects. The Development leader drafts it once the R&D Chief has picked up the Development team. The PM finalizes it before development work can start. The form follows DICT's paper Project Initialization template (*Initiation-Timeline*): the leader fills in only the Development team's resource; the charter later adds the sponsor, the other teams and the signatures.

```mermaid
flowchart TD
  S(["Development team picked up<br/>on a ticket"]) --> L1
  subgraph TL["Dev Leader"]
    L1["Open the 9-step form<br/>(or continue a saved draft)"]
    L2["Projects · Problem and objective ·<br/>Scope and deliverables · Risks ·<br/>Development team · Needs ·<br/>Dates and remark · Features and updates ·<br/>Timeline (tasks under features)"]
    L3["Submit to PM"]
    L9["Save draft"]
    L4["Revise returned draft"]
  end
  subgraph SYS["System"]
    S1["Check each step; jump to the<br/>first step with a problem.<br/>Tasks over 10 working days: warn"]
    S2["Init status: Submitted<br/>Charter from Needs (Yes / No / To decide)<br/>Work Package: PM to finalize"]
    S3["Create project if new:<br/>code DICT-platform-shortcut, managers"]
    S4["Create version if given and new<br/>(Planning)"]
    S5["Teams: new ones join as Waiting<br/>or start now; teams already on the ticket<br/>get the project recorded"]
    S6["Create the timeline's tasks (Not Started)<br/>with working-day dates, each under its feature;<br/>risks into the risk register"]
    S7["Init status: Approved<br/>Development can start on the projects it covers"]
    S8["Init status: Returned, with reason"]
  end
  subgraph PM["Project Manager"]
    P1{"Review on<br/>Project Initialization"}
    P2["Correct any step; decide the charter<br/>and the teams for each Don't know;<br/>for a new project add KH name, shortcut,<br/>platform, type, managers; Finalize"]
    P9["Save draft"]
    P3["Return with reason"]
    P6{"Charter required?"}
    P7["Create charter"]
  end
  L1 --> L2 --> L3 --> S1 --> S2 --> P1
  L2 --> L9 --> L1
  P1 -->|"Finalize"| P2 --> S3 --> S4 --> S5 --> S6 --> S7 --> P6
  P2 --> P9 --> P1
  P1 -->|"Return"| P3 --> S8 --> L4 --> L3
  P6 -->|"Yes"| P7 --> CH(["Charter process"])
  P6 -->|"No"| E(["PM plans the SDLC on<br/>Version Detail → Delivery"])
```

**The nine steps.** The form is a wizard: a step list on the left, Back and Next, and every step reachable at any time (`initSteps`, `wizard` [initform.js:254](../../../js/initform.js#L254), [charterform.js:187](../../../js/charterform.js#L187)). The paper's Khmer and English labels are kept.

| Step | What is filled in | Rule |
|---|---|---|
| 1. Projects | One block per project: project (search, existing or *New project…*), version (optional, typed, always new), related projects that may be involved, each with an optional version | Starts with one block per project the teams already recorded on the ticket (`draftStartProjects` [tickets.js:796](../../../js/tickets.js#L796)), or with the one project of the card it was opened from. At finalize, a new project also needs its KH name, shortcut, platform, type and managers. |
| 2. Problem and objective | Problem, objective | Shared by every project of the draft |
| 3. Scope and deliverables | Scope, dimension (who uses it), deliverables | Shared |
| 4. Risks | Risk, impact (High / Medium / Low), risk reduction action | Optional. At finalize each risk goes into the risk register for the version. |
| 5. Development team | Member and responsibility | Only the Development team; the other teams come in the charter (`devRow` [initform.js:73](../../../js/initform.js#L73)) |
| 6. Needs | The paper's six questions, each Yes / No / Don't know: project charter; BA designs the UI / flow; database update; Training trains users; video (Media); announcement or instruction (Instruction) | Yes involves the team; Don't know leaves it to the PM. The charter answer sets *Required*, *Not required* or *To decide* (`NEEDS`, `charterFromNeeds` [initform.js:52-68](../../../js/initform.js#L52-L68)). At finalize the PM sees the answers, a note of what the leader did not know, and decides the charter and the teams to involve. |
| 7. Dates and remark | Expected starting date, expected completion date, remark | Optional |
| 8. Features and updates | One line per feature or update the project delivers: type (Feature or Update), title, project. Each gets a reference shown on the line. | See below |
| 9. Timeline | One card per task: No, item and project, the feature or update it belongs to, team and owner, predecessor (*After No*), days, start, finish | See below |

**Features and updates.** What the project delivers, decided 18 Dec 2026 (`featuresEditor`, `ftRefresh`, `readFeatures` [initform.js:237-303](../../../js/initform.js#L237-L303)):

- The leader keys in only the type, the title and (when the draft has several projects) the project. Nothing about git is typed.
- Each line gets a **reference**: the project code, F (feature) or U (update), and a number that runs per project across all its tickets and versions, e.g. `DICT-WEB-TCM-F1`, `DICT-WEB-TCM-U3`. A new project has no code until it is created, so its draft shows only `F1`.
- Developers start each commit message with the reference; the PMS finds the commit history by it (`gitCommits`, `commitHistory`). GitLab is not connected: the sample commits are for TCMS v1.8.
- A saved line keeps its number when others are removed or its type changes, so its tasks and commits follow it.
- **At least one feature or update is required** to submit or finalize (decided 18 Dec 2026): every task belongs to one (`initFormProblem` [initform.js:297](../../../js/initform.js#L297)).
- Each feature is the parent of tasks: the timeline, the Development breakdown and the task edit dialog each have a *Feature or update* picker. **Every timeline task must have one**; *Other* is not offered there. In the breakdown and *Edit tasks* a Development task left unpicked is **Other (not a feature or update)**, for support work such as set-up or code review.
- The features belong to the version. Each FQA on the version tests some of them: a beta the ones ready so far, the final release all of them, an FQA04 the updates it changes. The QA request lists the features to test with their tasks below ([qa-uat.md](qa-uat.md#raise-a-qa-request)).
- The Development task board and the Task List show each task's feature or update as a chip with its reference, or *Other* (`belongChip` [tickets.js:964](../../../js/tickets.js#L964)).
- *View* shows each feature with its reference, type, commits and the tasks under it (the live tasks with their status once created), then the tasks under none (`featureTree` [initform.js:404](../../../js/initform.js#L404)).

**The timeline.** It replaces the old *size* and *effort* fields (`timelineEditor`, `recalcTimeline` [initform.js:176](../../../js/initform.js#L176), [initform.js:117](../../../js/initform.js#L117)).

- The first task takes a start date (by default the expected starting date). A task with a predecessor starts the next working day after it finishes; its start is then worked out and read-only.
- Finish = start + days in **working days**: weekends and public holidays are skipped (`finishOf` [initform.js:26](../../../js/initform.js#L26)). The holidays are kept by the administrator under *System Settings → Public holidays* (`holidayPanel` [initform.js:33](../../../js/initform.js#L33)); the sample list has Cambodia's 2026–2027 holidays.
- A task longer than 10 working days shows *Split: n days*. Submitting asks to confirm; it is not blocked. A predecessor that is not above the task is flagged.
- A task can belong to a project being drafted or to a **related project** ticked in step 1 (shown as "(related)"). At finalize, a related project's task is created under that project, and under its version if one was chosen (`taskHome` [tickets.js:1144](../../../js/tickets.js#L1144)).
- Tasks move up and down and can be removed; predecessor numbers follow (`tlMove`, `tlRemove` [initform.js:101-115](../../../js/initform.js#L101-L115)).
- A summary line gives the number of tasks, the first start, the last finish and the working days, and warns when the timeline ends after the expected completion date.

**Save draft.** Both the leader and the PM can save the form unchecked and come back. The leader's saved draft is not sent to the PM; the PM's saved changes do not touch the leader's submission until *Finalize*. Work Package then reads *Finish the project initialization draft* or *Finish finalizing…* with *Continue* (`saveInitDraft`, `saveFinalizeDraft` [initform.js:336](../../../js/initform.js#L336), [initform.js:344](../../../js/initform.js#L344)).

| Step | Evidence | Status |
|---|---|---|
| Draft (several projects per ticket, shared problem, scope, risks, needs, features and timeline); a later draft adds initializations and replaces only the returned ones | `draftDialog`, `confirmDraft` [initform.js:356](../../../js/initform.js#L356), [initform.js:363](../../../js/initform.js#L363) | Implemented |
| Development blocked until finalized, **per project** (see below); *Break down* and *Add tasks* also open only after the finalize, because every task belongs to a feature of the initialization | `canBreakDown` [tickets.js:664](../../../js/tickets.js#L664), `coverOf`, `projectInitReady`, `projectNeedsDraft`, `nextStep` [tickets.js:652-654](../../../js/tickets.js#L652-L654), [tickets.js:653](../../../js/tickets.js#L653) | Implemented |
| Features and updates with a reference per project; tasks under them; commit history by reference | `featuresEditor`, `featRef`, `commitHistory`, `featureOfTask` [initform.js:237-303](../../../js/initform.js#L237-L303) | Implemented (commits are sample data) |
| Each step checked on submit; the form opens the step to fix | `initFormProblem`, `initProblem` [initform.js:297](../../../js/initform.js#L297), [tickets.js:777](../../../js/tickets.js#L777) | Implemented |
| Finalize (with edits, PM decides charter and teams) | `finalizeDialog`, `confirmFinalize`, `approveInit`, `ensureProject` [initform.js:384-411](../../../js/initform.js#L384-L411), [tickets.js:1151](../../../js/tickets.js#L1151) | Implemented |
| Return with reason | `returnDialog` [tickets.js:1182](../../../js/tickets.js#L1182) | Implemented |
| Set the version later; it moves the tasks to the version | `versionDialog` [tickets.js:1197](../../../js/tickets.js#L1197) | Implemented |
| Working-day timeline with public holidays | `finishOf`, `recalcTimeline`, `holidayPanel` [initform.js:26-67](../../../js/initform.js#L26-L67) | Implemented |
| View an initialization, every section, features with their commits and tasks | `viewInit`, `featureTree` [initform.js:412-438](../../../js/initform.js#L412-L438) | Implemented |
| List by step: Waiting for draft, Waiting for PM, Returned, Finalized, All; each role opens on its own step | `initPage` [tickets.js:1361](../../../js/tickets.js#L1361) | Implemented |

**Which projects need an initialization** (decided 18 Dec 2026). The wait is per project card on the Development board (`coverOf` [tickets.js:652](../../../js/tickets.js#L652)):

| Case | The card for project X |
|---|---|
| X has its own initialization | Follows it: waits while it is Submitted or Returned, starts when it is finalized |
| X is a related project ticked on another initialization of the ticket | Follows that initialization |
| X is named in no initialization, but the ticket has some | Follows the ticket's initializations: a project left out of a draft on the same ticket is already included and needs no initialization of its own |
| The ticket has no initialization yet | *Draft project initialization*; Work Package shows one turn for the whole ticket |

The leader decides when drafting whether to include the ticket's other projects; a draft opened from one card starts with that card's project.

Earlier sample initializations that still have *size* and *effort* show the timeline's dates instead when it has any; finalizing removes the old fields.

Sample data: AP-037-1 (Tax Certificate Management System v1.8) has three features (`DICT-WEB-TCM-F1`, `-F2`, `-U3`) with sample commits, a five-task timeline under them, and the tasks TSK-040 to TSK-044 (one still In Progress, so F2 is not ticked by default in a QA request).

### Project charter

A charter carries the version's scope **and** its SDLC delivery plan. The page and the print follow DICT's paper Project Charter. The PM signs first, then the Deputy Director, then the Director. Management does not log in, so the PM records the Deputy Director's and Director's signatures with the date each one signed ([signoff.js:1-5](../../../js/signoff.js#L1-L5)).

```mermaid
flowchart TD
  S(["Finalized initialization"]) --> P0
  subgraph PM["Project Manager"]
    P0["Project Charter → Add Charter:<br/>pick the initialization (grouped by ticket)"]
    P1["Review the template in 6 steps;<br/>Save draft or Create charter (Draft)"]
    P2["Edit charter sections;<br/>plan the SDLC: activities, due dates, order"]
    P3["Sign as PM"]
    P4["Print for signature<br/>(charter + timeline annex)"]
    P5["Record Deputy Director's signature<br/>(date not before the PM's)"]
    P6["Record Director's signature"]
    P7["Revise and sign again"]
  end
  subgraph SYS["System"]
    G{"Plan has gaps?<br/>(no activity, or one without a due date)"}
    S1["Waiting for Deputy Director<br/>Plan locked"]
    S2["Waiting for Director"]
    S3["Approved by Management<br/>Plan and charter text frozen as baseline"]
    S4["Returned for Revision<br/>Plan unlocked"]
    S5["Changed · sign again<br/>(plan, a charter section, the resource<br/>or the timeline annex differs)"]
    S6["Revision n: Draft<br/>last approval kept; baseline kept<br/>until the Director signs"]
  end
  P8["Sign the changes as PM"]
  P0 --> P1 --> P2 --> P3 --> G
  G -->|"Yes"| P2
  G -->|"No"| S1 --> P4 --> P5 --> S2 --> P6 --> S3
  S1 -->|"Deputy returns (reason)"| S4
  S2 -->|"Director returns (reason)"| S4
  S4 --> P7 --> G
  S3 -->|"PM changes plan or charter"| S5 --> P8 --> S6 --> G
```

**Add charter.** *Project Charter → Add Charter* lists only finalized initializations that have no charter yet, grouped by ticket. *Charter required* ones come first; *Not required* ones stay listed in case the decision changes. Each has *Create charter*, or *Continue draft* when a charter draft was saved (`pickCharterInit` [charterform.js:331](../../../js/charterform.js#L331)).

**The charter list.** The list has no *Edit*: a charter is changed on its own page, where the signing rules apply. Each row has *Open*, and *Delete* only on a Draft (the administrator can delete any charter) (`CHARTER_LIST` [pages.js:645](../../../js/pages.js#L645)). The version never changes: it comes from the initialization, so another version needs its own charter.

**The charter template.** *Create charter* opens the paper template in six steps, so the PM reviews and revises what the system offers before the charter exists (`charterDialog` [tickets.js:1270](../../../js/tickets.js#L1270), `charterTemplateSteps` [charterform.js:297](../../../js/charterform.js#L297)):

1. **Projects:** the base project and the others of the same ticket it also covers.
2. **Project and sponsor:** sponsor, project owner, project leader, coordinators, request date.
3. **Problem and objective:** problem, its reference (MoM, letter, DT), objective.
4. **Scope and deliverables:** scope, dimension, deliverables.
5. **Project resource:** member, position and role, responsibility, bureau or group.
6. **Timeline:** the same task cards as the initialization; the annex the charter prints.

**What is filled in for the PM.** Each field shows where its value comes from. The PM can overwrite any of them; a value left as offered stays linked to its source (`charterPull`, `applyCharterTemplate` [charterform.js:27](../../../js/charterform.js#L27), [charterform.js:318](../../../js/charterform.js#L318)).

| Section | Filled in from | Left for the PM |
|---|---|---|
| Project name, code, version, PM | Project and version records | — |
| Sponsor, owner, leader, coordinators, request date | Project owner, "IT Director", the project's coordinators, the ticket's request or decision date | Sponsor |
| Problem, objective | The initialization; else the ticket's impact and expected outcome | Problem reference |
| Scope, dimension, deliverables | The covered initializations (scopes numbered I., II. …) | — |
| Risks | Open risks of the version and covered versions in the risk register | Ranks, risk owners |
| Project resource | The PM, coordinators, each team's chief, leaders and members on the ticket; Development from the initialization's team | Officer positions (ranks) |
| Milestones | The SDLC delivery plan | — |
| Timeline annex | The initialization's timeline, read from the tasks it made on the ticket (No, predecessor, days kept). A charter without an initialization timeline uses the ticket's tasks. *Fill again from the ticket* reloads it. | — |
| Attachments | The ticket's reference documents and its MoM / DT / letter documents | — |

**Teams come from the timeline.** There is no separate teams step: when the charter is created, a team with a task in the timeline is linked to that project, and one not yet on the ticket joins as *Waiting*. No team is taken off. The timeline is the charter's plan; it does not change the teams' real tasks. A team the charter adds is marked as added by it, so deleting the charter can take it away again (`applyTeams` [tickets.js:1242](../../../js/tickets.js#L1242)).

**Save draft.** *Save draft* keeps every step, including the covered projects and the timeline, on the base initialization. Work Package shows *Finish the charter draft for …* with *Continue* (`saveCharterDraft` [charterform.js:309](../../../js/charterform.js#L309)).

**Charter Detail.** The page shows the paper's nine numbered sections with a jump strip: 1 Project and sponsor, 2 Problem and objective, 3 Scope and deliverables, 4 Risks, 5 Project resource, 6 Milestones, 7 Approval, 8 Timeline annex, 9 Attachments. *Edit charter* opens the same steps (without *Projects*); the timeline panel has *Edit timeline* (`charterEditDialog` [charterform.js:231](../../../js/charterform.js#L231)). The delivery plan editor sits under the milestones.

| Button on Charter Detail | When | Evidence |
|---|---|---|
| *Edit charter* | While the charter can be edited (Draft or Returned; the administrator can override, logged) | `canEditCharter` |
| *Change PM* | Draft or Returned. Logged with the old and new PM. | `charterPmDialog`, `saveCharterPm` [charterform.js:344](../../../js/charterform.js#L344) |
| *Record signed copy* / *Change signed copy* | Once Approved by Management (the administrator at any time). The share-drive path shows under the buttons. | `charterCopyDialog`, `saveCharterCopy` [charterform.js:358](../../../js/charterform.js#L358) |
| *Print for signature* | Always | `printCharter` |

([sdlc.js:274-278](../../../js/sdlc.js#L274-L278))

**Delete a charter.** Only a Draft can be deleted; the administrator can delete any charter, and the delete is logged. Deleting it:

- frees its initializations: they show again in *Add charter*, and their teams are worked out again from the ticket;
- removes the teams the charter added that are still *Waiting* with nobody picked, unless another initialization still needs them;
- keeps every team that has been picked up or started, and every task, document and timesheet: these belong to the initialization and the teams, not the charter;
- writes one history entry on each ticket, for example *Charter CH-016 deleted: Back in Add charter: GDT HomeTax … v2.2. Removed with the charter (still Waiting): Database Management*.

The confirmation lists all of this before anything happens, ticket by ticket: what goes back to *Add charter*, which teams are removed and which stay, and, for a charter that is not a Draft, its status and who signed it (`charterDeleteEffects`, `freeCharterInits` [charterform.js:374-392](../../../js/charterform.js#L374-L392), `deleteMessage` [pages.js:1003](../../../js/pages.js#L1003)). Charters created before this change carry no *added by* mark, so deleting one frees its initializations but removes no team.

**Print.** The paper layout in Khmer and English: the header table, each section, risks, resource, expected dates, milestones, and the Deputy Director's and Director's approval rows. A new page carries the **timeline annex**: No, item, predecessor, days, start, finish and a bar for each month, signed by the Director (approved), the Deputy Director (verified) and the PM (prepared) (`printCharter`, `charterAnnex` [charterform.js:257](../../../js/charterform.js#L257), [charterform.js:277](../../../js/charterform.js#L277)).

**Combined charter.** One charter can cover several finalized initializations of the **same ticket**. The base version gives the charter its version, PM and SDLC plan; the scope lists each project's. There is one set of three signatures. Each covered initialization points at the charter, and its Version Detail reads *Planned in charter CH-xxx (base: …)*. While the charter is Draft or Returned, *Change combined projects* adds or removes covered projects; that dialog still shows each project's teams and tasks. Signing off the base version closes every covered version ([tickets.js](../../../js/tickets.js) `charterDialog`, `confirmCharter`; [signoff.js](../../../js/signoff.js)).

A change to an approved charter must be signed again (decided 16 Dec 2026). The system compares the plan, each charter section, the project resource and the timeline annex with what the Director signed. When they differ, the charter shows *Changed · sign again* with the list of changes (for example *Project sponsor changed*, *Timeline annex changed*), and the PM gets the step in Work Package. *Sign the changes as PM* keeps the earlier approval in the charter's revisions and starts the three signatures again. The old baseline stays until the Director signs ([sdlc.js:104-135](../../../js/sdlc.js#L104-L135), `charterTextChanges` [charterform.js:118](../../../js/charterform.js#L118)).

| Step | Evidence | Status |
|---|---|---|
| Add charter: finalized initializations without a charter, grouped by ticket | `pickCharterInit` [charterform.js:331](../../../js/charterform.js#L331) | Implemented |
| List without Edit; Delete only on a Draft (administrator: any, logged) | `CHARTER_LIST` [pages.js:645](../../../js/pages.js#L645) | Implemented |
| Change PM; record the signed copy | `charterPmDialog`, `charterCopyDialog` [charterform.js:344](../../../js/charterform.js#L344), [charterform.js:358](../../../js/charterform.js#L358) | Implemented |
| Delete frees the initializations and removes the still-Waiting teams it added; the confirmation lists what happens | `charterDeleteEffects`, `freeCharterInits`, `deleteMessage` [charterform.js:374](../../../js/charterform.js#L374), [pages.js:932](../../../js/pages.js#L932) | Implemented |
| Create from the reviewed template, or save a draft | `charterDialog`, `confirmCharter`, `saveCharterDraft` [tickets.js:1270](../../../js/tickets.js#L1270), [tickets.js:1315](../../../js/tickets.js#L1315) | Implemented |
| Charter Detail: nine sections, approval, delivery plan | `pages.charterdetail`, `charterForm` [sdlc.js:269](../../../js/sdlc.js#L269), [charterform.js:139](../../../js/charterform.js#L139) | Implemented |
| PM's signature only when the plan has no gaps | `SIGN_KINDS.charters.gate`, `planGaps` [signoff.js:21-29](../../../js/signoff.js#L21-L29), [sdlc.js:97](../../../js/sdlc.js#L97) | Implemented |
| Signatures in order; a date cannot be before the previous signer's; return needs a reason | `signDialog`, `saveSign` [signoff.js:72-111](../../../js/signoff.js#L72-L111) | Implemented |
| Plan and charter locked while waiting for signatures (the administrator can override, logged) | `planEditor`, `canEditCharter` [sdlc.js:176](../../../js/sdlc.js#L176), [charterform.js:125](../../../js/charterform.js#L125) | Implemented |
| Director's signature captures the baseline: due dates, target and charter text | `captureBaseline` [sdlc.js:104](../../../js/sdlc.js#L104) | Implemented |
| A change after approval must be signed again; the earlier approval is kept as a revision | `charterChanges`, `needsResign`, `startResign` [sdlc.js:114-135](../../../js/sdlc.js#L114-L135) | Implemented |
| Print: paper charter and timeline annex | `printCharter`, `charterAnnex` [charterform.js:257](../../../js/charterform.js#L257) | Implemented |
| Signed copy | A share-drive path or file name; no upload | UI Only |

Charter statuses: `Draft`, `Waiting for Deputy Director`, `Waiting for Director`, `Approved by Management`, `Returned for Revision`.

### Projects and project detail

| Capability | Actor | Detail | Status |
|---|---|---|---|
| Project register | PM, Coordinator | Name (KH and EN), shortcut, platform, type (Internal / External), project owner, target users, project managers and coordinators (from officer accounts), a leader per SDLC team, health and its reason, pause ([pages.js:411-418](../../../js/pages.js#L411-L418)) | Implemented |
| Project code | System | `DICT-<platform>-<shortcut>`, e.g. DICT-WEB-TOI (`projectCode`, [pages.js:456](../../../js/pages.js#L456)) | Implemented |
| Unique name; no rename or delete while versions exist | System | `problem`, `removeRecord` [pages.js:865-884](../../../js/pages.js#L865-L884), [pages.js:1026-1034](../../../js/pages.js#L1026-L1034) | Implemented |
| Lifecycle | System | Worked out from the versions: In Progress if any version is, else Planning, else On Hold, else Closed. Only a pause is set by hand (`projectLifecycle`, [pages.js:1185-1189](../../../js/pages.js#L1185-L1189)). | Implemented |
| Health | PM | On Track, At Risk, Critical, Not Assessed, with a reason. A *check* mark appears when the data shows warning signs the PM's health does not reflect: a version past its target, overdue tasks, open High risks (`healthSigns`, `healthCell`, [pages.js:1204-1218](../../../js/pages.js#L1204-L1218)) | Implemented |
| Pause | PM | *On Hold* with a reason and expected resume date, or *Suspended* by management with who decided, the decision date and a DT / MoM reference. Restarting a suspended project records who decided and when (`pauseBanner`, [pages.js:1192-1193](../../../js/pages.js#L1192-L1193)). | Implemented |
| Project Detail | All (edit: PM, Coordinator) | Code, owner, lifecycle, health; who runs the project; the teams on the project; versions with progress and builds; tickets; risks; documents (`workspacePage`, [pages.js:1250-1262](../../../js/pages.js#L1250-L1262)) | Implemented |
| Projects list | All | One row per project, its versions as chips with progress and the latest build (`projectsPage`, [pages.js:1247](../../../js/pages.js#L1247)) | Implemented |

### Teams on a project

Project Detail has a *Teams on this project* panel with one row per team (`teamPanel`, [roster.js:54](../../../js/roster.js#L54)). The chief of each team's bureau chooses, once per project, the **project lead**, an optional **co-lead** and the **members** (`rosterDialog`, [roster.js:66](../../../js/roster.js#L66)). Other roles see *Waiting for the {bureau} chief* on a row not yet set.

- **Business Analyst is set per BA code.** The panel has one BA row for each BA code of the project and an *Add BA code* row. A code that belongs to another project is refused.
- **It feeds pick-up.** A saved team fills the crew when a chief picks up a ticket for that project; the chief can still change it for that ticket ([backlog-action-plan.md](backlog-action-plan.md#4-chief-picks-up-the-team-and-chooses-the-crew-per-project)).
- **Clear team** removes a saved team. Saved teams are kept in the browser with the rest of the sample data (`rosters`).
- **Sample teams.** Five projects start with a saved team for the teams that had a leader set before (Tax on Income, HomeTax Web, Tax Certificate Management System, Human Resource System, HomeTax App). The *Project team* panel's *Project leads* row is read from these saved teams, with Business Analyst taken from the leads of the project's BA codes.
- **One place for a project's lead.** The *Project leads* field was removed from the project form. A browser that still holds it is upgraded once: each lead becomes that project's saved team for the team, unless one is already saved (`upgradeProjectLeads`, [roster.js](../../../js/roster.js)).

### Documents and risks

| Register | Fields | Workflow | Status |
|---|---|---|---|
| Documents ([pages.js:424](../../../js/pages.js#L424)) | Type (15 DICT types, from Project Charter to Project Sign-off Form), title, work unit, ticket, BA code, project & version, status, collected on, last updated, uploaded file | The PM collects each document and sets *Collected*, *Collected (soft copy only)*, *Missing* or *Not required*. Missing documents show on the version's Overview and the sign-off review. See [Document Tracking](#document-tracking). | Implemented |
| Risks ([pages.js:425](../../../js/pages.js#L425)) | Version, title, severity, owner, status, risk reduction action | Open → Monitoring → Closed. Open High risks show in Work Package (Follow-up) and the *Risks & Exceptions* report. | Implemented |

### Document Tracking

*Project Control → Document Tracking* has two tabs: **Documents**, the register above, and **Required for FQA** (changed 19 Dec 2026; `pages.documents`, [requestforms.js:511](../../../js/requestforms.js#L511)).

**Upload.** The *File* field is an upload. The system stores the file in a share-drive folder it chooses and keeps the path, the date and who uploaded it (`docFolder`, `uploadField`, `saveForm`, [pages.js:869-880](../../../js/pages.js#L869-L880)):

| The document has | Folder under `P:\DICT-DEV-PROJECT-MANAGEMENT` |
|---|---|
| A project version | `Project Documents\〈project〉\〈version〉` |
| A ticket only | The ticket's folder under `Action Plans` or `Unplanned Requests` |
| Neither | `Project Documents\Other` |

A *Collected* document needs its file: saving one without an upload is refused with *Upload it, or set the status to Missing*. The status *Not required* says the document does not apply to that release.

**Required for FQA.** When the R&D deputy chief signs an FQA03 (the R&D Chief when the project has no deputy chief) they tick the documents the release must provide. The ticks start from the documents Development listed in the form's section V; with none listed, a *Fixed Bugs* release starts from the SRD and the System Flow Chart, and anything else from every type except the Legal Document, with the Project Charter only when the version has one. At least one must be ticked (`reqDocStep`, `defaultRequiredDocs`, [requests.js](../../../js/requests.js), [requestforms.js:451](../../../js/requestforms.js#L451)).

The request appears on the tab once the QA Leader approves it (`qaDocsDue`). Each required document is checked against the register (`fqaDocState`, [requestforms.js:35](../../../js/requestforms.js#L35)):

| Rule | Detail |
|---|---|
| Which record counts | A document filed on the version first; a document with no version counts only through the version's own tickets (its initialization or its requests). A record that is not *Missing* wins. |
| States | *Missing* (red), *Soft copy only* (amber: a file, or *Collected (soft copy only)*), *Collected* (green), *Not required* (gray) |
| Project Charter | Also comes from the Project Charter register: approved by management with its signed copy stored counts as Collected; approved without it as Soft copy only |
| Actions | *Open* the record, open the *Charter*, *Add* a record already filled with the type, version and ticket, or mark it *Not required* with an optional reason (`fqaNotRequired`, [requestforms.js:501](../../../js/requestforms.js#L501)) |
| Search and filters | Search on request, version or document; project; status (*Not ready* = Missing or Soft copy only by default, every status, or one state); *Only requests not yet released* |
| Grouping | Each request is shown once with its version and *x/y ready · required by … · QA Leader approved 〈date〉* |
| Work Package | The PM gets a Follow-up item per approved, unreleased FQA03 with missing documents: *Collect N missing documents for 〈version〉*, which opens this tab filtered to the project ([myturn.js](../../../js/myturn.js)) |
| FQA03 print | Section V (soft and hard copy, comment) is filled from the same states (`paperDefaults`) |

The FQA03 page shows the ticked list as *Required documents*, each with its state.

**Status: Implemented** (the files are not stored on a real drive).

## Observations

- **Uploads are simulated.** The system builds the share-drive path from the file name; no file is stored.
- **The signed copy of a charter is a typed path.**
- **The timeline is a plan, not the tasks.** Editing the charter's timeline does not change the teams' tasks; *Fill again from the ticket* brings their current dates back in.
- **Officer positions and signer names are typed.** The officer accounts do not hold ranks yet.
- **A changed charter keeps working on the old baseline until the Director signs again.** Teams can follow the new dates in the meantime; nothing blocks them.
- **Project Control → Project Management is not this module** (N1).

## Proposed improvements

1. Store uploaded documents on the share drive for real, and upload signed copies of charters and sign-offs too (they are still typed paths).
2. Keep officer ranks on the account so the charter's project resource fills in positions.
3. Show a project's source tickets with their BA codes on the Projects list as well as on Project Detail.

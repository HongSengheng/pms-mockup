# Project management

**Menus:**
- Initiation & Planning → Project Initialization (`projectinit`), Project Charter (`charter` → `charterdetail`)
- Project Control → Projects & Versions (`projectversion` → `workspace`), Document Tracking (`documents`)

**Files:** [js/tickets.js](../../../js/tickets.js) (project initialization, charter creation), [js/signoff.js](../../../js/signoff.js) (signatures), [js/sdlc.js](../../../js/sdlc.js) (delivery plan in the charter), [js/pages.js](../../../js/pages.js) (registers, project detail, health)
**API:** none (client-side only)

## Current implementation

### Project initialization

Project initialization turns a ticket into projects. The Development leader drafts it once the R&D Chief has picked up the Development team. The PM finalizes it before development work can start ([tickets.js:1-3](../../../js/tickets.js#L1-L3)). The draft does not start empty: it opens with one block for each project already recorded on the ticket, so the leader confirms and adds, not retypes.

```mermaid
flowchart TD
  S(["Development team picked up<br/>on a ticket"]) --> L1
  subgraph TL["Dev Leader"]
    L1["Draft project initialization<br/>one block per project"]
    L2["Fields: project (search, existing or new),<br/>version (optional, typed, always new),<br/>scope, size + effort, charter Required / Not required,<br/>deliverable, related projects (each with an optional version),<br/>related teams, tasks with team, member and dates"]
    L3["Submit to PM"]
    L4["Revise returned draft"]
  end
  subgraph SYS["System"]
    S1["Validate: at least one project;<br/>a task line with member or date needs a title;<br/>finish not before start"]
    S2["Init status: Submitted<br/>Work Package: PM to finalize"]
    S3["Create project if new:<br/>code DICT-platform-shortcut, managers"]
    S4["Create version if given and new<br/>(Planning)"]
    S5["Related teams: new ones join as Waiting<br/>or start now; teams already on the ticket<br/>get the project recorded"]
    S6["Create tasks (Not Started)"]
    S7["Init status: Approved<br/>Development can start"]
    S8["Init status: Returned, with reason"]
  end
  subgraph PM["Project Manager"]
    P1{"Review on<br/>Project Initialization"}
    P2["Correct fields and verify the related teams<br/>(Start now for those waiting);<br/>for a new project add KH name, shortcut,<br/>platform, type, managers; Finalize"]
    P3["Return with reason"]
    P4{"Version set?"}
    P5["Set version"]
    P6{"Charter required?"}
    P7["Create charter"]
  end
  L1 --> L2 --> L3 --> S1 --> S2 --> P1
  P1 -->|"Finalize"| P2 --> S3 --> S4 --> S5 --> S6 --> S7 --> P4
  P1 -->|"Return"| P3 --> S8 --> L4 --> L3
  P4 -->|"No"| P5 --> P6
  P4 -->|"Yes"| P6
  P6 -->|"Yes"| P7 --> CH(["Charter process"])
  P6 -->|"No"| E(["PM plans the SDLC on<br/>Version Detail → Delivery"])
```

| Step | Evidence | Status |
|---|---|---|
| Draft (several projects per ticket) | `draftDialog`, `confirmDraft`, `initFields` [tickets.js:609](../../../js/tickets.js#L609), [tickets.js:671](../../../js/tickets.js#L671) | Implemented |
| Development blocked until finalized | `initReady`, `nextStep` [tickets.js:433](../../../js/tickets.js#L433), [tickets.js:610-612](../../../js/tickets.js#L610-L612) | Implemented |
| A new project needs KH name, a 2–12 character shortcut (unique project code), platform, type and at least one manager | `initProblem` [tickets.js:651](../../../js/tickets.js#L651) | Implemented |
| Finalize (with edits) | `finalizeDialog`, `confirmFinalize`, `approveInit`, `ensureProject` [tickets.js:1024](../../../js/tickets.js#L1024) | Implemented |
| Return with reason | `returnDialog`, `confirmReturn` [tickets.js:933-946](../../../js/tickets.js#L933-L946) | Implemented |
| Set the version later; it moves the tasks to the version | `versionDialog`, `confirmVersion` [tickets.js:1085](../../../js/tickets.js#L1085) | Implemented |
| List by step: Waiting for draft, Waiting for PM, Returned, Finalized, All; each role opens on its own step | `initPage` [tickets.js:995-1026](../../../js/tickets.js#L995-L1026) | Implemented |

**What the draft does**

| Part | Rule | Evidence |
|---|---|---|
| Starts from | One block per project in Development's pick-up, the ticket's BA codes and the projects the PM already put on the ticket. A ticket with none opens with one empty block. | `draftStartProjects` [tickets.js:670](../../../js/tickets.js#L670) |
| Project | A type-to-search box; *New project…* is in the list. A name that is not in the list is refused. | `initFields`, `initProjectChanged` |
| Version | Optional, typed, never chosen from a list. The box suggests the versions that could come next (for v1.3.4: v1.3.5, v1.4.0, v2.0.0; for v1.0: v1.1, v2.0) and shows the project's latest. An initialization always starts a new version, so a version the project already has is refused; so is it in *Set version*. Changing the project clears the box. | `nextVersions`, `existingVersion` [tickets.js:543](../../../js/tickets.js#L543), [tickets.js:606](../../../js/tickets.js#L606) |
| Related projects | Optional. Each ticked project can name an existing version (*Any version* by default). The project being initialized is not offered. They show as "Project v1.0" on the sheet and the ticket. | `relatedText` [tickets.js:599](../../../js/tickets.js#L599) |
| Related teams | Every team shows whether it is already on the ticket. A team already on the ticket starts ticked, since it is involved. | `involveRows` [tickets.js:586](../../../js/tickets.js#L586) |
| Task owners | Under a project, its own crew is listed first as *On this project*. Directors are not listed. | `memberOptions` [tickets.js:513](../../../js/tickets.js#L513) |
| Submit | If the draft leaves out a project the teams recorded, or adds one they did not, the leader is asked to confirm. Removing a block that has text in it also asks. | `confirmDraft`, `removeInitBlock` [tickets.js:681](../../../js/tickets.js#L681), [tickets.js:628](../../../js/tickets.js#L628) |

**What the PM does when finalizing.** The PM verifies the related teams, then finalizes. A team not yet on the ticket joins as *Waiting*, or as *Open* (waiting for its chief) when *Start now* is ticked. A team that is already *Waiting* can be started the same way. A team already on the ticket keeps its status; the project initialization is recorded on its assignment (`forInits`) and the history says "also involved in …". If the ticket was only Approved and a team now starts, it becomes In Progress.

The charter defaults to *Required* for Action Plan tickets and *Not required* for Unplanned Requests; the leader or PM can change it ([tickets.js:494](../../../js/tickets.js#L494)).

### Project charter

A charter carries the version's scope **and** its SDLC delivery plan. The PM signs first, then the Deputy Director, then the Director. Management does not log in, so the PM records the Deputy Director's and Director's signatures with the date each one signed ([signoff.js:1-5](../../../js/signoff.js#L1-L5)).

```mermaid
flowchart TD
  S(["Approved initialization<br/>with charter Required"]) --> P1
  subgraph PM["Project Manager"]
    P1["Create charter (Draft)"]
    P2["Edit objective and scope;<br/>plan the SDLC: activities, due dates, order"]
    P3["Sign as PM"]
    P4["Print for signature"]
    P5["Record Deputy Director's signature<br/>(date not before the PM's)"]
    P6["Record Director's signature"]
    P7["Revise and sign again"]
  end
  subgraph SYS["System"]
    G{"Plan has gaps?<br/>(no activity, or one without a due date)"}
    S1["Waiting for Deputy Director<br/>Plan locked"]
    S2["Waiting for Director"]
    S3["Approved by Management<br/>Plan frozen as baseline<br/>Plan unlocked; changes shown against it"]
    S4["Returned for Revision<br/>Plan unlocked"]
    S5["Changed · sign again<br/>(plan dates, activities or scope<br/>differ from the baseline)"]
    S6["Revision n: Draft<br/>last approval kept; baseline kept<br/>until the Director signs"]
  end
  P8["Sign the changes as PM"]
  P1 --> P2 --> P3 --> G
  G -->|"Yes"| P2
  G -->|"No"| S1 --> P4 --> P5 --> S2 --> P6 --> S3
  S1 -->|"Deputy returns (reason)"| S4
  S2 -->|"Director returns (reason)"| S4
  S4 --> P7 --> G
  S3 -->|"PM changes plan or scope"| S5 --> P8 --> S6 --> G
```

**Combined charter.** One charter can cover several finalized initializations of the **same ticket**. The PM picks a *base project* when creating it and ticks the others to cover. The base version gives the charter its version, PM and SDLC plan; the objective lists each project's scope, size and deliverable. There is one set of three signatures. Each covered initialization points at the charter, and its Version Detail reads *Planned in charter CH-xxx (base: …)*. The PM can add or remove covered projects while the charter is Draft or Returned (*Change combined projects*). *Create charter* and *Change combined projects* also show **Teams and tasks in this charter**: one block per project (the base, plus each ticked project). The PM ticks or unticks related teams (a team can be removed only while Waiting; a team already working stays) and adds, edits or removes tasks (only Not Started ones). A new team joins as Waiting; one already on the ticket gets the project recorded on it. Each change is added to the ticket history. Signing off the base version closes every covered version ([tickets.js](../../../js/tickets.js) `charterDialog`, `confirmCharter`; [signoff.js](../../../js/signoff.js)).

A change to an approved charter must be signed again (decided 16 Dec 2026). The system compares the plan and the objective with the approved baseline. When they differ, the charter shows *Changed · sign again* with the list of changes, and the PM gets the step in Work Package. *Sign the changes as PM* keeps the earlier approval in the charter's revisions and starts the three signatures again. The old baseline stays until the Director signs, and that signature makes the new plan the baseline ([sdlc.js:110-135](../../../js/sdlc.js#L110-L135)).

| Step | Evidence | Status |
|---|---|---|
| Create from initialization (objective built from scope, size and deliverable) | `createCharter` [tickets.js:969-978](../../../js/tickets.js#L969-L978) | Implemented |
| Charter Detail: approval status, signatures, objective and scope, delivery plan | `pages.charterdetail` [sdlc.js:265-283](../../../js/sdlc.js#L265-L283) | Implemented |
| PM's signature only when the plan has no gaps | `SIGN_KINDS.charters.gate`, `planGaps` [signoff.js:21-29](../../../js/signoff.js#L21-L29), [sdlc.js:93-99](../../../js/sdlc.js#L93-L99) | Implemented |
| Signatures in order; a date cannot be before the previous signer's; return needs a reason | `signDialog`, `saveSign` [signoff.js:72-111](../../../js/signoff.js#L72-L111) | Implemented |
| Plan locked while waiting for signatures (the administrator can override, logged) | `planEditor` [sdlc.js:173-182](../../../js/sdlc.js#L173-L182) | Implemented |
| Director's signature captures the baseline: each activity's due date and the target | `captureBaseline` [sdlc.js:101-107](../../../js/sdlc.js#L101-L107) | Implemented |
| A change to the plan or scope after approval must be signed again (PM → Deputy Director → Director); the earlier approval is kept as a revision | `charterChanges`, `needsResign`, `startResign` [sdlc.js:110-135](../../../js/sdlc.js#L110-L135) | Implemented |
| Print for signature: the form with three signature boxes | `printCharter` [signoff.js:215-223](../../../js/signoff.js#L215-L223) | Implemented |
| Signed copy | A share-drive path or file name; no upload | UI Only |

Charter statuses: `Draft`, `Waiting for Deputy Director`, `Waiting for Director`, `Approved by Management`, `Returned for Revision`.

### Projects and project detail

| Capability | Actor | Detail | Status |
|---|---|---|---|
| Project register | PM, Coordinator | Name (KH and EN), shortcut, platform, type (Internal / External), project owner, target users, project managers and coordinators (from officer accounts), a leader per SDLC team, health and its reason, pause ([pages.js:411-418](../../../js/pages.js#L411-L418)) | Implemented |
| Project code | System | `DICT-<platform>-<shortcut>`, e.g. DICT-WEB-TOI (`projectCode`, [pages.js:320](../../../js/pages.js#L320)) | Implemented |
| Unique name; no rename or delete while versions exist | System | `problem`, `removeRecord` [pages.js:719-738](../../../js/pages.js#L719-L738), [pages.js:858-866](../../../js/pages.js#L858-L866) | Implemented |
| Lifecycle | System | Worked out from the versions: In Progress if any version is, else Planning, else On Hold, else Closed. Only a pause is set by hand (`projectLifecycle`, [pages.js:1013-1017](../../../js/pages.js#L1013-L1017)). | Implemented |
| Health | PM | On Track, At Risk, Critical, Not Assessed, with a reason. A *check* mark appears when the data shows warning signs the PM's health does not reflect: a version past its target, overdue tasks, open High risks (`healthSigns`, `healthCell`, [pages.js:1031-1045](../../../js/pages.js#L1031-L1045)) | Implemented |
| Pause | PM | *On Hold* with a reason and expected resume date, or *Suspended* by management with who decided, the decision date and a DT / MoM reference. Restarting a suspended project records who decided and when (`pauseBanner`, [pages.js:1020-1021](../../../js/pages.js#L1020-L1021)). | Implemented |
| Project Detail | All (edit: PM, Coordinator) | Code, owner, lifecycle, health; who runs the project; the teams on the project; versions with progress and builds; tickets; risks; documents (`workspacePage`, [pages.js:1078-1090](../../../js/pages.js#L1078-L1090)) | Implemented |
| Projects list | All | One row per project, its versions as chips with progress and the latest build (`projectsPage`, [pages.js:1075](../../../js/pages.js#L1075)) | Implemented |

### Teams on a project

Project Detail has a *Teams on this project* panel with one row per team (`teamPanel`, [roster.js:47](../../../js/roster.js#L47)). The chief of each team's bureau chooses, once per project, the **project lead**, an optional **co-lead** and the **members** (`rosterDialog`, [roster.js:59](../../../js/roster.js#L59)). Other roles see *Waiting for the {bureau} chief* on a row not yet set.

- **Business Analyst is set per BA code.** The panel has one BA row for each BA code of the project and an *Add BA code* row. A code that belongs to another project is refused.
- **It feeds pick-up.** A saved team fills the crew when a chief picks up a ticket for that project; the chief can still change it for that ticket ([backlog-action-plan.md](backlog-action-plan.md#4-chief-picks-up-the-team-and-chooses-the-crew-per-project)).
- **Clear team** removes a saved team. Saved teams are kept in the browser with the rest of the sample data (`rosters`).
- **Sample teams.** Five projects start with a saved team for the teams that had a leader set before (Tax on Income, HomeTax Web, Tax Certificate Management System, Human Resource System, HomeTax App). The *Project team* panel's *Project leads* row is read from these saved teams, with Business Analyst taken from the leads of the project's BA codes.
- **One place for a project's lead.** The *Project leads* field was removed from the project form. A browser that still holds it is upgraded once: each lead becomes that project's saved team for the team, unless one is already saved (`upgradeProjectLeads`, [roster.js](../../../js/roster.js)).

### Documents and risks

| Register | Fields | Workflow | Status |
|---|---|---|---|
| Documents ([pages.js:424](../../../js/pages.js#L424)) | Type (15 DICT types, from Project Charter to Project Sign-off Form), title, work unit, ticket, BA code, project & version, status, collected on, last updated, share-drive location | The PM collects each document and sets *Collected*, *Collected (soft copy only)* or *Missing*. Missing documents show on the version's Overview and the sign-off review. | Implemented (no upload) |
| Risks ([pages.js:425](../../../js/pages.js#L425)) | Version, title, severity, owner, status | Open → Monitoring → Closed. Open High risks show in Work Package (Follow-up) and the *Risks & Exceptions* report. | Implemented |

## Observations

- **Documents are not uploaded.** The PM records where each file is on the share drive.
- **The signed copy of a charter is a typed path.**
- **A changed charter keeps working on the old baseline until the Director signs again.** Teams can follow the new dates in the meantime; nothing blocks them.
- **Project Control → Project Management is not this module** (N1).

## Proposed improvements

1. Upload documents and signed copies, or link to them on the share drive with a check that the path exists.
2. Decide whether changes to an approved plan need new signatures (Q2).
3. Show a project's source tickets with their BA codes on the Projects list as well as on Project Detail.

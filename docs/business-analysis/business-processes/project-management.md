# Project management

**Menus:**
- Initiation & Planning → Project Initialization (`projectinit`), Project Charter (`charter` → `charterdetail`)
- Project Control → Projects & Versions (`projectversion` → `workspace`), Document Tracking (`documents`)

**Files:** [js/tickets.js](../../../js/tickets.js) (project initialization, charter creation), [js/signoff.js](../../../js/signoff.js) (signatures), [js/sdlc.js](../../../js/sdlc.js) (delivery plan in the charter), [js/pages.js](../../../js/pages.js) (registers, project detail, health)
**API:** none (client-side only)

## Current implementation

### Project initialization

Project initialization turns a ticket into projects. The Development leader drafts it once the R&D Chief has picked up the Development team. The PM finalizes it before development work can start ([tickets.js:1-3](../../../js/tickets.js#L1-L3)).

```mermaid
flowchart TD
  S(["Development team picked up<br/>on a ticket"]) --> L1
  subgraph TL["Dev Leader"]
    L1["Draft project initialization<br/>one block per project"]
    L2["Fields: project (existing or new), version (optional or new),<br/>scope, size + effort, charter Required / Not required,<br/>deliverable, related projects, related teams,<br/>tasks with team, member and dates"]
    L3["Submit to PM"]
    L4["Revise returned draft"]
  end
  subgraph SYS["System"]
    S1["Validate: at least one project;<br/>a task line with member or date needs a title;<br/>finish not before start"]
    S2["Init status: Submitted<br/>Work Package: PM to finalize"]
    S3["Create project if new:<br/>code DICT-platform-shortcut, managers"]
    S4["Create version if given and new<br/>(Planning)"]
    S5["Add related teams to ticket as Waiting"]
    S6["Create tasks (Not Started)"]
    S7["Init status: Approved<br/>Development can start"]
    S8["Init status: Returned, with reason"]
  end
  subgraph PM["Project Manager"]
    P1{"Review on<br/>Project Initialization"}
    P2["Correct fields; for a new project add<br/>KH name, shortcut, platform, type, managers;<br/>Finalize"]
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
| Draft (several projects per ticket) | `draftDialog`, `confirmDraft`, `initFields` [tickets.js:493-564](../../../js/tickets.js#L493-L564) | Implemented |
| Development blocked until finalized | `initReady`, `nextStep` [tickets.js:433](../../../js/tickets.js#L433), [tickets.js:610-612](../../../js/tickets.js#L610-L612) | Implemented |
| A new project needs KH name, a 2–12 character shortcut (unique project code), platform, type and at least one manager | `initProblem` [tickets.js:529-544](../../../js/tickets.js#L529-L544) | Implemented |
| Finalize (with edits) | `finalizeDialog`, `confirmFinalize`, `approveInit`, `ensureProject` [tickets.js:881-932](../../../js/tickets.js#L881-L932) | Implemented |
| Return with reason | `returnDialog`, `confirmReturn` [tickets.js:933-946](../../../js/tickets.js#L933-L946) | Implemented |
| Set the version later; it moves the tasks to the version | `versionDialog`, `confirmVersion` [tickets.js:948-968](../../../js/tickets.js#L948-L968) | Implemented |
| List by step: Waiting for draft, Waiting for PM, Returned, Finalized, All; each role opens on its own step | `initPage` [tickets.js:995-1026](../../../js/tickets.js#L995-L1026) | Implemented |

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
| Project Detail | All (edit: PM, Coordinator) | Code, owner, lifecycle, health; who runs the project; versions with progress and builds; tickets; risks; documents (`workspacePage`, [pages.js:1078-1090](../../../js/pages.js#L1078-L1090)) | Implemented |
| Projects list | All | One row per project, its versions as chips with progress and the latest build (`projectsPage`, [pages.js:1075](../../../js/pages.js#L1075)) | Implemented |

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

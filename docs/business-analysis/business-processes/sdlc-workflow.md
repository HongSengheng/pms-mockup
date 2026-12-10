# SDLC workflow

**Menus:**
- Initiation & Planning → SDLC Workflow (`sdlc`)
- Execution → Database (`db`), Development (`dev`), Quality Assurance (`qa`), Security Assurance (`security`)
- Release & Handover → Instruction (`instruction`), Media (`media`), Training (`training`), Deployment (`deployment`), Project Sign-off (`signoff`)

**Files:** [js/sdlc.js](../../../js/sdlc.js), [js/pages.js](../../../js/pages.js) (`workPage`, sign-off register)
**API:** none (client-side only)

## Current implementation

Each version has its own workflow of up to ten activities. The PM decides which ones the version needs and in what order; the teams then track and staff them ([sdlc.js:1](../../../js/sdlc.js#L1)).

### Activities

From `ACTIVITIES` ([sdlc.js:6-17](../../../js/sdlc.js#L6-L17)). The default "starts after" order can be changed per version.

| # | Activity | Bureau | Starts after (default) | Phase on dashboard |
|---|---|---|---|---|
| 1 | Requirements & Analysis | R&DB | — | Planning |
| 2 | Database Design | DMB | Requirements & Analysis | Execution |
| 3 | Development | R&DB | Database Design | Execution |
| 4 | DEV Rollout | R&DB | Development | Execution |
| 5 | QA / UAT | QAB | DEV Rollout | Execution |
| 6 | Security Review | ITIB | Development | Execution |
| 7 | User Instructions | ITSB | Development | Release |
| 8 | Training Video | MMB | User Instructions | Release |
| 9 | Training | TRNB | Training Video | Release |
| 10 | Production Deployment | ITIB | QA / UAT and Security Review | Release |

The dependency graph drawn from those defaults:

```mermaid
flowchart LR
  ba["Requirements & Analysis<br/>R&DB"] --> dbd["Database Design<br/>DMB"] --> dev["Development<br/>R&DB"] --> roll["DEV Rollout<br/>R&DB"] --> qa["QA / UAT<br/>QAB"] --> prod["Production Deployment<br/>ITIB"]
  dev --> sec["Security Review<br/>ITIB"] --> prod
  dev --> ins["User Instructions<br/>ITSB"] --> media["Training Video<br/>MMB"] --> train["Training<br/>TRNB"]
```

### Set up a version's workflow

Templates from [sdlc.js:18-22](../../../js/sdlc.js#L18-L22):

| Template | Required activities |
|---|---|
| New system | All ten |
| Bug fix | Development, DEV Rollout, QA / UAT, Security Review, Production Deployment |
| DB change | Database Design, Development, DEV Rollout, QA / UAT, Security Review, Production Deployment |

```mermaid
flowchart TD
  S(["Version exists"]) --> P1
  subgraph PM["Project Manager"]
    P1["Open SDLC Workflow → Setup<br/>pick the version"]
    P2{"Start from template?"}
    P3["Apply New system / Bug fix / DB change<br/>(confirm: resets dependencies)"]
    P4["Tick required activities"]
    P5["Set due date per activity"]
    P6["Change starts after<br/>(only activities listed above it)"]
  end
  subgraph SYS["System"]
    S1["Save, audit log entry"]
    S2["Not required activities pass<br/>their own dependencies on"]
  end
  P1 --> P2
  P2 -->|"Yes"| P3 --> P4
  P2 -->|"No"| P4
  P4 --> P5 --> P6 --> S1 --> S2 --> E(["Progress tracking"])
```

Everyone except the PM and administrator sees Setup read-only, with the note "The Project Manager sets up the workflow" ([sdlc.js:116](../../../js/sdlc.js#L116)). **Status: Implemented.**

### Track and staff activities

```mermaid
flowchart TD
  S(["Progress tab"]) --> C{"Activity linked to<br/>QA Request (ABC v1.0.0)?"}
  C -->|"Yes: QA / UAT, Production"| Q["Status follows the QA request<br/>(read only, link to it)"]
  C -->|"No"| W{"Waiting for an unfinished<br/>required activity?"}
  W -->|"Yes, and Not Started"| L["Locked: Waiting for …"]
  W -->|"No"| U
  W -->|"No"| M
  subgraph Team["Chief, Team Member, PM"]
    U["Set status:<br/>Not Started / In Progress / Completed / Delayed / Blocked"]
    D["Enter deliverable and evidence"]
  end
  subgraph Assign["PM, or Chief for R&DB activities"]
    M["Assign or remove members<br/>(active officers of the activity's bureau)"]
  end
  subgraph SYS["System"]
    K["Recalculate: % completed, in progress,<br/>blocked or delayed, not required<br/>Overdue tag if past due and not Completed<br/>Warning if an earlier activity was reopened"]
  end
  U --> D
  U --> K
  L -.->|"when dependencies complete"| U
```

| Rule | Evidence | Status |
|---|---|---|
| Locked while a required dependency is not Completed | `waitingFor`, `activityCard` [sdlc.js:57-63](../../../js/sdlc.js#L57-L63), [sdlc.js:120-141](../../../js/sdlc.js#L120-L141) | Implemented |
| Warning when an earlier activity is reopened | [sdlc.js:132](../../../js/sdlc.js#L132) | Implemented |
| Status update: PM, Chief, Team Member, administrator | `canUpdate` [sdlc.js:44](../../../js/sdlc.js#L44) | Implemented |
| Members: PM or administrator for any activity; Chief for R&DB activities only | `canAssign` [sdlc.js:46](../../../js/sdlc.js#L46) | Implemented |
| QA / UAT and Production follow the QA request for ABC v1.0.0 | `fromQaRequest` [sdlc.js:49-54](../../../js/sdlc.js#L49-L54) | Partial |
| Overdue tag | [sdlc.js:139](../../../js/sdlc.js#L139) | Implemented |

Activity statuses: `Not Started`, `In Progress`, `Completed`, `Delayed`, `Blocked`.

```mermaid
stateDiagram-v2
  [*] --> Locked: dependencies not completed
  Locked --> NotStarted: dependencies completed
  [*] --> NotStarted
  NotStarted --> InProgress
  InProgress --> Completed
  InProgress --> Delayed
  InProgress --> Blocked
  Delayed --> InProgress
  Blocked --> InProgress
  Completed --> InProgress: reopened (warns later activities)
  note right of Locked
    Not a stored status: shown when the
    activity is Not Started and waits
  end note
```

Any status can be chosen from any other in the dropdown. The diagram shows the usual path, not an enforced one.

### Execution and release team pages

Database, Development, Quality Assurance, Security Assurance, Instruction, Media, Training and Deployment all use the same team page (`workPage`, [pages.js:325-345](../../../js/pages.js#L325-L345)):

- **Task List.** Teams that are also ticket teams (Development, Database, QA, Security) get their ticket queue on top.
- **Project List.**
- **Label List.**
- **Timesheet.**
- **Extra tab for two teams:** Development has *Build & Deploy*, and Quality Assurance has *QA Request & UAT*.

These pages are not tied to the SDLC activities. A task on the Database page does not change the Database Design activity. **Status: Partial.**

### Release, handover and sign-off

| Step | Actor | Detail | Status |
|---|---|---|---|
| User instructions, training video, training | Chief, Team Member | Tracked as SDLC activities 7–9, plus generic team pages | Partial |
| Production deployment | ITIB (Team Member `deploy`) | Runs inside the QA request; see [qa-uat.md](qa-uat.md#production-approval-and-deployment) | Partial |
| Project sign-off | Project Manager | Register fields: version, prepared by, final approver, sign-off date, open items, status (Draft, Pending Sign-off, Signed Off) ([pages.js:107](../../../js/pages.js#L107)) | UI Only (a field) |
| Director prompt | IT Director | *Pending Sign-off* appears in *Waiting on you* ([pages.js:420](../../../js/pages.js#L420)) with no action | UI Only |
| Version leaves the dashboard | System | When Closed and Signed Off (`whereIs`, [pages.js:390](../../../js/pages.js#L390)) | Implemented |

```mermaid
flowchart TD
  S(["All required activities Completed"]) --> P1
  subgraph PM["Project Manager"]
    P1["Add sign-off record:<br/>prepared by, final approver, open items"]
    P2["Set status Pending Sign-off"]
    P4["Set status Signed Off<br/>and sign-off date"]
    P5["Set version status Closed"]
  end
  subgraph DIR["IT Director"]
    D1["Sees sign-off waiting<br/>(no control)"]
  end
  subgraph SYS["System"]
    S1["Dashboard: Sign-off stage"]
    S2["Version hidden from<br/>in-progress list"]
  end
  P1 --> P2 --> D1
  D1 -.->|"approves outside the system"| P4
  P2 --> S1
  P4 --> P5 --> S2 --> E(["Version complete"])
```

## Observations

- **The workflow is configurable per version, but the templates are fixed in code.**
- **SDLC activities and ticket teams are separate** (W1). A ticket's Development team being Done does not complete the version's Development activity.
- **Developer Leader, QA Chief and QA Tester cannot update activity status** (R6).
- **The Chief can staff R&DB activities only.** Other bureaus have no chief in the demo.
- **The order of activities is guidance, not enforcement.** Any status can be chosen once an activity is unlocked.
- **The sign-off record does not check** that open items are zero or that all activities are Completed.

## Proposed improvements

1. Make the workflow templates editable in Administration.
2. Drive activity status from ticket team states and team tasks.
3. Let each bureau's Chief staff their own activities, based on the Chief's account.
4. Give the IT Director a sign-off action, and block sign-off while there are open items.
5. Connect the Deployment page to the Production Deployment activity.

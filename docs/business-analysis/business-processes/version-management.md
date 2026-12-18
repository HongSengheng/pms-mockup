# Project version management

**Menu:** Project Control → Projects & Versions (`projectversion` → `workspace` → `versiondetail`)
**Files:** [js/pages.js](../../../js/pages.js) (version register, `versionProgress`, `versionPage`), [js/sdlc.js](../../../js/sdlc.js) (delivery plan and progress), [js/requests.js](../../../js/requests.js) (builds)
**API:** none (client-side only)

## Current implementation

A project has many versions. A version is named `<project> <version>`, for example "Tax on Income - ToI e-Filing v1.3.3". Charters, documents, risks, sign-offs, tasks, QA and DB requests link to a version by that name.

### Create, edit and delete a version

| Step | Actor | Detail | Evidence | Status |
|---|---|---|---|---|
| Add version | PM, Coordinator | Project, version, start and target dates, status, optional progress override and its reason | [pages.js:419](../../../js/pages.js#L419) | Implemented |
| Add from project detail | PM, Coordinator | Project pre-filled | `workspacePage` [pages.js:1250-1262](../../../js/pages.js#L1250-L1262) | Implemented |
| Created by project initialization | System | When the PM finalizes or sets a version; status Planning | `ensureProject` [tickets.js:1130-1142](../../../js/tickets.js#L1130-L1142) | Implemented |
| Unique per project | System | "This project already has that version." | `problem` [pages.js:865-884](../../../js/pages.js#L865-L884) | Implemented |
| No rename or delete while in use | System | Blocked if a charter, document, risk, sign-off or task uses it | `isUsed`, `removeRecord` [pages.js:863](../../../js/pages.js#L863), [pages.js:1026-1034](../../../js/pages.js#L1026-L1034) | Implemented |
| Closed only by the sign-off | System | Setting a version to Closed by hand is refused: "A version is closed by its sign-off." | `quickSet`, `problem` [pages.js:769-781](../../../js/pages.js#L769-L781) | Implemented |

Version statuses: `Planning`, `In Progress`, `On Hold`, `Closed` ([pages.js:39](../../../js/pages.js#L39)). There is no separate *Completed*.

```mermaid
flowchart TD
  S(["New version needed"]) --> Q{"Source"}
  subgraph PM["Project Manager"]
    A1["Add version manually"]
    A2["Finalize project initialization<br/>or Set version"]
    A4["Plan the SDLC<br/>(charter, or Delivery tab)"]
    A5["Override progress<br/>(reason required)"]
  end
  subgraph SYS["System"]
    V{"Already exists<br/>for this project?"}
    C["Save VER-nnn (Planning)"]
    X["Alert and stop"]
    D["Dashboard stage strip:<br/>Plan the SDLC"]
    P["Progress = average % of the version's tasks"]
    Z["Director signs the sign-off:<br/>version Closed, progress 100 %"]
  end
  Q -->|"Manual"| A1 --> V
  Q -->|"From a ticket"| A2 --> V
  V -->|"Yes"| X
  V -->|"No"| C --> D --> A4 --> W(["SDLC process"])
  C --> P
  A5 -.-> P
  W --> Z
```

### Version progress

`versionProgress` ([pages.js:1177-1183](../../../js/pages.js#L1177-L1183)) decides the version's % in this order:

| Case | Progress | Shown as |
|---|---|---|
| Version Closed (signed off) | 100 % | "Signed off" |
| PM override set | The override, 0–100 | "PM override: <reason>" |
| The version has tasks | Average % of its tasks: tasks named for the version, plus tasks with no version whose ticket links to it. Not Started counts 0, Completed 100, In Progress its recorded %. | "Average of N tasks" |
| No tasks yet | The % recorded on the version | "No tasks yet: recorded by the PM" |

An override needs a reason when the version has tasks. The same figure is used on the Dashboard, the Projects list chips, Project Detail, Version Detail and the Portfolio report. The SDLC progress on the Delivery tab is a separate measure: the share of required activities completed.

### Version detail

Six tabs (`versionPage`, [pages.js:1265-1288](../../../js/pages.js#L1265-L1288)):

| Tab | Content | Status |
|---|---|---|
| Overview | Status, progress and how it was worked out, target and start, open tasks; **Builds sent to QA** (Beta 1, Beta 2 … then the final release); the version's tickets; missing documents; the charter | Implemented |
| Tasks | Task register for this version | Implemented |
| Timesheets | Every week an officer logged against this version (`versionHours`, [timesheet.js:183-189](../../../js/timesheet.js#L183-L189)) | Implemented |
| Delivery | Where it stands (stage strip), the charter and its signatures, SDLC progress and activity cards, the delivery plan (`versionDelivery`, [pages.js:1290-1296](../../../js/pages.js#L1290-L1296)) | Implemented |
| Risks & Documents | Both registers for this version | Implemented |
| Audit History | The version's tickets' history and the log lines that name the version or its tickets (`versionAudit`, [pages.js:1298-1306](../../../js/pages.js#L1298-L1306)) | Implemented |

### Builds of a version

A version can have several beta requests, numbered Beta 1, Beta 2 …, then one final release request covering the whole scope. Build chips show each build and its state (in UAT, deployed, kept as test build) on the Projects list, Project Detail and Version Detail (`buildsOf`, `buildChips`, [requests.js:254-268](../../../js/requests.js#L254-L268)). See [qa-uat.md](qa-uat.md#betas-and-the-final-release).

### Where the version is on the dashboard

```mermaid
flowchart LR
  A{"Version Closed?"} -->|"Yes, signed off"| H(["Hidden from dashboard"])
  A -->|"Yes, not signed off"| SO["Sign-off: Waiting for sign-off"]
  A -->|"No"| B{"SDLC planned?"}
  B -->|"No"| L["Link: Plan the SDLC"]
  B -->|"Yes"| C{"Any required activity<br/>not Completed?"}
  C -->|"No"| SO2["Sign-off: All activities completed"]
  C -->|"Yes"| D["Stage = phase of the first open activity<br/>Planning / Execution / Release<br/>marked stuck if Blocked or Delayed"]
```

From `whereIs` ([pages.js:1319-1332](../../../js/pages.js#L1319-L1332)).

## Observations

- **Two progress figures exist on purpose:** task progress (the version's %) and SDLC progress (activities completed). They can differ.
- **A version's scope lives on its charter** (objective and scope) and on the ticket's project initialization, not on the version record.
- **Versions are linked by name**, so renaming is blocked once the version is used, instead of updating every record.

## Proposed improvements

1. Link records to versions by ID rather than by name, so a version can be renamed.
2. Show the task progress and the SDLC progress side by side with a note when they disagree strongly.

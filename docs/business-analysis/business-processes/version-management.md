# Project version management

**Menu:** Initiation & Planning → Projects & Versions (`projectversion` → `versiondetail`); also from Project Detail (`workspace`)
**Files:** [js/pages.js](../../../js/pages.js) (version register, `versionPage` [pages.js:358-374](../../../js/pages.js#L358-L374)), [js/sdlc.js](../../../js/sdlc.js) (version workflow)
**API:** none (client-side only)

## Current implementation

A project has many versions. A version is named `<project> <version>`, for example "GRS v1.3.3". Charters, documents, risks, sign-offs, tasks and timesheet entries link to a version by that name.

### Create, edit and delete a version

| Step | Actor | Detail | Evidence | Status |
|---|---|---|---|---|
| Add version | Project Manager | Fields: project, version, start date, target date, status, progress % (0–100) | [pages.js:101](../../../js/pages.js#L101) | Implemented |
| Add from project detail | Project Manager | Project pre-filled | [pages.js:354](../../../js/pages.js#L354) | Implemented |
| Created by project initialization | System | When the PM finalizes or sets a version, with status Planning and 0% | [tickets.js:219-221](../../../js/tickets.js#L219-L221) | Implemented |
| Unique per project | System | "This project already has that version." | [pages.js:231](../../../js/pages.js#L231) | Implemented |
| No rename or delete while in use | System | Blocked if a charter, document, risk, sign-off or task uses it | `isUsed` [pages.js:221](../../../js/pages.js#L221), [pages.js:232](../../../js/pages.js#L232), [pages.js:291](../../../js/pages.js#L291) | Implemented |

```mermaid
flowchart TD
  S(["New version needed"]) --> Q{"Source"}
  subgraph PM["Project Manager"]
    A1["Add version manually<br/>(Projects & Versions or Project detail)"]
    A2["Finalize project initialization<br/>or Set version"]
    A3["Edit status and progress by hand"]
    A4["Set up SDLC workflow"]
  end
  subgraph SYS["System"]
    V{"Already exists<br/>for this project?"}
    C["Save VER-nnn"]
    X["Alert and stop"]
    D["Dashboard stage strip:<br/>Set up the SDLC workflow"]
  end
  Q -->|"Manual"| A1 --> V
  Q -->|"From a ticket"| A2 --> V
  V -->|"Yes"| X
  V -->|"No"| C --> D --> A4 --> W(["SDLC workflow process"])
  C --> A3
```

Version statuses: `Planning`, `In Progress`, `On Hold`, `Completed`, `Closed`.

### Version detail

Six tabs ([pages.js:363-372](../../../js/pages.js#L363-L372)):

| Tab | Content | Status |
|---|---|---|
| Overview | Status, progress, target and start dates, open task count; the version's charters | Implemented |
| Tasks | Task register for this version (PM can add, edit, delete) | Implemented |
| Timesheets | Time entries for this version's tasks | Implemented |
| Delivery | Links to the SDLC Workflow, QA Request & UAT, and Jenkins screens; the text notes that the last two use the ABC sample | Partial |
| Risks & Documents | Both registers for this version | Implemented |
| Audit History | The whole audit log, **not filtered to this version** | Partial |

### Version scope and planning

| Need | What exists | Status |
|---|---|---|
| Scope | Scope, dimension and deliverable live on the project initialization block, not on the version | Partial |
| Plan and dates | Start and target dates on the version; due dates per SDLC activity | Implemented |
| Workflow configuration | The SDLC Setup tab, per version | Implemented (see [sdlc-workflow.md](sdlc-workflow.md)) |
| Progress | `progress` is typed in. The SDLC Progress tab calculates a separate percentage of completed activities ([sdlc.js:143-155](../../../js/sdlc.js#L143-L155)). | Partial |
| Where the version is | The dashboard derives the stage from the SDLC workflow and the sign-off (`whereIs`, [pages.js:388-401](../../../js/pages.js#L388-L401)) | Implemented |

### Version stage on the dashboard

```mermaid
flowchart LR
  A{"Version status<br/>Closed?"} -->|"Yes, signed off"| H(["Hidden from dashboard"])
  A -->|"Yes, not signed off"| SO["Sign-off: Waiting for sign-off"]
  A -->|"No"| B{"SDLC workflow<br/>set up?"}
  B -->|"No"| L["Link: Set up the SDLC workflow"]
  B -->|"Yes"| C{"Any required activity<br/>not Completed?"}
  C -->|"No"| SO2["Sign-off: All activities completed"]
  C -->|"Yes"| D["Stage = phase of the first open activity<br/>Planning / Execution / Release<br/>marked stuck if Blocked or Delayed"]
```

## Observations

- **There are two progress figures** that can disagree: the typed `progress` and the SDLC completion percentage.
- **A version's scope is not stored on the version.** It lives on the project initialization block of the ticket.
- **The Audit History tab is not filtered to the version.**
- **Versions are linked by name**, so renaming is blocked once the version is used rather than updated everywhere.

## Proposed improvements

1. Calculate version progress from the SDLC workflow, and remove the typed field.
2. Store the version's scope and deliverables on the version, filled in from project initialization.
3. Filter the audit history to the version.
4. Link records to versions by ID rather than by name.

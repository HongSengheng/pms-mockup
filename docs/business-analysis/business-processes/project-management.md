# Project management

**Menus:**
- Initiation & Planning → Project Initialization (`projectinit`), Projects & Versions (`projectversion` → `workspace`), Project Charter (`charter`)
- Project Control → Document Tracking (`documents`)

**Files:** [js/tickets.js](../../../js/tickets.js) (project initialization, charter creation), [js/pages.js](../../../js/pages.js) (registers, project detail)
**API:** none (client-side only)

## Current implementation

### Project initialization

Project initialization turns a ticket into projects. The Development Team Leader drafts it after the Chief has picked up the Development team. The PM finalizes it before development work can start ([tickets.js:1-3](../../../js/tickets.js#L1-L3)).

```mermaid
flowchart TD
  S(["Development team Assigned<br/>on a ticket"]) --> L1
  subgraph TL["Team Leader (Developer Leader)"]
    L1["Draft project initialization<br/>one block per project"]
    L2["Fields: project (existing or new), version (optional),<br/>scope, dimension, deliverable, charter required?,<br/>related projects, related teams, tasks with member and dates"]
    L3["Submit to PM"]
    L4["Revise returned draft"]
  end
  subgraph SYS["System"]
    S1["Validate: at least one project;<br/>a task line with member or date needs a title;<br/>finish date not before start date"]
    S2["Init status: Submitted<br/>History: drafted"]
    S3["Create project if new<br/>(PM To be assigned, Not Assessed, Planning)"]
    S4["Create version if given and new<br/>(Planning, 0%)"]
    S5["Add related teams to ticket as Waiting"]
    S6["Create tasks (Not Started)"]
    S7["Init status: Approved<br/>Development can start"]
    S8["Init status: Returned, with reason"]
  end
  subgraph PM["Project Manager"]
    P1{"Review on<br/>Project Initialization"}
    P2["Correct fields and Finalize"]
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
  P6 -->|"No"| E(["Ready for SDLC setup"])
```

| Step | Evidence | Status |
|---|---|---|
| Draft (several projects per ticket) | `draftDialog`, `confirmDraft` [tickets.js:158-179](../../../js/tickets.js#L158-L179) | Implemented |
| Development blocked until finalized | `initReady`, `ticketQueue` [tickets.js:110](../../../js/tickets.js#L110), [tickets.js:200-204](../../../js/tickets.js#L200-L204) | Implemented |
| Finalize (with edits) | `finalizeDialog`, `confirmFinalize`, `approveInit` [tickets.js:223-255](../../../js/tickets.js#L223-L255) | Implemented |
| Create project and version | `ensureProject` [tickets.js:212-222](../../../js/tickets.js#L212-L222) | Implemented |
| Return with reason | `returnInit` [tickets.js:256-264](../../../js/tickets.js#L256-L264) | Implemented |
| Set the version later; it moves the tasks to the new version | `setVersion` [tickets.js:266-279](../../../js/tickets.js#L266-L279) | Implemented |
| List and act on all initializations | `initPage` [tickets.js:289-304](../../../js/tickets.js#L289-L304) | Implemented |

Initialization statuses: `Submitted` → `Approved` or `Returned` → (revised) `Submitted`.

### Project charter

```mermaid
flowchart TD
  S(["Approved initialization<br/>with charter Required"]) --> P1
  subgraph PM["Project Manager"]
    P1["Create charter"]
    P2["Complete charter in Project Charter:<br/>objective, target, signed copy file name"]
    P3["Set approval status"]
  end
  subgraph SYS["System"]
    S1["Charter CH-nnn as Draft,<br/>objective built from scope,<br/>dimension and deliverables"]
    S2["Dashboard: Waiting on you<br/>for IT Director"]
  end
  subgraph DIR["IT Director"]
    D1["Sees charter waiting<br/>(no control to approve)"]
  end
  P1 --> S1 --> P2 --> P3
  P3 -->|"Submitted / Pending Approval"| S2 --> D1
  D1 -.->|"decision outside the system"| P3
  P3 -->|"Approved by Management"| E(["Charter approved"])
  P3 -->|"Returned for Revision"| P2
```

| Step | Evidence | Status |
|---|---|---|
| Create from initialization | `createCharter` [tickets.js:280-288](../../../js/tickets.js#L280-L288) | Implemented |
| Add or edit directly | Charter register [pages.js:104](../../../js/pages.js#L104), [pages.js:491](../../../js/pages.js#L491) | Implemented |
| Approval statuses: Draft, Submitted for Approval, Pending Approval, Approved by Management, Returned for Revision | [pages.js:104](../../../js/pages.js#L104) | UI Only (a field) |
| Director prompt | [pages.js:419](../../../js/pages.js#L419) | UI Only (no action) |
| Signed copy | A typed file name; no upload | UI Only |

The page itself says the charter fields are "pending confirmation against the DICT template" ([pages.js:491](../../../js/pages.js#L491)).

### Project records and project detail

| Capability | Actor | Detail | Status |
|---|---|---|---|
| Project register | Project Manager | Fields: name, lead bureau, Project Manager (free text), health (On Track, At Risk, Critical, Not Assessed), lifecycle (Planning, In Progress, On Hold, Completed, Closed) ([pages.js:100](../../../js/pages.js#L100)) | Implemented |
| Unique name; no rename or delete while versions exist | System | [pages.js:226-229](../../../js/pages.js#L226-L229), [pages.js:290](../../../js/pages.js#L290) | Implemented |
| Project detail | All (edit: PM) | Switch project; cards for lead bureau, PM, lifecycle and health; the project's versions, risks and documents ([pages.js:347-356](../../../js/pages.js#L347-L356)) | Implemented |
| Project members | — | Not modeled | Missing |
| Participating bureaus | — | Only the lead bureau. Ticket teams and SDLC activities carry bureaus separately. | Missing |
| Project status and progress | Project Manager | Lifecycle and health are typed in. There is no project-level progress. | Partial |

```mermaid
flowchart TD
  S(["Projects & Versions"]) --> A{"Action"}
  subgraph PM["Project Manager"]
    A
    B["Add project"]
    C["Edit project"]
    D["Delete project"]
    O["Open project detail"]
  end
  subgraph SYS["System"]
    V1{"Name unique?"}
    V2{"Has versions?"}
    R["Save, SYS-nnn,<br/>audit log entry"]
    X["Alert and stop"]
  end
  A --> B --> V1
  A --> C --> V1
  V1 -->|"No"| X
  V1 -->|"Yes"| R
  C -.->|"name changed"| V2
  A --> D --> V2
  V2 -->|"Yes"| X
  V2 -->|"No"| R
  A --> O --> W(["Project detail: versions, risks, documents"])
```

### Documents and risks

| Register | Fields | Workflow | Status |
|---|---|---|---|
| Documents ([pages.js:105](../../../js/pages.js#L105)) | Version, type (Business Requirement, Test Report, User Manual, Release Note), responsible officer, due date, review status, link | Missing → Pending Review → Reviewed. *Pending Review* shows in the PM's *Waiting on you* ([pages.js:421](../../../js/pages.js#L421)). | Partial |
| Risks ([pages.js:106](../../../js/pages.js#L106)) | Version, title, severity, owner, status | Open → Monitoring → Closed. Open **High** risks show for the PM and IT Director ([pages.js:422](../../../js/pages.js#L422)). | Partial |

## Observations

- **A project created by initialization has no PM** ("To be assigned"), and nothing prompts for one later (W6).
- **The PM is free text, not an officer account.**
- **Project → Project Management under Project Control is not this module** (N1).
- **Only the PM can edit documents.** The responsible officer cannot upload or mark a document ready.
- **There is no project-level view of the tickets that produced a project.** The link exists only from ticket to project.

## Proposed improvements

1. Add project members and participating bureaus, with each person's role on the project.
2. Choose the PM from officer accounts, and require one when a project is created.
3. Give the IT Director Approve / Return actions on charters, and allow uploading the signed copy.
4. Let the document's responsible officer submit for review.
5. Show source tickets on the project detail.

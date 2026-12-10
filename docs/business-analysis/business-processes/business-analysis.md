# Business analysis

**Menu:** Initiation & Planning → Business Analyst (`ba`)
**Files:** [js/pages.js](../../../js/pages.js) (`workPage`, [pages.js:325-345](../../../js/pages.js#L325-L345)), [js/tickets.js](../../../js/tickets.js) (ticket queue)
**API:** none (client-side only)

## Current implementation

The Business Analyst screen is the same team page used by every work unit. There is no BA-specific process. What exists:

| Capability | Actor | Detail | Status |
|---|---|---|---|
| BA ticket queue | Chief (`chief`), Team Member | Tickets assigned to the Business Analyst team: pick up, start work, mark done. No leader review. | Implemented (generic) |
| BA tasks | Project Manager | Task register filtered to the Business Analyst unit: add, edit, delete, export | Implemented (generic) |
| BA labels | Project Manager | Label register for the unit | Implemented (generic) |
| Projects assigned to BA | All | Open tasks and progress per project/version | Implemented (generic) |
| BA timesheet | All | Time entries for BA tasks | Implemented (generic) |
| SDLC activity "Requirements & Analysis" | PM sets up; Chief and Team Member update | The first activity in every version's workflow, owned by R&DB ([sdlc.js:7](../../../js/sdlc.js#L7)) | Implemented |
| "Business Requirement" document | Project Manager | A document type in Document Tracking with review status Missing / Pending Review / Reviewed ([pages.js:105](../../../js/pages.js#L105)) | Partial |

```mermaid
flowchart TD
  S(["PM assigns Business Analyst team<br/>with Start now"]) --> C1
  subgraph CH["Chief (R&DB)"]
    C1["Pick up and assign officers"]
  end
  subgraph TM["Team Member (BA officer)"]
    M1["Start work"]
    M2["Analyse the requirement<br/>(outside the system)"]
    M3["Mark done"]
  end
  subgraph PM["Project Manager"]
    P1["Register Business Requirement document<br/>status Missing / Pending Review"]
    P2{"Review document<br/>(edit status)"}
    P3["Start the next team,<br/>e.g. Development"]
  end
  subgraph SYS["System"]
    S1["History: BA completed,<br/>PM can start the next team"]
    S2["Dashboard: Waiting on you<br/>for PM (Pending Review)"]
  end
  C1 --> M1 --> M2 --> M3 --> S1 --> P3
  M2 -.-> P1 --> S2 --> P2
  P2 -->|"Reviewed"| P3
  P2 -->|"Not yet"| P1
```

The document review is not linked to the BA team finishing. The two run independently, which is why the link is drawn dashed.

## Intended BA activities compared with the code

| Intended activity | Status | Notes |
|---|---|---|
| Requirements gathering | **Missing** | Only a task title can be recorded |
| Business analysis | **Partial** | Tracked as ticket team work and as an SDLC activity |
| Business process flow | **Missing** | No artefact or upload |
| UI/UX design | **Missing** | No artefact or upload |
| Requirements review and approval | **Partial** | Document review status, edited by the PM. No approver and no reject path. |

## Observations

- **There is no BA role** (R8). BA officers act as Team Member.
- **The BA document review and the BA ticket completion are not connected.** A ticket's BA team can be Done while its Business Requirement document is Missing.
- **The Business Requirement document is linked to a version, but a BA ticket may not have a project or version yet.** The ticket flow says the project "can be found out while working on the ticket" ([tickets.js:84](../../../js/tickets.js#L84)).

## Proposed improvements

1. Add a BA workspace per ticket: requirement list, process flow and UI/UX attachments.
2. Add requirement review with approve / return, by a named reviewer.
3. Let BA completion require an approved requirement document.
4. Carry BA output into project initialization, so the Team Leader drafts scope from it.

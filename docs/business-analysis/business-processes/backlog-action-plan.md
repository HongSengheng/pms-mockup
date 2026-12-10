# Department backlog: Action Plan and Unplanned Requests

**Menu:** Work Queue → Action Plan (`action`), Unplanned Requests (`unplanned`)
**Files:** [js/pages.js](../../../js/pages.js) (registers, forms, history), [js/tickets.js](../../../js/tickets.js) (team assignment, pick-up, trace)
**API:** none (client-side only)

Every Action Plan item and Unplanned Request is a **ticket**. A ticket carries its team assignments (`assign`), the project initialization drafted for it (`inits`) and a timeline of every step (`history`), as described in [js/tickets.js:1-5](../../../js/tickets.js#L1-L5).

## Current implementation

### 1. Register an Action Plan item

| Step | Actor | Detail | Status |
|---|---|---|---|
| Open *＋ Add Action* | Project Manager | Form fields: title, priority (High/Medium/Low), responsible bureau(s) with an "SDLC" select-all, Deputy Director(s) with one marked **P**, target date, status, expected outcome ([pages.js:102](../../../js/pages.js#L102)) | Implemented |
| Validate | System | Required fields; `problem()` checks for duplicates ([pages.js:223-235](../../../js/pages.js#L223-L235)) | Implemented |
| Generate reference | System | `AP-nnn`, never reused after a delete ([pages.js:243-249](../../../js/pages.js#L243-L249)); toast tells the PM to use it for tracing | Implemented |
| Record history | System | "Registered", then "Status changed Old → New" on every status edit ([pages.js:275](../../../js/pages.js#L275)) | Implemented |
| Approve | Project Manager | The PM sets status to **Approved**. There is no separate approver. | Partial |

```mermaid
flowchart TD
  S(["Planned work identified"]) --> A1
  subgraph PM["Project Manager"]
    A1["Add Action:<br/>title, priority, bureaus,<br/>Deputy Directors (P), target, outcome"]
    A3{"Set status"}
    A5["Assign teams"]
    A6["Edit, delete, export CSV"]
  end
  subgraph SYS["System"]
    A2["Validate required fields<br/>Generate AP-nnn<br/>History: Registered"]
    A4["History: Status changed"]
  end
  A1 --> A2 --> A3
  A3 -->|"Draft or On Hold"| A3D["Not assignable"]
  A3 -->|"Approved"| A4 --> A5
  A3D -->|"later"| A3
  A5 --> T(["Team assignment process"])
  A2 -.-> A6
```

Action statuses: `Draft`, `Approved`, `In Progress`, `Completed`, `On Hold`. A ticket can be assigned when it is not Draft or On Hold (`isApproved`, [tickets.js:19](../../../js/tickets.js#L19)).

### 2. Register an Unplanned Request

The same register, with different fields ([pages.js:103](../../../js/pages.js#L103)): title, Document Tracker number (DT), requesting unit (external units DAGA, DSMT, DLT; internal bureaus; or a typed unit), responsible bureau(s), Deputy Director(s), reason (Security issue, Regulatory change, Production incident, Other), decision and impact.

```mermaid
flowchart TD
  S(["Urgent or new work"]) --> U1
  subgraph PM["Project Manager"]
    U1["Add Request:<br/>title, DT, requesting unit,<br/>bureaus, reason, impact"]
    U3["Record decision<br/>(PM edits the field)"]
  end
  subgraph SYS["System"]
    U2["Generate UP-nnn<br/>History: Registered<br/>Decision: Pending Director"]
    U4["History: Decision changed"]
    U5["Dashboard: Waiting on you<br/>for IT Director"]
  end
  subgraph DIR["IT Director"]
    D1["Sees the pending decision<br/>(no control to act)"]
  end
  U1 --> U2 --> U5 --> D1
  D1 -.->|"decides outside the system"| U3
  U3 --> U4 --> DEC{"Decision"}
  DEC -->|"Approved"| T(["Team assignment process"])
  DEC -->|"Rejected"| E1(["Stops"])
  DEC -->|"Deferred"| E1
  DEC -->|"Pending Director"| U5
```

Decision values: `Pending Director`, `Approved`, `Rejected`, `Deferred`. Only **Approved** allows team assignment ([tickets.js:19](../../../js/tickets.js#L19)). The IT Director's *Waiting on you* item comes from [pages.js:418](../../../js/pages.js#L418), but the decision field can be changed only by the PM or administrator. **Status: Partial.**

### 3. Assign SDLC teams to a ticket

The PM opens *Assign teams* on an approved ticket ([tickets.js:34-47](../../../js/tickets.js#L34-L47)). Five teams can be ticked: Business Analyst, Development, Database Management, Quality Assurance and Security Assurance. For each team the PM chooses **Start now** (sent to the chief) or leaves it waiting. Teams may run in parallel, and the project or version does not have to be known yet.

```mermaid
flowchart TD
  S(["Approved ticket"]) --> P1
  subgraph PM["Project Manager"]
    P1["Open Assign teams"]
    P2{"For each team"}
    P3["Start a waiting team"]
    P4["Reopen a Done team"]
  end
  subgraph SYS["System"]
    S1["Team added as Open<br/>History: Assigned, starts now"]
    S2["Team added as Waiting<br/>History: Assigned, waits for PM"]
    S3["Team removed<br/>History: Removed"]
    S4["Ticket Approved → In Progress<br/>when any team is not Waiting"]
    S5["Dashboard: Waiting on you<br/>for the team's Chief"]
  end
  P1 --> P2
  P2 -->|"Tick + Start now"| S1
  P2 -->|"Tick only"| S2
  P2 -->|"Untick a Waiting/Open team"| S3
  S2 -.->|"later"| P3 --> S1
  S1 --> S4 --> S5 --> C(["Chief pick-up"])
  C -.->|"after Done"| P4 --> S1
```

Rules from [tickets.js:48-72](../../../js/tickets.js#L48-L72):

- A team that is Assigned, In Progress or In Review cannot be removed or changed.
- A Done team can be reopened; it goes back to Open.
- Related teams added later by project initialization join as Waiting, so the PM still decides when they start ([tickets.js:229-234](../../../js/tickets.js#L229-L234)).

**Status: Implemented.**

### 4. Chief picks up and staffs the team; the team works the ticket

| Step | Actor | Detail | Evidence |
|---|---|---|---|
| Pick up and assign | Chief (`chief` for BA, DEV, DB, SEC; `qalead` for QA) | Development requires a **leader** (Team Leader accounts listed first) and optional members. Other teams need at least one officer. Only active officers of the team's bureau are offered. | `pickDialog`, `confirmPick` [tickets.js:75-97](../../../js/tickets.js#L75-L97) |
| Start work | Team Member, Team Leader, Chief | Assigned → In Progress | `advance` [tickets.js:98-106](../../../js/tickets.js#L98-L106) |
| Finish | same | Development: In Progress → In Review. Other teams: → Done. | same |
| Leader review | Team Leader (`devlead`) | In Review → Done | `completeReview` [tickets.js:180-184](../../../js/tickets.js#L180-L184) |
| Development gate | System | Development cannot start or continue until the PM has finalized project initialization. See [project-management.md](project-management.md#project-initialization). | [tickets.js:200-204](../../../js/tickets.js#L200-L204) |

Team assignment states ([tickets.js:16](../../../js/tickets.js#L16)):

```mermaid
stateDiagram-v2
  [*] --> Waiting: PM assigns, not started
  [*] --> Open: PM assigns with Start now
  Waiting --> Open: PM starts the team
  Waiting --> [*]: PM removes the team
  Open --> [*]: PM removes the team
  Open --> Assigned: Chief picks up and assigns people
  Assigned --> InProgress: Start work
  InProgress --> Done: Mark done (BA, DB, QA, SEC)
  InProgress --> InReview: Send for review (Development)
  InReview --> Done: Team Leader completes review
  Done --> Open: PM reopens
  note right of Assigned
    Development waits here until the PM
    finalizes project initialization
  end note
```

The team's queue appears on its team page under **Task List → Tickets for &lt;team&gt;** (`ticketQueue`, [tickets.js:187-209](../../../js/tickets.js#L187-L209)). Tickets still Waiting are listed for the PM below the table. **Status: Implemented.**

### 5. Trace a ticket

*Trace* opens the full journey of one ticket (`traceReference`, [tickets.js:329-350](../../../js/tickets.js#L329-L350)):

- **Where it is now.**
- **Who it belongs to:** requesting unit, responsible bureaus and Deputy Directors, with the main focus (P) highlighted.
- **Step list:** Registered → Approved → each team → Project initialization → Charter (built by `journey`, [tickets.js:307-327](../../../js/tickets.js#L307-L327)).
- **Details:** teams and people, the project initialization blocks, and a timestamped timeline with the role that did each step.

**Status: Implemented.**

### 6. Track progress

| Where | What it shows | Status |
|---|---|---|
| Register *Teams* column | One tag per team with its state, such as `DEV · In Progress` ([tickets.js:21-22](../../../js/tickets.js#L21-L22)) | Implemented |
| Dashboard *Waiting on you* | Open team assignments for chiefs; pending decisions for the IT Director ([pages.js:418-424](../../../js/pages.js#L418-L424)) | Implemented |
| Reports → *Backlog & Action Plan* tab | Fixed sample rows (ACT-026…ACT-028) that do not match the register (AP-026, AP-027) | UI Only |

## Alternative and exception flows

| Case | What happens |
|---|---|
| Required field missing | Alert "Fill in all required fields." ([pages.js:268](../../../js/pages.js#L268)) |
| Ticket in Draft or On Hold, or a request not Approved | *Assign teams* is hidden |
| No active officer in the team's bureau | The pick-up dialog says so; a non-Development team cannot be picked up |
| Deleting a ticket | Allowed for PM/administrator after a confirmation. No check for teams in progress. |

## Observations

- **There is no separate approver for Action Plan items.** The PM registers and approves them (U1).
- **The IT Director's decision on an unplanned request is entered by the PM** (R1).
- **Action status never moves to Completed automatically** (W3).
- **A ticket can be deleted while teams are working on it.** `removeRecord` checks links only for projects and versions ([pages.js:288-295](../../../js/pages.js#L288-L295)).
- **Training, Media and Instruction cannot be assigned from a ticket** (W5).
- **"Assign responsible persons" happens per team, by the Chief.** The ticket itself records only responsible bureaus and Deputy Directors.
- **There is no explicit "Initiate BA" action.** Assigning the Business Analyst team with *Start now* plays that role.

## Proposed improvements

1. Add an approval step for Action Plan items, and a Director action for unplanned-request decisions.
2. Close a ticket automatically, or prompt the PM, when every assigned team is Done.
3. Block deleting a ticket that has teams beyond Waiting.
4. Feed the *Backlog & Action Plan* report from the register.
5. Add an explicit *Initiate BA* action if the department wants BA to always come first.

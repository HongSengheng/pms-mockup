# Business analysis

**Menu:** Initiation & Planning → Business Analyst (`ba`)
**Files:** [js/tickets.js](../../../js/tickets.js) (BA codes, Flow and UI/UX streams, pick-up, board), [js/pages.js](../../../js/pages.js) (`baProjects`, documents)
**API:** none (client-side only)

## Current implementation

The Business Analyst team works tickets like every other team, with three differences ([tickets.js:8](../../../js/tickets.js#L8)):

1. **Pick-up is per BA code.** Each BA code belongs to one project, and each code has its own crew: a project lead, an optional co-lead and members.
2. **Work is split into Flow and UI/UX cards.** The business flow is drawn first, then the UI/UX design.
3. **The last step is a user demo.** *In Review* means users are reviewing a demo and BA revises from their feedback. *Done* means the document has been **printed**.

### Pick up a BA ticket

The R&D Chief picks up the Business Analyst team on a ticket (`pickDialog`, `confirmPick`, [tickets.js:330](../../../js/tickets.js#L330), [tickets.js:414](../../../js/tickets.js#L414)):

| Field | Rule |
|---|---|
| BA code, e.g. BA-2026-055 | At least one. A code belongs to one project: the same code cannot point at another project on any ticket. A code cannot be entered twice. |
| Project | Required per code. A type-to-search box over every project. The first code starts on the ticket's project when it has exactly one. |
| Stage | Flow, UI/UX or both, per code |
| Weight % | Only when there are two or more codes. Split evenly by default; changing one shares the rest. Each at least 1 %; together 100 %. |
| Crew per code | One **Project lead** required; an optional **Co-lead**; members; one member can be **P** (main focus). The crew list searches, as at every pick-up ([backlog-action-plan.md](backlog-action-plan.md#4-chief-picks-up-the-team-and-chooses-the-crew-per-project)). |
| Where a code's crew starts from | In order: the code's own saved team (Project Detail → *Teams on this project*, one row per BA code), else the latest ticket that used the code, else the project's latest BA code, else the leader set for Business Analyst on the project form. Typing a BA code already in use also sets its project. The chief revises any of it; a crew the chief edited is left alone when the code or project changes (`prefillByCode`, `prefillCode`, [roster.js:144-156](../../../js/roster.js#L144-L156)). |
| One Flow for all codes | Optional. One shared Flow card covers several codes and needs its own new BA code. |
| Flow BA code | When a code has both stages, its Flow needs its own BA code, different from every code in use. |

```mermaid
flowchart TD
  S(["PM starts the Business Analyst team"]) --> C1
  subgraph CH["R&D Chief"]
    C1["Pick up: BA code per project,<br/>stage (Flow / UI/UX), weight %,<br/>leader and members per code"]
  end
  subgraph SYS["System"]
    S1["Validate codes: one project per code,<br/>weights total 100 %, a leader per code,<br/>Flow codes unique"]
    S2["Create cards: one per Flow,<br/>one per UI/UX (or one shared Flow)"]
  end
  subgraph TM["BA Leader and Members"]
    F1["Flow card: break down, start,<br/>draw the business flow"]
    U0["UI/UX card: reminder<br/>until the Flow is done"]
    U1["UI/UX card: design screens"]
    D1["Send for review:<br/>users review a demo, BA revises"]
    D2["Printed, mark done"]
  end
  C1 --> S1 --> S2
  S2 --> F1 --> D1
  S2 --> U0 -.->|"Flow done"| U1 --> D1
  D1 --> D2 --> E(["Card Done; code and ticket<br/>roll up to Done"])
```

### BA cards and roll-up

| Rule | Evidence | Status |
|---|---|---|
| A code with Flow and UI/UX has two cards; "One Flow for all codes" makes one Flow card over several codes | `streams`, `ensureStreams` [tickets.js:80-89](../../../js/tickets.js#L80-L89) | Implemented |
| A UI/UX card shows a reminder while a Flow over one of its codes is unfinished; nothing is blocked | `waitsFor`, `flowPending` [tickets.js:123-149](../../../js/tickets.js#L123-L149) | Implemented |
| Statuses roll up: a code follows its cards, the team's status on the ticket follows its codes (Done when all are Done; In Review when every open one is in review) | `syncCodes` [tickets.js:91-103](../../../js/tickets.js#L91-L103) | Implemented |
| BA progress on a ticket with several codes is weighted: a done code counts its full weight, an open one the average % of its tasks | `codeProgress` [tickets.js:72-79](../../../js/tickets.js#L72-L79) | Implemented |
| A task can serve several BA codes; Break down asks which codes a task is for when the ticket has several | [tickets.js:106-158](../../../js/tickets.js#L106-L158) | Implemented |
| Once every code is done, the ticket's cards join again into one card | `teamBoard` [tickets.js:635](../../../js/tickets.js#L635) | Implemented |

Card states for BA: Assigned → In Progress → In Review (user demo) → Done (printed) (`nextStep`, [tickets.js:614-615](../../../js/tickets.js#L614-L615)).

### BA documents and project list

| Capability | Detail | Status |
|---|---|---|
| Document types | BA's own come first: System Requirement Document, Context Diagram, Business Flow Diagram, System Flow Chart, Entity Relationship Diagram, Data Dictionary, System Architecture Diagram, UX/UI Design ([pages.js:333](../../../js/pages.js#L333)) | Implemented |
| Document form | Ticket → BA code → project and version follow each other (`docCascade`, [pages.js:352-358](../../../js/pages.js#L352-L358)). Status: Collected, Collected (soft copy only), Missing. Location is a share-drive path. | Implemented |
| Project List tab | One row per BA code with its project, ticket, crew and progress (`baProjects`, [pages.js:922-944](../../../js/pages.js#L922-L944)) | Implemented |
| SDLC activity "Requirements & Analysis" | The first activity of the version's plan, owned by R&DB | Implemented (not linked to the BA cards) |

## Intended BA activities compared with the code

| Intended activity | Status | Notes |
|---|---|---|
| Requirements gathering | **Partial** | Tasks and the System Requirement Document; no requirement list |
| Business analysis | **Implemented** | BA codes per project, tasks, progress |
| Business process flow | **Implemented** | Flow card and Business Flow Diagram document |
| UI/UX design | **Implemented** | UI/UX card and UX/UI Design document |
| Requirements review and approval | **Implemented** as user demo | *In Review* = users review the demo; *Done* = printed |

## Observations

- **BA work has no version.** A BA task belongs to a card and through it to a project; the version is decided later at project initialization ([tickets.js:1124-1125](../../../js/tickets.js#L1124-L1125)).
- **The Requirements & Analysis SDLC activity is updated separately** from the BA cards (W1).
- **Documents are not uploaded.** The PM records the share-drive path and whether the document was collected.

## Proposed improvements

1. Let BA cards finishing move the version's Requirements & Analysis activity.
2. Record who in the user group reviewed the demo, and when.
3. Add a requirement list per BA code if the department wants requirement-level traceability into QA.

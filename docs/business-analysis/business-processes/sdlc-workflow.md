# SDLC workflow

**Menus:**
- Initiation & Planning → Project Charter (`charter` → `charterdetail`): the plan of a version with a charter
- Project Control → Projects & Versions → Version Detail → Delivery: progress, and the plan of a version without a charter
- Project Control → SDLC Overview (`sdlc`): every running version
- Execution and Release & Handover: the nine team pages; Project Sign-off (`signoff` → `signoffdetail`)

**Files:** [js/sdlc.js](../../../js/sdlc.js), [js/signoff.js](../../../js/signoff.js), [js/pages.js](../../../js/pages.js) (`workPage`, `whereIs`)
**API:** none (client-side only)

## Current implementation

Each version has its own SDLC plan of up to ten activities. The PM plans it while drafting the version's charter; the Director's signature freezes it as the baseline; the teams then track progress on Version Detail → Delivery. A version that needs no charter is planned on its Delivery tab without an approval step ([sdlc.js:1-3](../../../js/sdlc.js#L1-L3)).

### Activities

From `ACTIVITIES` ([sdlc.js:8-19](../../../js/sdlc.js#L8-L19)). The default "starts after" order can be changed per version; an activity may depend only on ones listed above it.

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

```mermaid
flowchart LR
  ba["Requirements & Analysis<br/>R&DB"] --> dbd["Database Design<br/>DMB"] --> dev["Development<br/>R&DB"] --> roll["DEV Rollout<br/>R&DB"] --> qa["QA / UAT<br/>QAB"] --> prod["Production Deployment<br/>ITIB"]
  dev --> sec["Security Review<br/>ITIB"] --> prod
  dev --> ins["User Instructions<br/>ITSB"] --> media["Training Video<br/>MMB"] --> train["Training<br/>TRNB"]
```

### Plan a version

Templates from [sdlc.js:20-24](../../../js/sdlc.js#L20-L24):

| Template | Required activities |
|---|---|
| New system | All ten |
| Bug fix | Development, DEV Rollout, QA / UAT, Security Review, Production Deployment |
| DB change | Database Design, Development, DEV Rollout, QA / UAT, Security Review, Production Deployment |

```mermaid
flowchart TD
  S(["Version exists"]) --> Q{"Has a charter?"}
  Q -->|"Yes"| C1["Charter Detail → delivery plan"]
  Q -->|"No"| C2["Version Detail → Delivery → plan"]
  subgraph PM["Project Manager / Coordinator"]
    C1
    C2
    P3["Start from a template (optional)"]
    P4["Tick required activities,<br/>set due dates, change starts after"]
  end
  subgraph SYS["System"]
    G["Gaps: nothing chosen,<br/>or a required activity without a due date"]
    L["Locked while the charter waits<br/>for signatures (admin can override, logged)"]
    B["Director signs: baseline frozen;<br/>later changes shown as 'later than approved'"]
  end
  C1 --> P3 --> P4
  C2 --> P3
  P4 --> G
  G -.->|"charter: PM signs when no gaps"| L --> B
  P4 --> E(["Progress tracking"])
```

| Rule | Evidence | Status |
|---|---|---|
| Plan editor: templates, required tick, due date, starts after | `planEditor`, `applyTemplate`, `setSetup`, `toggleDependency` [sdlc.js:110-174](../../../js/sdlc.js#L110-L174) | Implemented |
| PM signs the charter only when the plan has no gaps | `planGaps` [sdlc.js:93-99](../../../js/sdlc.js#L93-L99) | Implemented |
| Plan locked while the charter is waiting for signatures | `awaitingApproval`, `planEditor` [sdlc.js:89](../../../js/sdlc.js#L89), [sdlc.js:143-150](../../../js/sdlc.js#L143-L150) | Implemented |
| Approval freezes each required activity's due date and the target | `captureBaseline` [sdlc.js:100-105](../../../js/sdlc.js#L100-L105) | Implemented |
| Every change is written to the audit log | `changed` [sdlc.js:74-76](../../../js/sdlc.js#L74-L76) | Implemented |

### Track and staff activities

Progress is on Version Detail → Delivery (`progressTab`, `activityCard`, [sdlc.js:175-212](../../../js/sdlc.js#L175-L212)).

```mermaid
flowchart TD
  S(["Delivery tab"]) --> C{"QA / UAT or<br/>Production Deployment?"}
  C -->|"Yes"| Q["Status follows the version's<br/>QA requests (read only)"]
  C -->|"No"| W{"Waiting for an unfinished<br/>required activity?"}
  W -->|"Yes, and Not Started"| L["Locked: Waiting for …"]
  W -->|"No"| U
  W -->|"No"| M
  subgraph Team["PM, Coordinator, chiefs, leaders"]
    U["Set status:<br/>Not Started / In Progress / Completed / Delayed / Blocked"]
    D["Enter deliverable and evidence"]
  end
  subgraph Assign["PM, Coordinator, or the activity bureau's chief"]
    M["Assign or remove members<br/>(active officers of the activity's bureau)"]
  end
  subgraph SYS["System"]
    K["% completed, in progress, blocked or delayed<br/>Overdue tag if past due and not Completed<br/>Warning if an earlier activity was reopened"]
  end
  U --> D
  U --> K
  L -.->|"when dependencies complete"| U
```

| Rule | Evidence | Status |
|---|---|---|
| Locked while a required dependency is not Completed; a not-required dependency passes on its own dependencies | `waitingFor` [sdlc.js:66-73](../../../js/sdlc.js#L66-L73) | Implemented |
| Status update: permission `sdlcUpdate` (PM, Coordinator, chiefs, leaders) | `canUpdate` [sdlc.js:50](../../../js/sdlc.js#L50) | Implemented |
| Members: PM or Coordinator for any activity; a chief for their own bureau's activities | `canAssign` [sdlc.js:52](../../../js/sdlc.js#L52) | Implemented |
| QA / UAT follows the version's QA requests: a tested beta shows *In Progress*; the final release request's UAT closing completes it. Production follows deployment (Released = Completed, Failed = Blocked). | `fromQaRequest` [sdlc.js:55-63](../../../js/sdlc.js#L55-L63) | Implemented |

Activity statuses: `Not Started`, `In Progress`, `Completed`, `Delayed`, `Blocked`.

### SDLC Overview

One row per running version: its charter and status, stage, SDLC progress with overdue and "later than approved" counts, and the next due activity (`pages.sdlc`, [sdlc.js:214-231](../../../js/sdlc.js#L214-L231)). **Status: Implemented.**

### Team pages

Business Analyst, Development, Database, Quality Assurance, Security Assurance, Training, Media, Instruction and Deployment use the same team page (`workPage`, [pages.js:965-990](../../../js/pages.js#L965-L990)):

- **Board** (Tickets and Tasks views), **Task List**, **Documents**, **Project List**, **Label List**, **Timesheet**.
- **Extra tabs:** Development has *Requests* and *Build & Deploy*; Database has *DB Requests*; Quality Assurance has *QA Requests & UAT*.
- **Figures:** waiting for pick-up, in progress, overdue (tickets and tasks), done this month.

The team boards are not tied to the SDLC activities (W1). **Status: Implemented; link to activities Missing.**

### Release, handover and sign-off

| Step | Actor | Detail | Status |
|---|---|---|---|
| User instructions, training video, training | Instruction, Media, Training teams | Ticket teams with their own boards, plus SDLC activities 7–9 | Implemented |
| Production deployment | Deployment team | Inside the QA request; see [qa-uat.md](qa-uat.md#production-approval-and-deployment) | Implemented |
| Prepare the sign-off | PM | Work Package suggests it once the version is released or all its tickets are Completed. One sign-off per version. | Implemented |
| Review | PM | The review page shows everything about the version | Implemented |
| Sign | PM → Deputy Director → Director | Three signatures in order; the PM records management's | Implemented |
| Close the version | System | The Director's signature closes the version | Implemented |

```mermaid
flowchart TD
  S(["Version released, or all its tickets Completed"]) --> P1
  subgraph PM["Project Manager"]
    P1["Prepare sign-off (Draft)"]
    P2["Review: Summary, Tickets & teams, Delivery,<br/>QA & release, Documents, Tasks & risks,<br/>Timesheets, History"]
    P3["Tick 'I reviewed the open items'<br/>and sign as PM"]
    P4["Print for signature"]
    P5["Record Deputy Director's signature"]
    P6["Record Director's signature"]
    P7["Revise and sign again"]
  end
  subgraph SYS["System"]
    G{"Every linked ticket Completed?"}
    X["PM cannot sign; names the open tickets"]
    S1["Waiting for Deputy Director"]
    S2["Waiting for Director"]
    S3["Signed Off; version Closed"]
    S4["Returned (reason)"]
  end
  P1 --> P2 --> G
  G -->|"No"| X
  G -->|"Yes"| P3 --> S1 --> P4 --> P5 --> S2 --> P6 --> S3 --> E(["Version complete"])
  S1 -->|"returned"| S4
  S2 -->|"returned"| S4
  S4 --> P7 --> P2
```

| Rule | Evidence | Status |
|---|---|---|
| Only a ticket that is not Completed blocks the PM's signature; other open items are listed as notes: no production release, SDLC activities not completed, open QA or DB requests, open tasks, open risks, missing documents | `signoffCheck` [signoff.js:45-70](../../../js/signoff.js#L45-L70) | Implemented |
| Signatures in order; each date not before the previous one; return needs a reason | `signDialog`, `saveSign` [signoff.js:72-111](../../../js/signoff.js#L72-L111) | Implemented |
| The Director's signature closes the version | `SIGN_KINDS.signoffs` [signoff.js:14-20](../../../js/signoff.js#L14-L20) | Implemented |
| One sign-off per version | `problem` [pages.js:730](../../../js/pages.js#L730) | Implemented |
| Review page with eight tabs; *Print for signature*; signed copy path | `pages.signoffdetail`, `printSignoff` [signoff.js:157-234](../../../js/signoff.js#L157-L234) | Implemented |

Sign-off statuses: `Draft`, `Waiting for Deputy Director`, `Waiting for Director`, `Signed Off`, `Returned` ([signoff.js:31](../../../js/signoff.js#L31)).

## Observations

- **The SDLC templates and activity list are fixed in code.**
- **Ticket teams and SDLC activities are separate** (W1). Only QA / UAT and Production follow other records.
- **The order of activities is guidance**: once an activity is unlocked any status can be chosen.

## Proposed improvements

1. Make the templates and activities editable in Administration.
2. Drive activity status from the team boards of the version's tickets.
3. Decide whether a change to an approved plan needs new signatures (Q2).

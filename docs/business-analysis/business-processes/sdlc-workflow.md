# SDLC workflow

**Menus:**
- Initiation & Planning → Project Charter (`charter` → `charterdetail`): the plan of a version with a charter
- Project Control → Projects & Versions → Version Detail → Delivery: progress, and the plan of a version without a charter
- Project Control → SDLC Overview (`sdlc`): every running version
- Execution and Release & Handover: the nine team pages; Project Sign-off (`signoff` → `signoffdetail`)

**Files:** [js/sdlc.js](../../../js/sdlc.js), [js/signoff.js](../../../js/signoff.js), [js/signoffform.js](../../../js/signoffform.js) (the paper sign-off form), [js/pages.js](../../../js/pages.js) (`workPage`, `whereIs`)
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

Templates from [sdlc.js:20-25](../../../js/sdlc.js#L20-L25). A template only sets the starting point: the PM can still switch any activity on or off.

| Template | Required activities |
|---|---|
| New system | All ten |
| Enhancement | Requirements & Analysis, Database Design, Development, DEV Rollout, QA / UAT, Security Review, User Instructions, Production Deployment (no Training Video or Training) |
| Fix bug | Development, DEV Rollout, QA / UAT, Security Review, Production Deployment |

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
| Plan editor: templates, required tick, due date, starts after | `planEditor`, `applyTemplate`, `setSetup`, `toggleDependency` [sdlc.js:176-240](../../../js/sdlc.js#L176-L240) | Implemented |
| PM signs the charter only when the plan has no gaps | `planGaps` [sdlc.js:97-103](../../../js/sdlc.js#L97-L103) | Implemented |
| Plan locked while the charter is waiting for signatures | `awaitingApproval`, `planEditor` [sdlc.js:92](../../../js/sdlc.js#L92), [sdlc.js:176-183](../../../js/sdlc.js#L176-L183) | Implemented |
| Approval freezes each required activity's due date and the target | `captureBaseline` [sdlc.js:104-109](../../../js/sdlc.js#L104-L109) | Implemented |
| Every change is written to the audit log | `changed` [sdlc.js:75-77](../../../js/sdlc.js#L75-L77) | Implemented |

### Track and staff activities

Progress is on Version Detail → Delivery (`progressTab`, `activityCard`, [sdlc.js:234-271](../../../js/sdlc.js#L234-L271)).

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
| Locked while a required dependency is not Completed; a not-required dependency passes on its own dependencies | `waitingFor` [sdlc.js:67-74](../../../js/sdlc.js#L67-L74) | Implemented |
| Status update: permission `sdlcUpdate` (PM, Coordinator, chiefs, leaders) | `canUpdate` [sdlc.js:51](../../../js/sdlc.js#L51) | Implemented |
| Members: PM or Coordinator for any activity; a chief for their own bureau's activities | `canAssign` [sdlc.js:53](../../../js/sdlc.js#L53) | Implemented |
| QA / UAT follows the version's QA requests: it is *In Progress* from the QA Leader's approval of the latest non-beta FQA (or once a beta has been approved), and *Completed* when that request's RQA05 is issued; a beta never completes it. Production follows deployment (Released = Completed, Failed = Blocked). | `fromQaRequest` [sdlc.js:56-64](../../../js/sdlc.js#L56-L64) | Implemented |

Activity statuses: `Not Started`, `In Progress`, `Completed`, `Delayed`, `Blocked`.

### SDLC Overview

One row per running version: its charter and status, stage, SDLC progress with overdue and "later than approved" counts, and the next due activity (`pages.sdlc`, [sdlc.js:214-231](../../../js/sdlc.js#L214-L231)). **Status: Implemented.**

### Team pages

Business Analyst, Development, Database, Quality Assurance, Security Assurance, Training, Media, Instruction and Deployment use the same team page (`workPage`, [pages.js:1134-1159](../../../js/pages.js#L1134-L1159)):

- **Board** (Tickets and Tasks views), **Task List**, **Documents**, **Project List**, **Label List**, **Timesheet**.
- **Extra tabs:** Development has *Requests* and *Build & Deploy*; Database has *DB Requests*; Quality Assurance has *QA Requests & UAT*.
- **Figures:** waiting for pick-up (picked up on [Assign Teams](backlog-action-plan.md#assign-teams-page)), in progress, overdue (tickets and tasks), done this month.

The team boards are not tied to the SDLC activities (W1). **Status: Implemented; link to activities Missing.**

### Release, handover and sign-off

| Step | Actor | Detail | Status |
|---|---|---|---|
| User instructions, training video, training | Instruction, Media, Training teams | Ticket teams with their own boards, plus SDLC activities 7–9 | Implemented |
| Production deployment | Deployment team | Inside the QA request; see [qa-uat.md](qa-uat.md#production-approval-and-deployment) | Implemented |
| Prepare the sign-off | PM | *Project Sign-off → Add Sign-off* lists the versions ready to close; Work Package suggests the same ones. One sign-off per version (see *The sign-off list* below). | Implemented |
| Review | PM | The review page shows everything about the version | Implemented |
| Fill the sign-off form | PM | The *Sign-off form* tab follows DICT's paper; most of it is filled in from the charter, the timesheets and the release (see below) | Implemented |
| Sign | PM → Deputy Director → Director | Three signatures in order; the PM records management's | Implemented |
| Close the version | System | The Director's signature closes the version | Implemented |
| Record the signed copy | PM | Once Signed Off, *Record signed copy* keeps where the signed paper is on the share drive | Implemented |

```mermaid
flowchart TD
  S(["Version released, or all its tickets Completed"]) --> P0
  subgraph PM["Project Manager"]
    P0["Add Sign-off: pick the version"]
    P1["Prepare sign-off (Draft)"]
    P2["Review: Summary, Tickets & teams, Delivery,<br/>QA & release, Documents, Tasks & risks,<br/>Timesheets, History"]
    P2b["Check the Sign-off form:<br/>correct text, actual dates, people;<br/>tick Document, Scope, Quality, Time"]
    P3["Tick 'I reviewed the open items'<br/>and sign as PM"]
    P4["Print for signature"]
    P5["Record Deputy Director's signature"]
    P6["Record Director's signature"]
    P7["Revise and sign again"]
    P8["Record signed copy (share-drive path)"]
  end
  subgraph SYS["System"]
    G{"Every linked ticket Completed?"}
    X["PM cannot sign; names the open tickets"]
    S1["Waiting for Deputy Director;<br/>form locked, SDLC weights frozen"]
    S2["Waiting for Director"]
    S3["Signed Off; version Closed"]
    S4["Returned (reason)"]
  end
  P0 --> P1 --> P2 --> P2b --> G
  G -->|"No"| X
  G -->|"Yes"| P3 --> S1 --> P4 --> P5 --> S2 --> P6 --> S3 --> E(["Version complete"])
  S1 -->|"returned"| S4
  S2 -->|"returned"| S4
  S4 --> P7 --> P2
  S3 --> P8
```

| Rule | Evidence | Status |
|---|---|---|
| Only a ticket that is not Completed blocks the PM's signature; other open items are listed as notes: no production release, SDLC activities not completed, open QA or DB requests, open tasks, open risks, missing documents | `signoffCheck` [signoff.js:45-70](../../../js/signoff.js#L45-L70) | Implemented |
| Signatures in order; each date not before the previous one; return needs a reason | `signDialog`, `saveSign` [signoff.js:72-111](../../../js/signoff.js#L72-L111) | Implemented |
| The Director's signature closes the version | `SIGN_KINDS.signoffs` [signoff.js:14-20](../../../js/signoff.js#L14-L20) | Implemented |
| One sign-off per version | `problem` [pages.js:865](../../../js/pages.js#L865) | Implemented |
| Review page with nine tabs (Summary, Sign-off form, Tickets & teams, Delivery, QA & release, Documents, Tasks & risks, Timesheets, History); signed copy path | `pages.signoffdetail` [signoff.js:214](../../../js/signoff.js#L214) | Implemented |
| *Print for signature* prints the paper sign-off | `printSignoff` [signoffform.js:211](../../../js/signoffform.js#L211) | Implemented |

Sign-off statuses: `Draft`, `Waiting for Deputy Director`, `Waiting for Director`, `Signed Off`, `Returned` ([signoff.js:31](../../../js/signoff.js#L31)).

### The sign-off list and Add Sign-off

A sign-off is a signed paper, so the list has no record form and no *Edit*. It is changed on its review page (*Edit sign-off form*, the signatures), and the list only adds, reviews and deletes (`SIGNOFF_LIST` [signoff.js:142](../../../js/signoff.js#L142)).

| Part | What it does | Evidence |
|---|---|---|
| Order | Work first: Returned, Draft, Waiting for Deputy Director, Waiting for Director, Signed Off | `SIGNOFF_ORDER` [signoff.js:133](../../../js/signoff.js#L133) |
| Filters | All · With the PM (Draft, Returned) · With management (Waiting …) · Signed off, each with its count | `SIGNOFF_FILTERS`, `signoffList` [signoff.js:134](../../../js/signoff.js#L134), [signoff.js:157](../../../js/signoff.js#L157) |
| Columns | Status with the signature line (*PM ✓ 12 Dec · Deputy … · Director …*) once someone has signed; *Finished*: the actual completion date and days late or early against the plan; the version's tickets and their status; *To note*: open tickets (red), other open items (amber) or *Clear*. The signed copy's path is on the review page, not in the list. | `signChain`, `finishedText` [signoff.js:131-141](../../../js/signoff.js#L131-L141) |
| Add Sign-off | A picker of the versions that have no sign-off and are ready to close: a production release (not a beta) is recorded, or every ticket of the version is Completed. Grouped by project; each row shows its tickets Completed, the release date and the charter. *Prepare sign-off* creates the Draft and opens it. | `signoffReadiness`, `pickSignoffVersion` [signoff.js:165-183](../../../js/signoff.js#L165-L183) |
| Not ready yet | The administrator also sees the started versions that are not ready, under *Not ready yet*, with *Prepare anyway* | `pickSignoffVersion` |
| Signed copy | *Record signed copy* (or *Change signed copy*) on the review page, once the sign-off is Signed Off; the administrator can at any time. A share-drive path. | `signedCopyDialog`, `saveSignedCopy` [signoff.js:185-197](../../../js/signoff.js#L185-L197) |
| Delete | Only a Draft. The administrator can delete any sign-off; the delete is logged. The version goes back to *Add Sign-off*; tickets, tasks and timesheets stay. The confirmation says so, and names the signatures and the signed copy that go with it. | `SIGNOFF_LIST.canDelete`, `deleteMessage` [pages.js:1003](../../../js/pages.js#L1003) |

### The sign-off form (DICT's paper Project Sign-off)

The *Sign-off form* tab and the printout follow DICT's paper *ការស្នើសុំបិទបញ្ចប់គម្រោង / Project Sign-off* (`signoffFormTab` [signoffform.js:156](../../../js/signoffform.js#L156)). The PM corrects it in *Edit sign-off form*, a five-step dialog (`signoffEditDialog` [signoffform.js:171](../../../js/signoffform.js#L171)). Only what differs from the system's suggestion is saved, so the rest keeps following the charter and the records (`saveSignoffForm` [signoffform.js:195](../../../js/signoffform.js#L195)).

| Section of the paper | Where it comes from | Evidence |
|---|---|---|
| Header: sponsor, owner, leader, coordinators | The approved charter; the PM can change it. Project name, code and version come from the project record. | `soPull`, `soValue` [signoffform.js:18-20](../../../js/signoffform.js#L18-L20) |
| Request date | The day the PM signs | `soRequestDate` [signoffform.js:21](../../../js/signoffform.js#L21) |
| Development planned date | The charter's expected start and approved target; the version's dates when there is no charter. Read only. | `soDates` [signoffform.js:54](../../../js/signoffform.js#L54) |
| Development actual date | Start: the earlier of the version's start and the first day anyone logged time on the version. Completion: the day production was released (the deployment team's log line). The PM can override either. | `soWork`, `soReleaseDay` [signoffform.js:28](../../../js/signoffform.js#L28), [signoffform.js:49](../../../js/signoffform.js#L49) |
| Duration | Working days (no weekends or public holidays) and weeks of 5 working days, for both; the page also says how many days early or late | `soDuration` [signoffform.js:68](../../../js/signoffform.js#L68) |
| Objective, scope and exclusions, deliverables | The approved charter; the PM can change them when the delivered scope differs | `SO_TEXT` [signoffform.js:9](../../../js/signoffform.js#L9) |
| Project resource: member, position and role, responsible, SDLC group | The charter's resource, then anyone else who logged time on the version. The PM can add, remove or correct people. Grouped by SDLC group. | `soPullResource` [signoffform.js:72](../../../js/signoffform.js#L72) |
| SDLC weight | Each person's share of the hours logged on the version's tasks in submitted timesheets (In Review, Reviewed or Approved). Not typed. Frozen when the PM signs. | `soWork`, `soHours`, `SIGN_KINDS.signoffs.onPm` [signoffform.js:28](../../../js/signoffform.js#L28), [signoff.js:18](../../../js/signoff.js#L18) |
| Comments: Document, Scope, Quality, Time | The PM ticks them. Until the PM signs, each shows the system's suggestion: no document missing; every ticket Completed; a production release passed QA; completed on or before the planned date. After the PM signs only the ticks show. | `SO_COMMENTS`, `soComments` [signoffform.js:95](../../../js/signoffform.js#L95) |
| Approval | Deputy Director ("I confirm the project is completed and request its closure with the related documents") and Director ("Seen and agreed"). The PM's signature stays in DICT-PMS and is not printed. | `SO_SIGNERS` [signoffform.js:11](../../../js/signoffform.js#L11) |

| Rule | Evidence | Status |
|---|---|---|
| The PM edits the form until they sign; after that only the admin can, and the change is logged | `canEditSignoff` [signoffform.js:23](../../../js/signoffform.js#L23) | Implemented |
| Actual completion cannot be before the actual start | `saveSignoffForm` [signoffform.js:195](../../../js/signoffform.js#L195) | Implemented |
| A version without a charter shows a notice; its text is typed by the PM | `signoffFormTab` | Implemented |

**Sample data** ([pages.js:263](../../../js/pages.js#L263)): one sign-off per status. SO-028 (Draft) is filled in from charter CH-012 and the timesheets, with the comments only suggested. SO-027 is Returned by the Deputy Director with a reason. SO-026 waits for the Deputy Director (Document not ticked: the manual is still being printed). SO-029 waits for the Director (finished one day late, so Time is not ticked). SO-021 is Signed Off. The older versions have no charter, so their form text, people and frozen hours are saved on the sign-off. Approved timesheets for Human Resource System v1.0.0 and ToI e-Filing v1.3.4 give SO-028 and SO-027 their weights ([timesheet.js:24-29](../../../js/timesheet.js#L24-L29)). *Receiving Payment System v1.2* (VER-014) has no sign-off yet: its production release is recorded on FQA03-2026-024 ([workflows.js:54](../../../js/workflows.js#L54)), so it is the one version the PM's *Add Sign-off* offers.

## Observations

- **The SDLC templates and activity list are fixed in code.**
- **The template does not read the initialization's Needs.** The initialization already says whether the database, training, a video and instructions are needed; the PM switches those activities by hand.
- **Ticket teams and SDLC activities are separate** (W1). Only QA / UAT and Production follow other records.
- **The order of activities is guidance**: once an activity is unlocked any status can be chosen.
- **SDLC weights count only timesheet hours.** People with no timesheet on the version's tasks (the PM, coordinators, bureau chiefs) show no weight. The paper's weights may follow another rule; confirm with DICT.
- **The actual completion date needs a recorded production release.** A version closed without one has its date typed by the PM.

## Proposed improvements

1. Make the templates and activities editable in Administration.
2. Drive activity status from the team boards of the version's tickets.
3. Decide whether a change to an approved plan needs new signatures (Q2).

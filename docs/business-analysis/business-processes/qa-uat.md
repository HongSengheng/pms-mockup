# QA / UAT and production deployment

**Menu:** Execution → Quality Assurance (`qa`), tab *QA Requests & UAT* (`qarequest`); Development → *Requests*
**Files:** [js/requests.js](../../../js/requests.js) (signing chain, the ticket's arrival at QA, betas, RQA05 list), [js/requestforms.js](../../../js/requestforms.js) (request dialog, paper forms and their print), [js/rqa05.js](../../../js/rqa05.js) (RQA05 result report and print), [js/workflows.js](../../../js/workflows.js) (`qa` flow, QA tasks, `qaActions`, `qaPage`), [js/tickets.js](../../../js/tickets.js) (the QA card, what a task belongs to), [js/sdlc.js](../../../js/sdlc.js) (`fromQaRequest`)
**API:** none (client-side only)

## Current implementation

QA requests follow DICT's paper forms, which the system fills in and prints ([requests.js:1-14](../../../js/requests.js#L1-L14)):

| Form | What it is |
|---|---|
| **FQA03** (V1.2.1) | QA request: Development asks QA to test a release or a beta build. Sections I System, II Functions to test, III Technical, IV Risk assessment, V Documents. |
| **FQA04** (V1.1.2) | QA request for a small update: only spelling, wording or numbers that do not touch a formula. Sections System, Technical, the tasks and a *change from → to* table. |
| **RQA05** (V1.1.1) | QA result report, completed by QA when the testing closes, printed and signed on paper |

Each request belongs to a ticket and a version. A version can have several FQA requests: its betas, its one final release and the FQA04 small updates. Each gets its own RQA05. The list under *QA Requests & UAT* shows every request with its build, stage and result report (`qaRequestsList`, [requests.js:320](../../../js/requests.js#L320)).

### Who signs a request

Decided on 17 Dec 2026, with the QA side changed on 18 Dec 2026: the route follows the paper forms. DBR001, FQA03 and FQA04 share the requesting side; the receiving side differs (`chainOf`, [requests.js:31-44](../../../js/requests.js#L31-L44)):

| # | Side | Signer | Does | Notes |
|---|---|---|---|---|
| 1 | Requesting (R&DB) | **R&D deputy chief** of the project | Confirm | The deputy chief the R&D Chief assigned to the project. A project with none skips the step. |
| 2 | Requesting | **R&D Chief** | Confirm; sets the priority on QA forms | |
| 3 | Requesting | **Deputy Director** covering Development | Approve or reject, in the system; priority on QA forms | Set in Bureaus & Deputies → Deputy Directors |
| 4 | Requesting | **PM** | Final review: approve to send it to the receiving bureau, or reject | Every cross-bureau request passes the PM, although the DBR001 paper has no PM box. For FQA03 and FQA04 this approval also sends the ticket to the QA board (see below). |
| 5 | Receiving, FQA03 and FQA04 (QAB) | **QA Leader** alone | Receive and review: approve or reject | The approval creates the QA tasks. There is no QA deputy chief or QA Chief step. |
| 5 | Receiving, DBR001 (DMB) | **DB Leader** | Receive | |
| 6 | Receiving, DBR001 | **DB deputy chief** of the project | Agree or disagree | A disagreement needs a comment and **goes on** to the chief, who sees it and decides. Skipped when the project has none. |
| 7 | Receiving, DBR001 | **DB Chief** | Approve or reject | Also sets the priority and assigns the officer and due date |

- A step that names an officer (a deputy chief, the Deputy Director) is signed only by that officer, chosen with *Acting as*. A deputy chief who also leads projects signs with their leader role (`canSignStep`, [requests.js:69](../../../js/requests.js#L69)).
- A **reject** (Deputy Director, PM, QA Leader, DB Chief) needs a comment and returns the request to Development to revise and resubmit. Nothing is closed for good.
- Anyone in the chain can also **return** it with a reason (`reqReturn`, [requests.js:201](../../../js/requests.js#L201)).
- A resubmitted request starts the chain again, with nothing signed (`startChain`, [requests.js:73](../../../js/requests.js#L73)).
- Each signature records who, when, the outcome, the comment and the priority (`saveReqSign`, [requests.js:163](../../../js/requests.js#L163)); the list shows the chain as "R&D Deputy ✓ 12 Dec · R&D Chief … → QA Leader …".
- The printed FQA03 and FQA04 carry the QA Leader on the receiving side; FQA03 also carries the R&D deputy chief and the PM (`printRequest`, [requestforms.js](../../../js/requestforms.js)).
- Saved data is moved to the new route when it loads: a QA request waiting at the QA deputy chief or the QA Chief goes back to the QA Leader, and a QA Chief's decision counts as the QA Leader's (`upgradeRequests`, [requestforms.js](../../../js/requestforms.js)).

### The ticket on the QA board

QA has nothing to do on a ticket until Development sends it an FQA. Decided on 18 Dec 2026:

- **The PM can tick QA in *Assign teams*, but cannot start it.** QA joins as *Waiting* with the note *Starts with an FQA request*. There is no *Start now* and no *Reopen* for QA, in *Assign teams* or in the related teams of *Finalize project initialization* (`assignDialog`, `confirmAssign`, `involveRows`, [tickets.js:217-260](../../../js/tickets.js#L217-L260), [tickets.js:741](../../../js/tickets.js#L741)).
- **The PM's approval of an FQA03 or FQA04 puts the ticket on the QA board.** A Waiting or Done QA team becomes *Open*, and a ticket without QA gets it. The history says which request arrived (`qaArrives`, [requests.js:48](../../../js/requests.js#L48)). The QA Chief then picks it up as on any board.
- **The QA card lists its FQA requests** that the PM approved, for the card's version, each with its review status: *FQA in review · waiting for QA Leader* (amber), *Returned to Development* (red), *FQA approved · UAT started · waiting for testers* (green), then the testing stage. A request opens from its row (`cardRequests`, `fqaReview`, [tickets.js:872-900](../../../js/tickets.js#L872-L900)).
- **Teams after QA only see requests that reached QA.** The QA team's version and projects come from the arrived requests (`qaArrived`, `definedProjects`, [requests.js:46](../../../js/requests.js#L46), [tickets.js:310](../../../js/tickets.js#L310)).
- Saved data where QA was started without an arrived request goes back to Waiting when it loads.

### QA tasks

Decided on 18 Dec 2026: the QA Leader's approval turns the request's items into QA tasks (`syncQaTasks`, [workflows.js:157](../../../js/workflows.js#L157)).

| When | What happens to the task |
|---|---|
| The QA Leader approves the request | One task per item under test, label UAT, titled *Test 〈item〉 · 〈reference〉 · 〈request〉*, due by the request's needed-by date |
| A tester is chosen for the item | The tester becomes the owner |
| A result is recorded (Pass, Fail, Retest Required) | In Progress |
| QA verifies the item as Pass | Done, on the day the RQA05 is issued |
| The request is returned to Development | Tasks nobody started are removed; started ones stay |

- *Start UAT* needs a tester on every item (`qaStartTesting`, [workflows.js:190](../../../js/workflows.js#L190)).
- The task made from an item stays with it: its *Tests* picker is locked.
- **QA can still add tasks by hand** in *Break down* and *Edit tasks*. Each can be put under one item of an approved request, or left as *Other (not a requested item)*, e.g. test data or a regression run (`belongOptions`, `setBelong`, [tickets.js:950-960](../../../js/tickets.js#L950-L960)).
- The request page shows each item's QA tasks with their status and owner (`qaTasksLine`, [workflows.js:156](../../../js/workflows.js#L156)). The task board and the Task List show on each QA task the request and item it tests, or *Other* (`belongChip`, [tickets.js:964](../../../js/tickets.js#L964)).

### Actors

| Step | Business actor | PMS role |
|---|---|---|
| Raise, revise and resubmit | Team Leader or Team Member (Development) | `devlead`, `devmember` |
| Sign the request | See *Who signs a request* | R&D deputy chief, `rdchief`, `deputy`, `pm`, `qalead` |
| Pick up the ticket on the QA board | QA Chief | `qachief` |
| Record a fix and request a retest | Team Leader (Development) | `devlead` |
| Assign testers; add QA tasks; verify results; complete the RQA05 | QA Leader, QA Chief | `qalead`, `qachief` |
| Record Pass / Fail; send for verification | QA Member (tester), QA Leader | `tester`, `qalead` |
| Approve the production release | QA Chief, then the Deputy Director covering QA, then the Director, on the paper RQA05 | outside the system; the PM records it |
| Record the signed RQA05; keep a beta as a test build | Project Manager | `pm` (permission `decide`) |
| Deploy to production | Deployment Member, Deployment Leader | `deploy`, `deplead` |

### Raise a QA request

The Dev Leader or a Dev Member opens *QA request (FQA03)* or *Small update (FQA04)* from Development → Requests, or with *＋ FQA03* / *＋ FQA04* on a Development card that is In Progress, In Review or Done. From a card, the ticket and the card's project version come chosen (`qaRequestButtons`, [tickets.js:891](../../../js/tickets.js#L891); `requestDialog`, [requestforms.js:100](../../../js/requestforms.js#L100)). The dialog is a wizard with the paper's sections (`requestDialog`, `saveRequest`, [requestforms.js:99-216](../../../js/requestforms.js#L99-L216)):

| Step | Field | Rule |
|---|---|---|
| Request | Ticket | One where Development, or one of its project cards, is In Progress, In Review or Done (`REQUEST_FROM`, [requests.js:121](../../../js/requests.js#L121)) |
| | Project / Version | From the ticket's projects |
| | Build (FQA03) | *Release* (the version's whole scope) or *Beta* (part of the scope, tested early); the dialog says which beta number it will be |
| | UAT deployment reference | Required, e.g. IDS-UAT-0412 (Infrastructure Deployment System) |
| | Needed by, not in this build yet (beta), note | Needed-by not in the past |
| System (I) | Code, abbreviation, version, KH and EN names | From the project record, read-only |
| | Type, scope, user types (FQA03) | Required |
| Functions to test (II) | **Features and updates** from the project initialization, each with its reference, commit history and tasks below; then the ticket's other Development tasks one by one; *＋ Add another item* for anything else | At least one. A feature is ticked when all its tasks are Done; a task when it is Done. Each line has *What QA should check*. See below. |
| Technical (III) | Parts to deploy (UI, Mobile, Desktop, API, Microservice, Cron Job) with service name and version; App Store / Play Store review tick; reason | At least one part and a reason |
| Risk assessment (IV), FQA03 | Who assessed it; technical impact low / medium / high; legal impact | Ticks |
| Documents (V), FQA03 | 11 document types, soft and hard copy, comment | Pre-ticked from Document Tracking |
| Changes, FQA04 | Tasks; *change from → to* lines; supporting teams; environment (IWP, EWP, OWP) | At least one change and one environment |

**Features and updates as test items.** Development tasks planned under a feature or update in the project initialization (or put under one in a breakdown) are grouped by it (`featureGroups`, `taskTable`, [requestforms.js:56-87](../../../js/requestforms.js#L56-L87)). The feature is the item QA tests; its reference (e.g. `DICT-WEB-TCM-F1`) is the item ID. The item keeps the feature's type, reference and task IDs. The QA request page and the RQA05 show the tasks under the item, and the printed FQA03 section II lists the feature with its tasks below, the earliest start, the latest end and the developers (`psFunctions`, [requestforms.js:255](../../../js/requestforms.js#L255)). Tasks under no feature stay separate items.

**Print.** Every request prints as its paper form, with the signatures recorded in the system on the paper's boxes (`printRequest`, [requestforms.js:267](../../../js/requestforms.js#L267)).

### Betas and the final release

| Rule | Evidence |
|---|---|
| Betas are numbered per version in the order they are requested: Beta 1, Beta 2 … | `nextBetaNo` [requests.js:273](../../../js/requests.js#L273) |
| A beta cannot be raised once the version's final release request has been sent | `saveRequest` [requestforms.js:162](../../../js/requestforms.js#L162) |
| A version has one final FQA03 release request | `saveRequest` |
| A release request is refused while Development still has open tasks on the ticket; the leader can send it as a beta instead | `saveRequest` |
| Build chips show every build of a version (Projects list, Project Detail, Version Detail) | `buildChips` [requests.js:281](../../../js/requests.js#L281) |
| A tested beta shows the QA / UAT activity *In Progress* but never completes it or leads to production | `fromQaRequest` [sdlc.js](../../../js/sdlc.js) |
| After a beta's RQA05 the PM either records the signed RQA05 (deployed through the normal flow) or keeps it as a test build (no deployment) | `qaKeepBeta` [workflows.js:226](../../../js/workflows.js#L226) |

### End-to-end flow

```mermaid
flowchart TD
  S(["Build deployed to UAT"]) --> L1
  subgraph DV["Development (Dev Leader or Member)"]
    L1["Raise FQA03 (Release / Beta n) or FQA04:<br/>features and tasks to test,<br/>UAT deployment reference"]
    L3["Revise and resubmit"]
    L4["Fix defects, enter new<br/>UAT rollout reference,<br/>request retest"]
  end
  subgraph RQ["Requesting side"]
    C1["R&D deputy chief confirms<br/>(skipped if the project has none)"]
    C2["R&D Chief confirms, priority"]
    C3{"Deputy Director<br/>approves?"}
    C4{"PM final review"}
  end
  subgraph RC["Receiving side (QA)"]
    B1["Ticket on the QA board:<br/>card shows the FQA and its review status"]
    R3{"QA Leader receives,<br/>reviews and approves?"}
    B2["UAT opens;<br/>one QA task per item"]
  end
  subgraph QAT["QA Leader / QA Chief and testers"]
    Q1["Assign a tester per item<br/>(task owner); start UAT"]
    T1["Record Pass or Fail per item<br/>(task In Progress)"]
    Q2{"Verify results"}
    R5["Complete and issue the RQA05<br/>(from the request or the QA card);<br/>UAT closes, tasks Done"]
  end
  subgraph MG["On paper"]
    M1["RQA05 signed: QA Chief →<br/>Deputy Director covering QA → Director"]
  end
  subgraph PM["Project Manager"]
    P3["Record the signed RQA05:<br/>each decision and date, reference"]
    P5["Keep beta as test build"]
  end
  subgraph DP["Deployment team"]
    D1["Deploy to production"]
    D2{"Result"}
    D4["Mark Failed with reason; retry"]
  end
  L1 --> C1 --> C2 --> C3
  C3 -->|"Approve"| C4
  C4 -->|"Approve"| B1 --> R3
  R3 -->|"Approve"| B2 --> Q1 --> T1 --> Q2
  C3 -->|"Reject"| L3
  C4 -->|"Reject"| L3
  R3 -->|"Reject"| L3
  L3 --> C1
  Q2 -->|"Any Fail"| L4 --> T1
  Q2 -->|"All Pass"| R5
  R5 -->|"Beta not deployed"| P5 --> K(["Test build"])
  R5 --> M1 -.->|"PM records it"| P3
  P3 -->|"Not approved (reason)"| X(["UAT closed, not deployed"])
  P3 -->|"Both approved"| D1 --> D2
  D2 -->|"Released"| E(["Released"])
  D2 -->|"Failed"| D4 --> D2
```

### Request states

`step` values (`QA_STAGE`, [requests.js](../../../js/requests.js)), with the transitions in `qaActions` ([workflows.js:265](../../../js/workflows.js#L265)) and `saveReqSign`:

```mermaid
stateDiagram-v2
  [*] --> confirm: Development raises FQA03 / FQA04
  confirm --> confirm: next signer in the chain
  confirm --> returned: returned, or rejected (comment)
  returned --> confirm: Development resubmits (chain starts again)
  confirm --> forwarded: QA Leader approves (UAT opens, QA tasks created)
  forwarded --> testing: QA Leader assigns testers
  testing --> verify: Tester sends results
  verify --> fix: QA Leader verifies, some Fail
  fix --> testing: Dev Leader records fix rollout
  verify --> closed: all Pass, RQA05 issued
  closed --> closed: PM records Not approved, or keeps a beta as test build
  closed --> approved: PM records the signed RQA05 (both approved)
  approved --> deploying: Deployment team starts
  deploying --> released: Mark Released
  deploying --> failed: Mark Failed (reason)
  failed --> deploying: Retry
  released --> [*]
```

While a request is in `confirm`, its status reads *Waiting for* the current signer, with the named officer when there is one (`signWait`).

### The RQA05 result report

**One RQA05 per FQA.** Each FQA03 or FQA04 has its own report, numbered from the request (FQA03-2026-029 → RQA05-2026-029); a version with betas has one RQA05 per beta and one for the final release.

When every item passes, QA completes the RQA05 in a dialog and issuing it closes UAT (`rqa05Dialog`, `saveRqa05`, [rqa05.js:51-121](../../../js/rqa05.js#L51-L121)). The QA Leader or QA Chief issues it from the request page or, decided on 18 Dec 2026, with *Issue RQA05 · 〈request〉* on the ticket's QA card in any column, Done included. Issued from the card, it returns to the board. A QA card in Done also opens each RQA05 already issued for its FQAs (`rqa05Ready`, `rqa05Buttons`, `issueRqa05From`, [tickets.js:882-897](../../../js/tickets.js#L882-L897)).

It follows the paper V1.1.1: the reference letter (the FQA03 number, date and requester), test lead, priority, request type, tested from–to, testing hours, the overall result and grade, the parts deployed, the functions tested; technical and legal risk; 12 documents (adds the Testing Report); transactions total and pass, bugs by Low / Minor / Major / Critical with a pie chart; and each function's tester, result, grade and comment. *Print RQA05* prints it with the signature boxes of the QA Bureau Chief, the Deputy Director in charge and the Director (`printRqa05`, [rqa05.js:122](../../../js/rqa05.js#L122)).

**What the system fills in** (`rqa05Work`, `rqa05Testers`, `rqa05Defaults`, [rqa05.js:24-50](../../../js/rqa05.js#L24-L50)); QA can change any of it:

| Field | Comes from |
|---|---|
| Tested from – to | The first start and the last finish of the request's QA tasks; before any, the QA Leader's approval date |
| Testing hours | Hours logged on those tasks in submitted timesheets |
| Test lead | The first item's tester |
| Transactions and bugs | One transaction per attempt; each failed attempt a Minor bug |
| Grade | Good; Fair when an item needed a retest |
| Functions (IV.2) | Each item with its tester; the print has one block per tester with that tester's dates |

### Business rules shown in the code

| Rule | Evidence | Status |
|---|---|---|
| A request needs at least one item, a UAT deployment reference, a part to deploy and a reason | `saveRequest` [requestforms.js:162-216](../../../js/requestforms.js#L162-L216) | Implemented |
| The chain follows the paper signers; the QA side is the QA Leader alone; a project's deputy chiefs come from Bureaus & Deputies; a bureau or project without one skips the step | `chainOf`, `deputyOf` [requests.js:31](../../../js/requests.js#L31), [admin.js:71](../../../js/admin.js#L71) | Implemented |
| QA starts only from an FQA the PM approved; the PM cannot start QA by hand | `qaArrives`, `confirmAssign` [requests.js:48](../../../js/requests.js#L48), [tickets.js:241](../../../js/tickets.js#L241) | Implemented |
| The QA Leader's approval makes one QA task per item; the task follows the item's tester, result and verification | `syncQaTasks` [workflows.js:157](../../../js/workflows.js#L157) | Implemented |
| A hand-made QA task is put under a requested item or is Other | `belongOptions`, `setBelong` [tickets.js:950](../../../js/tickets.js#L950) | Implemented |
| UAT starts only when every item has a tester | `qaStartTesting` [workflows.js:190](../../../js/workflows.js#L190) | Implemented |
| Disagree and reject need a comment; a deputy chief's disagreement goes on to the chief, whose dialog shows it | `reqSignDialog`, `saveReqSign` [requests.js:128-172](../../../js/requests.js#L128-L172) | Implemented |
| A rejection returns the request to Development; resubmitting starts the chain again | `saveReqSign`, `startChain` | Implemented |
| Testers come from the QA team's active leaders and members | `qaActions` [workflows.js:265](../../../js/workflows.js#L265) | Implemented |
| A failed item needs a remark or defect reference | `qaResult` [workflows.js:195](../../../js/workflows.js#L195) | Implemented |
| Results go for verification only when every item has Pass or Fail | `qaSendForVerification` [workflows.js:203](../../../js/workflows.js#L203) | Implemented |
| Verified Pass items are not retested; each verification adds an attempt (#1 Fail, #2 Pass …) | `qaVerify` [workflows.js:207](../../../js/workflows.js#L207) | Implemented |
| A retest needs a new UAT rollout reference; failed items become *Retest Required* | `qaRetest` [workflows.js:218](../../../js/workflows.js#L218) | Implemented |
| Unverified results are visible only to QA roles; others see *Pending Verification* | `qaPage` [workflows.js:310](../../../js/workflows.js#L310) | Implemented |
| Production approval for FQA03 and FQA04 is the paper RQA05. The PM records the Deputy Director's and the Director's decisions with the dates they signed (not in the future, not before the RQA05 was issued, Director not before the Deputy Director) and a reference. A Deputy Director who does not approve stops it before the Director; *Not approved* needs the reason written on the RQA05. | `qaDecide` [workflows.js:236](../../../js/workflows.js#L236) | Implemented |
| A failed deployment needs a reason | `qaDeployFail` [workflows.js:258](../../../js/workflows.js#L258) | Implemented |
| Every step goes to the request's log and the ticket's history | `qaMove`, `reqLog` | Implemented |
| The request drives the version's QA / UAT and Production Deployment activities. UAT opens when the QA Leader approves the FQA and closes when the RQA05 is issued (decided 18 Dec 2026) | `fromQaRequest` [sdlc.js:56-66](../../../js/sdlc.js#L56-L66) | Implemented |
| The current step shows in the Work Package of the signer (the named officer for deputy steps) | [myturn.js](../../../js/myturn.js) | Implemented |

### Defects

| Need | What exists | Status |
|---|---|---|
| Defect reporting | A remark or defect reference typed on a failed item; bug counts on the RQA05 | Partial |
| Defect resolution | The Dev Leader records a fix rollout for all failed items at once | Partial |
| Retesting | Implemented as above | Implemented |
| Defect register (ID, severity, owner, status) | — | Missing |

### Production approval and deployment

| Step | Detail | Status |
|---|---|---|
| UAT closed | RQA05 issued; "waiting for production approval" (release) or "deploy it or keep it as a test build" (beta) | Implemented |
| Management approval | The paper RQA05 is signed by the QA Chief, the Deputy Director covering QA and the Director; the PM records it | Implemented |
| Official approval document | The PM attaches a file after approval; only the file name is kept | Partial |
| Deploy, release, fail, retry | Deployment Member or Leader | Implemented |
| Telegram approval detection | *Future enhancement* in System Settings → Integrations | Missing |

### Acceptance

There is no separate business-user acceptance step. UAT closes when the QA Leader verifies that all items pass. Project acceptance is the sign-off described in [sdlc-workflow.md](sdlc-workflow.md#release-handover-and-sign-off).

## Observations

- **Signing happens in the system up to the QA Leader (the DB Chief for DBR001); production approval stays on paper** and is recorded by the PM.
- **The QA Chief no longer signs FQA03 or FQA04 in the system.** The QA Chief picks up the ticket on the QA board, can assign testers and issue the RQA05, and signs the RQA05 on paper.
- **The approval document is optional and can be attached after deployment has started.**
- **Production deployment runs inside the QA request**; the Deployment menu is the Deployment team's own board (N2).
- **Commit history is sample data.** The references link features to commits, but GitLab is not connected.

## Proposed improvements

1. Add a defect register linked to failed items, with severity, owner and status.
2. Require the approval document before deployment starts, if the department wants it on file first.
3. Add a business-user acceptance step if UAT acceptance should be separate from QA verification.
4. Read the commits for each feature reference from GitLab.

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

Decided on 19 Dec 2026 (replacing the 17 and 18 Dec routes). FQA03 and FQA04 share one route; DBR001 has its own ([development-integration.md](development-integration.md#db-requests-dbr001)) (`chainOf`, [requests.js:31](../../../js/requests.js#L31)):

| # | Side | Signer | Does | Notes |
|---|---|---|---|---|
| 1 | Requesting (R&DB) | **R&D deputy chief** of the project | Confirm; on FQA03 also ticks the **documents this release must provide** | The deputy chief the R&D Chief assigned to the project. A project with none skips the step, and the R&D Chief ticks the documents instead. |
| 2 | Requesting | **PM** | Review: approve to pass it on, or reject | |
| 3 | Requesting | **R&D Chief** | Confirm; sets the priority | |
| 4 | Requesting | **Deputy Director** covering Development | Approve or reject, in the system; priority | Set in Bureaus & Deputies → Deputy Directors. The approval sends the ticket to the QA board (see below). |
| 5 | Receiving (QAB) | **QA Leader** alone | Review: approve or reject | The approval opens UAT and creates the QA tasks. There is no QA deputy chief or QA Chief step. |

- **A QA Leader's rejection goes back to the PM, not to Development** (`qaBackToPm`, [requests.js:233](../../../js/requests.js#L233)). The rejection needs a comment. The PM's step opens again with the QA Leader's reason, and the PM chooses:
  - **Send back to the QA Leader**: straight back, with no new signatures from the R&D Chief or the Deputy Director;
  - **Return to Development** (comment required): Development revises and resubmits, and the route starts again.
  The QA Leader's *Return* also goes to the PM (*Return to the PM*). The PM's Work Package says *Rejected by the QA Leader: send back to QA or return to Development*.
- Any other **reject** (PM, R&D Chief, Deputy Director) needs a comment and returns the request to Development. Anyone before the QA Leader can also **return** it with a reason (`reqReturn`, [requests.js:247](../../../js/requests.js#L247)). Nothing is closed for good.
- A step that names an officer (a deputy chief, the Deputy Director) is signed only by that officer, chosen with *Acting as*. A deputy chief who also leads projects signs with their leader role (`canSignStep`, [requests.js:76](../../../js/requests.js#L76)).
- A resubmitted request starts the chain again, with nothing signed (`startChain`, [requests.js:80](../../../js/requests.js#L80)).
- Each signature records who, when, the outcome, the comment and the priority (`saveReqSign`, [requests.js:178](../../../js/requests.js#L178)); the list shows the chain as "R&D Deputy ✓ 12 Dec · PM ✓ … → QA Leader …".
- The printed FQA03 carries the R&D deputy chief, the R&D Chief and the Deputy Director in its sections VII–VIIII; the QA Leader's review is added as a system signature (`printFqa03`, [requestforms.js](../../../js/requestforms.js)).
- Saved data is moved to the new order when it loads: a request still on the requesting side waits for the first step in the new order that has not signed (`upgradeRequests`, [requestforms.js:383](../../../js/requestforms.js#L383)).

### Documents the release must provide (FQA03)

Decided on 19 Dec 2026. The FQA03's section V lists 11 documents. Which of them a release must provide is decided on the request, and checked in Document Tracking ([project-management.md](project-management.md#document-tracking)):

1. **The R&D deputy chief ticks them** when confirming the FQA03 (the R&D Chief when the project has no deputy chief), from the 10 FQA03 document types without *Other*. The ticks start from what Development listed in section V; when nothing is listed, from the kind of change: a new system or new features need the full set (the Project Charter only when the version has one, the Legal Document only when listed), a bug fix the SRD and the System Flow Chart. At least one is required (`reqDocStep`, `defaultRequiredDocs`, [requests.js:231](../../../js/requests.js#L231), [requestforms.js:451](../../../js/requestforms.js#L451)). Each box shows the document's status in Document Tracking.
2. **Once the QA Leader approves the FQA03**, its required documents appear in *Document Tracking → Required for FQA*, each checked against Document Tracking: Collected, Soft copy only, Missing or Not required (`qaDocsDue`, `fqaDocsPanel`, [requestforms.js:459-500](../../../js/requestforms.js#L459-L500)).
3. **The PM collects the missing ones.** While any is missing, the PM's Work Package shows *Collect N missing documents for 〈version〉* with the list, until the request is released (`myTurnItems`, [myturn.js](../../../js/myturn.js)).

The request page shows *Required documents* with each status and who ticked them (`paperPanel`, [requestforms.js:235](../../../js/requestforms.js#L235)). FQA03 requests already past that step when the change loaded got the usual set for their kind of change. FQA04 has no documents section.

### The ticket on the QA board

QA has nothing to do on a ticket until Development sends it an FQA. Decided on 18 Dec 2026:

- **The PM can tick QA in *Assign teams*, but cannot start it.** QA joins as *Waiting* with the note *Starts with an FQA request*. There is no *Start now* and no *Reopen* for QA, in *Assign teams* or in the related teams of *Finalize project initialization* (`assignDialog`, `confirmAssign`, `involveRows`, [tickets.js:217-260](../../../js/tickets.js#L217-L260), [tickets.js:741](../../../js/tickets.js#L741)).
- **The Deputy Director's approval of an FQA03 or FQA04 puts the ticket on the QA board** (the PM's until 19 Dec 2026). A Waiting or Done QA team becomes *Open*, and a ticket without QA gets it. The history says which request arrived (`qaArrives`, [requests.js:55](../../../js/requests.js#L55)). The QA Chief then picks it up on *Initiation & Planning → Assign Teams* ([backlog-action-plan.md](backlog-action-plan.md#assign-teams-page)).
- **The QA card lists its FQA requests** that the Deputy Director approved, for the card's version, each with its review status: *FQA in review · waiting for QA Leader* (amber), *Returned to Development* (red), *FQA approved · UAT started · waiting for testers* (green), then the testing stage. A request opens from its row (`cardRequests`, `fqaReview`, [tickets.js:872-900](../../../js/tickets.js#L872-L900)).
- **Teams after QA only see requests that reached QA.** The QA team's version and projects come from the arrived requests (`qaArrived`, `definedProjects`, [requests.js:53](../../../js/requests.js#L53), [tickets.js:310](../../../js/tickets.js#L310)).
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
| Sign the request | See *Who signs a request* | R&D deputy chief, `pm`, `rdchief`, `deputy`, `qalead` |
| Tick the documents the release must provide (FQA03) | R&D deputy chief, or the R&D Chief when the project has none | deputy chief, `rdchief` |
| Collect missing documents | Project Manager | `pm` (Document Tracking → Required for FQA) |
| Pick up the ticket on the QA board | QA Chief | `qachief` |
| Record a fix and request a retest | Team Leader (Development) | `devlead` |
| Assign testers; add QA tasks; verify results; complete the RQA05 | QA Leader, QA Chief | `qalead`, `qachief` |
| Record Pass / Fail; send for verification | QA Member (tester), QA Leader | `tester`, `qalead` |
| Record the UAT decision | Project Manager, from the users' or business owner's decision | `pm` (permission `decide`) |
| Approve the release for production | Project Manager | `pm` |
| Final approval for production | Director, on paper | outside the system; the PM records it |
| Keep a beta as a test build | Project Manager | `pm` (permission `decide`) |
| Deploy to production | Deployment Member, Deployment Leader | `deploy`, `deplead` |

### Raise a QA request

The Dev Leader or a Dev Member opens *＋ FQA03 release or beta* or *＋ FQA04 small update* in Development → Requests ([development-integration.md](development-integration.md#development--requests)), or with *＋ FQA03* / *＋ FQA04* on a Development card that is In Progress, In Review or Done. From a card, the ticket and the card's project version come chosen (`qaRequestButtons`, [tickets.js:891](../../../js/tickets.js#L891); `requestDialog`, [requestforms.js:100](../../../js/requestforms.js#L100)). The dialog is a wizard with the paper's sections (`requestDialog`, `saveRequest`, [requestforms.js:99-216](../../../js/requestforms.js#L99-L216)):

| Step | Field | Rule |
|---|---|---|
| Request | Ticket | One where Development, or one of its project cards, is In Progress, In Review or Done (`REQUEST_FROM`, [requests.js:121](../../../js/requests.js#L121)) |
| | Project / Version | From the ticket's projects |
| | Build (FQA03) | *Release* (the version's whole scope) or *Beta* (part of the scope, tested early); the dialog says which beta number it will be |
| | UAT deployment reference | Required, e.g. IDS-UAT-0412 (Infrastructure Deployment System) |
| | Needed by, not in this build yet (beta), note | Needed-by not in the past. *Not in this build yet* starts with the functions that are not done |
| System (I) | Code, abbreviation, version, KH and EN names | From the project record, read-only |
| | Type, scope, user types (FQA03) | Required |
| Functions to test (II) | **Features and updates** from the project initialization, each with its reference, commit history and tasks below; then the ticket's other Development tasks one by one; *＋ Add another item* for anything else | At least one. Only finished work: a feature or update when all its tasks are Done, a task when it is Done. The rest is greyed out with its progress and cannot be ticked. Each ticked line has *What QA should check*. See below. |
| Technical (III) | Parts to deploy (UI, Mobile, Desktop, API, Microservice, Cron Job) with service name and version; App Store / Play Store review tick; reason | At least one part and a reason |
| Risk assessment (IV), FQA03 | Who assessed it; technical impact low / medium / high; legal impact | Ticks |
| Documents (V), FQA03 | 11 document types, soft and hard copy, comment | Pre-ticked from Document Tracking |
| Changes, FQA04 | Tasks; *change from → to* lines; supporting teams; environment (IWP, EWP, OWP) | At least one change and one environment |

**Features and updates as test items.** Development tasks planned under a feature or update in the project initialization (or put under one in a breakdown) are grouped by it (`featureGroups`, `taskTable`, [requestforms.js:56-87](../../../js/requestforms.js#L56-L87)). The feature is the item QA tests; its reference (e.g. `DICT-WEB-TCM-F1`) is the item ID. The item keeps the feature's type, reference and task IDs. The QA request page and the RQA05 show the tasks under the item, and the printed FQA03 section II lists the feature with its tasks below, the earliest start, the latest end and the developers (`psFunctions`, [requestforms.js:255](../../../js/requestforms.js#L255)). Tasks under no feature stay separate items.

**Only finished functions go to QA** (decided 19 Dec 2026; `groupDone`, `taskTable`, [requestforms.js:89-140](../../../js/requestforms.js#L89-L140)). For a beta, an FQA04 and the final release alike, a feature or update can be ticked only when every one of its tasks is Done, and a task only when it is Done. Unfinished ones show *Not done yet · n of m tasks done* and have no box for QA. Saving checks again and refuses unfinished work: *Only finished work can go to QA. Not done yet: … Untick it, or finish its tasks first.* Items typed with *＋ Add another item* are not checked. The final release still also needs every Development task on the ticket Done.

**Updating a task from the dialog.** Each unfinished task has a status select for whoever may move it on the board: its owner, the Dev Leader or the chief (`reqTaskStatus`, [requestforms.js:96](../../../js/requestforms.js#L96)). A change counts as a move on the board (ticket history, audit log). When the last task of a feature becomes Done, its box unlocks and is ticked, *What QA should check* appears and it leaves *Not in this build yet*. A *Development board* link in the dialog closes it, after a warning that nothing typed is saved, and opens the board (`reqGoBoard`).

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
| After a beta's RQA05 the PM either takes it through production approval (deployed through the normal flow) or keeps it as a test build (no deployment) | `qaKeepBeta` [workflows.js:231](../../../js/workflows.js#L231) |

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
    C1["R&D deputy chief confirms,<br/>ticks required documents<br/>(skipped if the project has none)"]
    C4{"PM reviews"}
    C2["R&D Chief confirms, priority<br/>(ticks the documents if no deputy)"]
    C3{"Deputy Director<br/>approves?"}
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
  subgraph PM["Project Manager"]
    P0{"PM: on reject,<br/>send back or return?"}
    P1{"UAT decision<br/>(users accept?)"}
    P2{"PM approves<br/>for production?"}
    P3{"Director approves<br/>(paper, PM records)?"}
    P5["Keep beta as test build"]
    DOC["Collect missing<br/>required documents"]
  end
  subgraph DP["Deployment team"]
    D1["Deploy to production"]
    D2{"Result"}
    D4["Mark Failed with reason; retry"]
  end
  L1 --> C1 --> C4
  C4 -->|"Approve"| C2 --> C3
  C3 -->|"Approve"| B1 --> R3
  R3 -->|"Approve"| B2 --> Q1 --> T1 --> Q2
  B2 -.-> DOC
  C3 -->|"Reject"| L3
  C4 -->|"Reject"| L3
  R3 -->|"Reject (comment)"| P0
  P0 -->|"Send back"| R3
  P0 -->|"Return"| L3
  L3 --> C1
  Q2 -->|"Any Fail"| L4 --> T1
  Q2 -->|"All Pass"| R5
  R5 -->|"Beta not deployed"| P5 --> K(["Test build"])
  R5 --> P1
  P1 -->|"Accepted"| P2
  P2 -->|"Approved"| P3
  P1 -->|"Not accepted (reason)"| X(["UAT closed, not deployed"])
  P2 -->|"Not approved (reason)"| X
  P3 -->|"Not approved (reason)"| X
  P3 -->|"Approved"| D1 --> D2
  D2 -->|"Released"| E(["Released"])
  D2 -->|"Failed"| D4 --> D2
```

### Request states

`step` values (`QA_STAGE`, [requests.js](../../../js/requests.js)), with the transitions in `qaActions` ([workflows.js:265](../../../js/workflows.js#L265)) and `saveReqSign`:

```mermaid
stateDiagram-v2
  [*] --> confirm: Development raises FQA03 / FQA04
  confirm --> confirm: next signer in the chain
  confirm --> returned: returned, or rejected (comment) before the QA Leader
  confirm --> confirm: QA Leader rejects, back to the PM (send back or return)
  returned --> confirm: Development resubmits (chain starts again)
  confirm --> forwarded: QA Leader approves (UAT opens, QA tasks created)
  forwarded --> testing: QA Leader assigns testers
  testing --> verify: Tester sends results
  verify --> fix: QA Leader verifies, some Fail
  fix --> testing: Dev Leader records fix rollout
  verify --> closed: all Pass, RQA05 issued
  closed --> closed: UAT decision, then PM approval; a no stops it; or a beta kept as test build
  closed --> approved: Director approves (PM records it)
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
| The FQA route is R&D deputy chief → PM → R&D Chief → Deputy Director → QA Leader alone; a project's deputy chiefs come from Bureaus & Deputies; a project without one skips the step | `chainOf`, `deputyOf` [requests.js:31](../../../js/requests.js#L31), [admin.js:71](../../../js/admin.js#L71) | Implemented |
| QA starts only from an FQA the Deputy Director approved; the PM cannot start QA by hand | `qaArrives`, `confirmAssign` [requests.js:55](../../../js/requests.js#L55), [tickets.js:241](../../../js/tickets.js#L241) | Implemented |
| A QA Leader's rejection goes back to the PM, who sends it back to the QA Leader or returns it to Development | `qaBackToPm`, `saveReqSign` [requests.js:178-245](../../../js/requests.js#L178-L245) | Implemented |
| On FQA03 the R&D deputy chief (or the R&D Chief) ticks at least one required document; after the QA Leader's approval the missing ones show in Required for FQA and the PM's Work Package | `reqDocStep`, `qaDocsDue`, `fqaDocsPanel` | Implemented |
| The QA Leader's approval makes one QA task per item; the task follows the item's tester, result and verification | `syncQaTasks` [workflows.js:157](../../../js/workflows.js#L157) | Implemented |
| A hand-made QA task is put under a requested item or is Other | `belongOptions`, `setBelong` [tickets.js:950](../../../js/tickets.js#L950) | Implemented |
| UAT starts only when every item has a tester | `qaStartTesting` [workflows.js:190](../../../js/workflows.js#L190) | Implemented |
| Disagree and reject need a comment; a deputy chief's disagreement goes on to the chief, whose dialog shows it | `reqSignDialog`, `saveReqSign` [requests.js:128-172](../../../js/requests.js#L128-L172) | Implemented |
| A rejection before the QA Leader returns the request to Development; resubmitting starts the chain again | `saveReqSign`, `startChain` | Implemented |
| Testers come from the QA team's active leaders and members | `qaActions` [workflows.js:265](../../../js/workflows.js#L265) | Implemented |
| A failed item needs a remark or defect reference | `qaResult` [workflows.js:195](../../../js/workflows.js#L195) | Implemented |
| Results go for verification only when every item has Pass or Fail | `qaSendForVerification` [workflows.js:203](../../../js/workflows.js#L203) | Implemented |
| Verified Pass items are not retested; each verification adds an attempt (#1 Fail, #2 Pass …) | `qaVerify` [workflows.js:207](../../../js/workflows.js#L207) | Implemented |
| A retest needs a new UAT rollout reference; failed items become *Retest Required* | `qaRetest` [workflows.js:218](../../../js/workflows.js#L218) | Implemented |
| Unverified results are visible only to QA roles; others see *Pending Verification* | `qaPage` [workflows.js:310](../../../js/workflows.js#L310) | Implemented |
| Production approval (decided 19 Dec 2026) comes after the RQA05 in three steps the PM records in order: the **UAT decision** (Accepted / Not accepted, who decided, date), the **PM's approval** for production (only the PM), then the **Director's approval**, signed on paper. Dates are not in the future, not before the RQA05 and not before the previous step. A *no* at any step needs a reason and stops the release; it goes to deployment only when all three say yes. The Deputy Director has no part in it. | `PROD_STAGES`, `qaDecide`, `qaDecisionForm` [workflows.js:243-300](../../../js/workflows.js#L243-L300) | Implemented |
| A failed deployment needs a reason | `qaDeployFail` [workflows.js:301](../../../js/workflows.js#L301) | Implemented |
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
| UAT closed | RQA05 issued; the status reads *Pending UAT decision* (release), or the beta can be kept as a test build | Implemented |
| UAT decision | The PM records whether the users accepted the UAT, who decided (default *Business owner*) and when | Implemented |
| PM approval | The PM approves the release for production, or says why not | Implemented |
| Director approval | Signed on paper; the PM records the decision and the date. My Turn and *Approvals & Signatures* show which step is waiting. Decisions recorded the old way (Deputy Director, then Director) were converted to the three steps. | Implemented |
| Official approval document | The PM attaches a file after approval; only the file name is kept | Partial |
| Deploy, release, fail, retry | Deployment Member or Leader | Implemented |
| Telegram approval detection | *Future enhancement* in System Settings → Integrations | Missing |

### Acceptance

There is no separate business-user acceptance step. UAT closes when the QA Leader verifies that all items pass. Project acceptance is the sign-off described in [sdlc-workflow.md](sdlc-workflow.md#release-handover-and-sign-off).

## Observations

- **Signing happens in the system up to the QA Leader (the DB Chief for DBR001).** Production approval is the UAT decision, the PM's approval and the Director's paper approval, all recorded by the PM.
- **The QA Chief no longer signs FQA03 or FQA04 in the system.** The QA Chief picks up the ticket on the QA board, can assign testers and issue the RQA05, and signs the RQA05 on paper as the bureau chief who checked it.
- **The approval document is optional and can be attached after deployment has started.**
- **Production deployment runs inside the QA request**; the Deployment menu is the Deployment team's own board (N2).
- **Commit history is sample data.** The references link features to commits, but GitLab is not connected.

## Proposed improvements

1. Add a defect register linked to failed items, with severity, owner and status.
2. Require the approval document before deployment starts, if the department wants it on file first.
3. Add a business-user acceptance step if UAT acceptance should be separate from QA verification.
4. Read the commits for each feature reference from GitLab.

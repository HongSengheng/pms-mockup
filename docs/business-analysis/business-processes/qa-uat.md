# QA / UAT and production deployment

**Menu:** Execution → Quality Assurance (`qa`), tab *QA Requests & UAT* (`qarequest`); Development → *Requests*
**Files:** [js/requests.js](../../../js/requests.js) (raising FQA03 / FQA04, betas, RQA05), [js/workflows.js](../../../js/workflows.js) (`qa` flow, `qaActions`, `qaPage`), [js/sdlc.js](../../../js/sdlc.js) (`fromQaRequest`)
**API:** none (client-side only)

## Current implementation

QA requests follow DICT's paper forms, which the system replaces ([requests.js:1-12](../../../js/requests.js#L1-L12)):

| Form | What it is |
|---|---|
| **FQA03** | QA request: Development asks QA to test a release or a beta build |
| **FQA04** | QA request for a small update (spelling, labels); same flow as FQA03 |
| **RQA05** | QA result report, produced when QA closes the testing |

Each request belongs to a ticket and a version. The list under *QA Requests & UAT* shows every request with its build, stage and result report (`qaRequestsList`, [requests.js:300-305](../../../js/requests.js#L300-L305)).

Before QA sees a request, it is confirmed by the **Dev Leader**, then the **R&D Chief**, then the **PM** (decided 16 Dec 2026). A request the Dev Leader raises counts as confirmed by the leader and starts at the R&D Chief. Any of the three can return it with a comment; the resubmitted request starts the confirmations again (`CONFIRMERS`, `startConfirms` [requests.js:19-33](../../../js/requests.js#L19-L33), `qaConfirm`, `qaReturn` [workflows.js:88-101](../../../js/workflows.js#L88-L101)).

### Actors

| Step | Business actor | PMS role |
|---|---|---|
| Raise, resubmit | Team Leader or Team Member (Development) | `devlead`, `devmember` |
| Record a fix and request a retest | Team Leader (Development) | `devlead` |
| Confirm the request, or return it with a comment | Dev Leader, then R&D Chief | `devlead`, then `rdchief` |
| Confirm the request and forward it to QA, or return it; record management's production decision; attach the approval document; keep a beta as a test build | Project Manager | `pm` (decision: permission `decide`) |
| Assign testers; verify results | QA Leader, QA Chief | `qalead`, `qachief` |
| Record Pass / Fail; send for verification | QA Member (tester), QA Leader | `tester`, `qalead` |
| Approve the production release | Director / Deputy Director / management meeting | outside the system (announced on Telegram); the PM records it |
| Deploy to production | Deployment Member, Deployment Leader | `deploy`, `deplead` |

### Raise a QA request

The Dev Leader or a Dev Member opens *QA request (FQA03)* or *Small update (FQA04)* from Development → Requests (`requestDialog`, `saveRequest`, [requests.js:61-143](../../../js/requests.js#L61-L143)):

| Field | Rule |
|---|---|
| Ticket | One where Development is In Progress, In Review or Done |
| Project / Version | From the ticket's projects |
| Build | *Release* (the version's whole scope) or *Beta* (part of the scope, tested early). The dialog says which beta number it will be. |
| Scope to test | The ticket's Development tasks, each with a tick and "What QA should check". Done tasks are ticked; typing a description ticks the task. *＋ Add another item* adds a line that is not a task. At least one item. |
| Not in this build yet | For a beta: what is still missing |
| UAT deployment reference | Required, e.g. IDS-UAT-0412 (Infrastructure Deployment System) |
| Needed by, note | Optional; needed-by not in the past |

### Betas and the final release

| Rule | Evidence |
|---|---|
| Betas are numbered per version in the order they are requested: Beta 1, Beta 2 … | `nextBetaNo` [requests.js:253](../../../js/requests.js#L253) |
| A beta cannot be raised once the version's final release request has been sent | `saveRequest` [requests.js:126](../../../js/requests.js#L126) |
| A version has one final FQA03 release request | [requests.js:127](../../../js/requests.js#L127) |
| A release request is refused while Development still has open tasks on the ticket; the leader can send it as a beta instead | [requests.js:128](../../../js/requests.js#L128) |
| Build chips show every build of a version (Projects list, Project Detail, Version Detail) | `buildChips` [requests.js:261](../../../js/requests.js#L261) |
| A tested beta shows the QA / UAT activity *In Progress* but never completes it or leads to production | `fromQaRequest` [sdlc.js:55-63](../../../js/sdlc.js#L55-L63) |
| After a beta's RQA05 the PM either records management's approval (deployed through the normal flow) or keeps it as a test build (no deployment) | `qaKeepBeta` [workflows.js:133-139](../../../js/workflows.js#L133-L139) |

### End-to-end flow

```mermaid
flowchart TD
  S(["Build deployed to UAT"]) --> L1
  subgraph TL["Development (Dev Leader or Member)"]
    L1["Raise FQA03 (Release / Beta n)<br/>or FQA04: scope from tasks,<br/>UAT deployment reference"]
    L3["Revise and resubmit"]
    L4["Fix defects, enter new<br/>UAT rollout reference,<br/>request retest"]
  end
  subgraph CF["Dev Leader, then R&D Chief"]
    C1{"Confirm request"}
  end
  subgraph PM["Project Manager"]
    P1{"Confirm request"}
    P2["Return with comment<br/>(required)"]
    P3["Record decision: Approved / Not approved,<br/>by whom, date, reference"]
    P4["Attach official approval document"]
    P5["Keep beta as test build"]
  end
  subgraph QAC["QA Leader / QA Chief"]
    Q1["Assign a tester per item<br/>(QA team officers); start UAT"]
    Q2{"Verify results"}
  end
  subgraph TS["QA Member (tester)"]
    T1["Record Pass or Fail per item<br/>(Fail needs a remark or defect ref)"]
    T2["Send for verification<br/>(every item needs a result)"]
  end
  subgraph SYS["System"]
    R5["UAT closed; RQA05 issued"]
  end
  subgraph MG["Management (outside the system)"]
    M1["Approve production release<br/>(announced on Telegram)"]
  end
  subgraph DP["Deployment team"]
    D1["Start production deployment"]
    D2{"Deployment result"}
    D3["Mark Failed with reason"]
    D4["Retry deployment"]
  end
  L1 --> C1
  C1 -->|"Confirm"| P1
  C1 -->|"Return"| P2
  P1 -->|"Confirm and forward to QA"| Q1
  P1 -->|"Return"| P2 --> L3 --> C1
  Q1 --> T1 --> T2 --> Q2
  Q2 -->|"Any Fail"| L4 --> T1
  Q2 -->|"All Pass"| R5
  R5 -->|"Beta not deployed"| P5 --> K(["Test build"])
  R5 --> M1
  M1 -.->|"PM records it"| P3
  P3 -->|"Not approved (reason)"| R5
  P3 -->|"Approved"| D1
  P3 -.-> P4
  D1 --> D2
  D2 -->|"Released"| E(["Released"])
  D2 -->|"Failed"| D3 --> D4 --> D2
```

### Request states

`step` values ([workflows.js:46](../../../js/workflows.js#L46)), with the transitions in `qaActions` ([workflows.js:164-211](../../../js/workflows.js#L164-L211)):

```mermaid
stateDiagram-v2
  [*] --> leader: Dev Member raises FQA03 / FQA04
  [*] --> chief: Dev Leader raises it
  leader --> chief: Dev Leader confirms
  chief --> review: R&D Chief confirms
  leader --> returned: returned (comment)
  chief --> returned: returned (comment)
  review --> returned: PM returns (comment)
  returned --> leader: Dev Member resubmits
  returned --> chief: Dev Leader resubmits
  review --> forwarded: PM confirms and forwards to QA
  forwarded --> testing: QA Leader assigns testers
  testing --> verify: Tester sends results
  verify --> fix: QA Leader verifies, some Fail
  fix --> testing: Dev Leader records fix rollout
  verify --> closed: QA Leader verifies, all Pass (RQA05)
  closed --> closed: PM records Not approved, or keeps a beta as test build
  closed --> approved: PM records management approval
  approved --> deploying: Deployment team starts
  deploying --> released: Mark Released
  deploying --> failed: Mark Failed (reason)
  failed --> deploying: Retry
  released --> [*]
```

The stage bar groups these states as: FQA03 / FQA04, Dev Leader, R&D Chief, PM, UAT Testing, QA Verification, UAT Closed · RQA05, Mgmt Approval, Production. A beta kept as a test build stops at UAT Closed ([workflows.js:216-217](../../../js/workflows.js#L216-L217)).

### Business rules shown in the code

| Rule | Evidence | Status |
|---|---|---|
| A request needs at least one item and a UAT deployment reference | `saveRequest` [requests.js:122-123](../../../js/requests.js#L122-L123), `qaSubmit` [workflows.js:78-86](../../../js/workflows.js#L78-L86) | Implemented |
| Dev Leader → R&D Chief → PM confirm the request before QA gets it; the leader's own request skips the leader step; each confirmation is stamped with who and when | `startConfirms`, `stampConfirm` [requests.js:29-33](../../../js/requests.js#L29-L33), `qaConfirm` [workflows.js:88-94](../../../js/workflows.js#L88-L94) | Implemented |
| Returning a request needs a comment; the return says who returned it | `qaReturn` [workflows.js:95-101](../../../js/workflows.js#L95-L101) | Implemented |
| Testers come from the QA team's active leaders and members | [workflows.js:182](../../../js/workflows.js#L182) | Implemented |
| A failed item needs a remark or defect reference | `qaResult` [workflows.js:102-109](../../../js/workflows.js#L102-L109) | Implemented |
| Results go for verification only when every item has Pass or Fail | `qaSendForVerification` [workflows.js:110-113](../../../js/workflows.js#L110-L113) | Implemented |
| Verified Pass items are not retested; each verification adds an attempt (#1 Fail, #2 Pass …) | `qaVerify` [workflows.js:114-124](../../../js/workflows.js#L114-L124) | Implemented |
| All Pass issues the RQA05 result report with each item's tester, attempts and result | `makeRqa05`, `rqa05Panel` [requests.js:308-322](../../../js/requests.js#L308-L322) | Implemented |
| A retest needs a new UAT rollout reference; failed items become *Retest Required* | `qaRetest` [workflows.js:125-131](../../../js/workflows.js#L125-L131) | Implemented |
| Unverified results are visible only to QA roles; others see *Pending Verification* | `qaPage` [workflows.js:222](../../../js/workflows.js#L222) | Implemented |
| Management's production decision is recorded by the PM: outcome, who decided, date (not in the future), reference; a reason when not approved | `qaDecide` [workflows.js:141-149](../../../js/workflows.js#L141-L149) | Implemented |
| A failed deployment needs a reason | `qaDeployFail` [workflows.js:157-162](../../../js/workflows.js#L157-L162) | Implemented |
| Every step goes to the request's log and the ticket's history | `qaMove` [workflows.js:72-77](../../../js/workflows.js#L72-L77) | Implemented |
| The request drives the version's QA / UAT and Production Deployment activities | `fromQaRequest` [sdlc.js:55-63](../../../js/sdlc.js#L55-L63) | Implemented |
| The current step shows in the responsible role's Work Package | `QA_TURN` [pages.js:1167-1173](../../../js/pages.js#L1167-L1173), [myturn.js](../../../js/myturn.js) | Implemented |

### Defects

| Need | What exists | Status |
|---|---|---|
| Defect reporting | A remark or defect reference typed on a failed item | Partial |
| Defect resolution | The Dev Leader records a fix rollout for all failed items at once | Partial |
| Retesting | Implemented as above | Implemented |
| Defect register (ID, severity, owner, status) | — | Missing |

### Production approval and deployment

| Step | Detail | Status |
|---|---|---|
| UAT closed | RQA05 issued; "waiting for management's production approval" (release) or "deploy it or keep it as a test build" (beta) | Implemented |
| Management approval | Recorded by the PM with who decided, the decision date and a Telegram / DT reference | Implemented |
| Official approval document | The PM attaches a file after approval; only the file name is kept | Partial |
| Deploy, release, fail, retry | Deployment Member or Leader | Implemented |
| Telegram approval detection | *Future enhancement* in System Settings → Integrations | Missing |

### Acceptance

There is no separate business-user acceptance step. UAT closes when the QA Leader verifies that all items pass. Project acceptance is the three-signature sign-off described in [sdlc-workflow.md](sdlc-workflow.md#release-handover-and-sign-off).

## Observations

- **FQA04 follows the full flow, including management's production approval.** Whether a small update needs that approval is open (Q3 in [overall-business-lifecycle.md](../overall-business-lifecycle.md#open-questions)).
- **Production approval is a single recorded decision**, not three signatures (Q1).
- **The approval document is optional and can be attached after deployment has started.**
- **Production deployment runs inside the QA request**; the Deployment menu is the Deployment team's own board (N2).

## Proposed improvements

1. Add a defect register linked to failed items, with severity, owner and status.
2. Require the approval document before deployment starts, if the department wants it on file first.
3. Add a business-user acceptance step if UAT acceptance should be separate from QA verification.
4. Settle Q1 and Q3 and adjust the approval step.

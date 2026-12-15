# QA / UAT and production deployment

**Menu:** Execution → Quality Assurance (`qa`), tab *QA Requests & UAT* (`qarequest`); Development → *Requests*
**Files:** [js/requests.js](../../../js/requests.js) (raising FQA03 / FQA04, betas, RQA05), [js/workflows.js](../../../js/workflows.js) (`qa` flow, `qaActions`, `qaPage`), [js/sdlc.js](../../../js/sdlc.js) (`fromQaRequest`)
**API:** none (client-side only)

## Current implementation

QA requests follow DICT's paper forms, which the system replaces ([requests.js:1-9](../../../js/requests.js#L1-L9)):

| Form | What it is |
|---|---|
| **FQA03** | QA request: the Dev Leader asks QA to test a release or a beta build |
| **FQA04** | QA request for a small update (spelling, labels); same flow as FQA03 |
| **RQA05** | QA result report, produced when QA closes the testing |

Each request belongs to a ticket and a version. The list under *QA Requests & UAT* shows every request with its build, stage and result report (`qaRequestsList`, [requests.js:259-265](../../../js/requests.js#L259-L265)).

### Actors

| Step | Business actor | PMS role |
|---|---|---|
| Raise, resubmit; record a fix and request a retest | Team Leader (Development) | `devlead` |
| Review the request (forward or return); record management's production decision; attach the approval document; keep a beta as a test build | Project Manager | `pm` (decision: permission `decide`) |
| Assign testers; verify results | QA Leader, QA Chief | `qalead`, `qachief` |
| Record Pass / Fail; send for verification | QA Member (tester), QA Leader | `tester`, `qalead` |
| Approve the production release | Director / Deputy Director / management meeting | outside the system (announced on Telegram); the PM records it |
| Deploy to production | Deployment Member, Deployment Leader | `deploy`, `deplead` |

### Raise a QA request

The Dev Leader opens *New FQA03* or *New FQA04* from Development → Requests (`requestDialog`, `saveRequest`, [requests.js:39-113](../../../js/requests.js#L39-L113)):

| Field | Rule |
|---|---|
| Ticket | One where Development is In Progress, In Review or Done |
| Project / Version | From the ticket's projects |
| Build | *Release* (the version's whole scope) or *Beta* (part of the scope, tested early). The dialog says which beta number it will be. |
| Scope to test | The ticket's Development tasks, each with a tick and "What QA should check". Completed tasks are ticked; typing a description ticks the task. *＋ Add another item* adds a line that is not a task. At least one item. |
| Not in this build yet | For a beta: what is still missing |
| UAT deployment reference | Required, e.g. IDS-UAT-0412 (Infrastructure Deployment System) |
| Needed by, note | Optional; needed-by not in the past |

### Betas and the final release

| Rule | Evidence |
|---|---|
| Betas are numbered per version in the order they are requested: Beta 1, Beta 2 … | `nextBetaNo` [requests.js:212](../../../js/requests.js#L212) |
| A beta cannot be raised once the version's final release request has been sent | `saveRequest` [requests.js:100](../../../js/requests.js#L100) |
| A version has one final FQA03 release request | [requests.js:101](../../../js/requests.js#L101) |
| A release request is refused while Development still has open tasks on the ticket; the leader can send it as a beta instead | [requests.js:102](../../../js/requests.js#L102) |
| Build chips show every build of a version (Projects list, Project Detail, Version Detail) | `buildChips` [requests.js:220](../../../js/requests.js#L220) |
| A tested beta shows the QA / UAT activity *In Progress* but never completes it or leads to production | `fromQaRequest` [sdlc.js:55-63](../../../js/sdlc.js#L55-L63) |
| After a beta's RQA05 the PM either records management's approval (deployed through the normal flow) or keeps it as a test build (no deployment) | `qaKeepBeta` [workflows.js:122-128](../../../js/workflows.js#L122-L128) |

### End-to-end flow

```mermaid
flowchart TD
  S(["Build deployed to UAT"]) --> L1
  subgraph TL["Dev Leader"]
    L1["Raise FQA03 (Release / Beta n)<br/>or FQA04: scope from tasks,<br/>UAT deployment reference"]
    L3["Revise and resubmit"]
    L4["Fix defects, enter new<br/>UAT rollout reference,<br/>request retest"]
  end
  subgraph PM["Project Manager"]
    P1{"Review request"}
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
  L1 --> P1
  P1 -->|"Forward to QA"| Q1
  P1 -->|"Return"| P2 --> L3 --> P1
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

`step` values ([workflows.js:45](../../../js/workflows.js#L45)), with the transitions in `qaActions` ([workflows.js:153-197](../../../js/workflows.js#L153-L197)):

```mermaid
stateDiagram-v2
  [*] --> review: Dev Leader raises FQA03 / FQA04
  review --> returned: PM returns (comment)
  returned --> review: Dev Leader resubmits
  review --> forwarded: PM forwards to QA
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

The stage bar groups these states as: FQA03 / FQA04, PM Review, UAT Testing, QA Verification, UAT Closed · RQA05, Mgmt Approval, Production. A beta kept as a test build stops at UAT Closed ([workflows.js:201-202](../../../js/workflows.js#L201-L202)).

### Business rules shown in the code

| Rule | Evidence | Status |
|---|---|---|
| A request needs at least one item and a UAT deployment reference | `saveRequest` [requests.js:96-97](../../../js/requests.js#L96-L97), `qaSubmit` [workflows.js:77-84](../../../js/workflows.js#L77-L84) | Implemented |
| Returning a request needs a comment | `qaReturn` [workflows.js:85-90](../../../js/workflows.js#L85-L90) | Implemented |
| Testers come from the QA team's active leaders and members | [workflows.js:166-168](../../../js/workflows.js#L166-L168) | Implemented |
| A failed item needs a remark or defect reference | `qaResult` [workflows.js:91-98](../../../js/workflows.js#L91-L98) | Implemented |
| Results go for verification only when every item has Pass or Fail | `qaSendForVerification` [workflows.js:99-102](../../../js/workflows.js#L99-L102) | Implemented |
| Verified Pass items are not retested; each verification adds an attempt (#1 Fail, #2 Pass …) | `qaVerify` [workflows.js:103-113](../../../js/workflows.js#L103-L113) | Implemented |
| All Pass issues the RQA05 result report with each item's tester, attempts and result | `makeRqa05`, `rqa05Panel` [requests.js:267-281](../../../js/requests.js#L267-L281) | Implemented |
| A retest needs a new UAT rollout reference; failed items become *Retest Required* | `qaRetest` [workflows.js:114-120](../../../js/workflows.js#L114-L120) | Implemented |
| Unverified results are visible only to QA roles; others see *Pending Verification* | `qaPage` [workflows.js:207](../../../js/workflows.js#L207) | Implemented |
| Management's production decision is recorded by the PM: outcome, who decided, date (not in the future), reference; a reason when not approved | `qaDecide` [workflows.js:130-138](../../../js/workflows.js#L130-L138) | Implemented |
| A failed deployment needs a reason | `qaDeployFail` [workflows.js:146-151](../../../js/workflows.js#L146-L151) | Implemented |
| Every step goes to the request's log and the ticket's history | `qaMove` [workflows.js:71-76](../../../js/workflows.js#L71-L76) | Implemented |
| The request drives the version's QA / UAT and Production Deployment activities | `fromQaRequest` [sdlc.js:55-63](../../../js/sdlc.js#L55-L63) | Implemented |
| The current step shows in the responsible role's Work Package | `QA_TURN` [pages.js:1167-1172](../../../js/pages.js#L1167-L1172), [myturn.js](../../../js/myturn.js) | Implemented |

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

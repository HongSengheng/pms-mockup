# QA / UAT and production deployment

**Menu:** Execution → Quality Assurance (`qa`), tab *QA Request & UAT* (`qarequest`)
**Files:** [js/workflows.js](../../../js/workflows.js) (`qa` state and handlers, `qaActions`, `qaPage` [workflows.js:44-181](../../../js/workflows.js#L44-L181))
**API:** none (client-side only)

## Current implementation

The screen runs one QA request, **QA-REQ-2026-001 for ABC v1.0.0**, with three items: F-001 User Login, F-002 User Profile, T-015 Export Report ([workflows.js:45-54](../../../js/workflows.js#L45-L54)). There is no way to create another request. Within that request, the full flow from UAT rollout to production release works, and every step is written to the request's audit history.

### Actors

| Step | Business actor | View-as role |
|---|---|---|
| Submit, resubmit, fix and request retest | Team Leader | `devlead` |
| Review the request; record management approval; upload the approval document | Project Manager | `pm` |
| Assign testers; verify results | Chief (QA) | `qalead` |
| Record Pass / Fail; send for verification | Team Member (QA tester) | `tester` |
| Grant production approval | IT Director / Management | outside the system (Telegram) |
| Deploy to production | Team Member (ITIB deployment) | `deploy` |

### End-to-end flow

```mermaid
flowchart TD
  S(["DEV rollout done;<br/>build deployed to UAT"]) --> L1
  subgraph TL["Team Leader"]
    L1["Select items in scope<br/>and enter UAT deployment reference"]
    L2["Submit to PM Team"]
    L3["Revise and resubmit"]
    L4["Fix defects, enter new<br/>UAT rollout reference,<br/>request retest"]
  end
  subgraph PM["Project Manager"]
    P1{"Review request"}
    P2["Return with comment<br/>(required)"]
    P3["Record Management Approved<br/>with Telegram reference"]
    P4["Upload official approval document"]
  end
  subgraph QAC["Chief (QA)"]
    Q1["Assign testers per item;<br/>start UAT"]
    Q2{"Verify results"}
  end
  subgraph TS["Team Member (QA tester)"]
    T1["Record Pass or Fail per item<br/>(Fail needs a remark or defect ref)"]
    T2["Send for verification<br/>(every item needs a result)"]
  end
  subgraph MG["IT Director / Management"]
    M1["Approve production release<br/>(announced on Telegram)"]
  end
  subgraph DP["Team Member (ITIB deployment)"]
    D1["Start production deployment"]
    D2{"Deployment result"}
    D3["Mark Failed with reason"]
    D4["Retry deployment"]
  end
  L1 --> L2 --> P1
  P1 -->|"Forward to QA"| Q1
  P1 -->|"Return"| P2 --> L3 --> L2
  Q1 --> T1 --> T2 --> Q2
  Q2 -->|"Any Fail"| L4 --> T1
  Q2 -->|"All Pass: UAT closed,<br/>production task sent to ITIB"| M1
  M1 -.->|"PM records it"| P3 --> D1
  P3 -.-> P4
  D1 --> D2
  D2 -->|"Released"| E(["Released"])
  D2 -->|"Failed"| D3 --> D4 --> D2
```

### Request states

`qa.step` values ([workflows.js:46](../../../js/workflows.js#L46)), with the transitions in `qaActions` ([workflows.js:122-155](../../../js/workflows.js#L122-L155)):

```mermaid
stateDiagram-v2
  [*] --> draft
  draft --> review: Team Leader submits
  review --> returned: PM returns (comment)
  returned --> review: Team Leader resubmits
  review --> forwarded: PM forwards to QA
  forwarded --> testing: QA Chief assigns testers
  testing --> verify: Tester sends results
  verify --> fix: QA Chief verifies, some Fail
  fix --> testing: Team Leader records fix rollout
  verify --> closed: QA Chief verifies, all Pass
  closed --> approved: PM records management approval
  approved --> deploying: ITIB starts deployment
  deploying --> released: ITIB marks Released
  deploying --> failed: ITIB marks Failed (reason)
  failed --> deploying: ITIB retries
  released --> [*]
```

The stage bar on the screen groups these states as: QA Request, PM Review, UAT Testing, QA Verification, UAT Closed, Mgmt Approval, Production ([workflows.js:158-159](../../../js/workflows.js#L158-L159)).

### Business rules shown in the code

| Rule | Evidence | Status |
|---|---|---|
| A request needs at least one item and a UAT deployment reference | `qaSubmit` [workflows.js:62-69](../../../js/workflows.js#L62-L69) | Implemented |
| Returning a request needs a comment | `qaReturn` [workflows.js:70-75](../../../js/workflows.js#L70-L75) | Implemented |
| A failed item needs a remark or defect reference | `qaResult` [workflows.js:76-83](../../../js/workflows.js#L76-L83) | Implemented |
| Results go for verification only when every item has Pass or Fail | `qaSendForVerification` [workflows.js:84-87](../../../js/workflows.js#L84-L87) | Implemented |
| Verified Pass items are not retested; each verification adds an attempt (#1 Fail, #2 Pass…) | `qaVerify` [workflows.js:88-97](../../../js/workflows.js#L88-L97) | Implemented |
| A retest needs a new UAT rollout reference; failed items become *Retest Required* | `qaRetest` [workflows.js:98-104](../../../js/workflows.js#L98-L104) | Implemented |
| Unverified results are visible only to QA roles; others see *Pending Verification* | `qaSide` [workflows.js:163-166](../../../js/workflows.js#L163-L166) | Implemented |
| Management grants approval; the PM only records it | [workflows.js:145](../../../js/workflows.js#L145) | Implemented (record only) |
| A failed deployment needs a reason | `qaDeployFail` [workflows.js:115-120](../../../js/workflows.js#L115-L120) | Implemented |
| The request's state drives the SDLC QA / UAT and Production activities for ABC v1.0.0 | `fromQaRequest` [sdlc.js:49-54](../../../js/sdlc.js#L49-L54) | Partial |
| The current step shows in the responsible role's *Waiting on you* | `QA_TURN` [pages.js:409-414](../../../js/pages.js#L409-L414) | Implemented |

### Defects

| Need | What exists | Status |
|---|---|---|
| Defect reporting | A remark or defect reference typed on a failed item | Partial |
| Defect resolution | The Team Leader records a fix rollout for all failed items at once | Partial |
| Retesting | Implemented as above | Implemented |
| Defect register (ID, severity, owner, status) | — | Missing |

### Production approval and deployment

| Step | Detail | Status |
|---|---|---|
| UAT closed | "Production task sent to ITIB, pending management approval" | Implemented |
| Management approval | Recorded by the PM, with an optional Telegram reference | Partial |
| Official approval document | The PM uploads a file; only the file name is kept ([workflows.js:109-114](../../../js/workflows.js#L109-L114)) | Partial |
| Deploy, release, fail, retry | ITIB deployment team | Implemented |
| Telegram approval detection | Listed as *Future enhancement* in integration health | Missing |

### Acceptance

There is no separate user acceptance sign-off step for business users. UAT closes when the QA Chief verifies that all items pass. Project acceptance is the sign-off record described in [sdlc-workflow.md](sdlc-workflow.md#release-handover-and-sign-off).

## Observations

- **There is one hardcoded request for one version.** A Team Leader cannot start a QA request for any other version.
- **The tester list is fixed** (QA Tester A, QA Tester B) and does not come from QAB officer accounts ([workflows.js:136](../../../js/workflows.js#L136)).
- **The IT Director has no step in the system** for production approval.
- **The Deployment page under Release & Handover is not connected to this flow** (N4).
- **The QA team's ticket assignments (from the Action Plan) and this QA request are not linked.**
- **The approval document can be uploaded after deployment has started.** It is not required before deployment.

## Proposed improvements

1. Let the Team Leader create a QA request for any version, and pick items from the version's tasks.
2. Take testers from QAB officer accounts.
3. Add a defect register linked to failed items, with severity, owner and status.
4. Give the IT Director an Approve action for production release, and require the approval document before deployment starts.
5. Add a business-user acceptance step if UAT acceptance should be separate from QA verification.
6. Move production deployment to the Deployment page, or link the two.

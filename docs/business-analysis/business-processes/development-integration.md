# Development and integration

**Menu:** Execution → Development (`dev`), tabs *Board*, *Requests*, *Build & Deploy* (`jenkins`); Execution → Database (`db`), tab *DB Requests*
**Files:** [js/tickets.js](../../../js/tickets.js) (Development ticket flow), [js/requests.js](../../../js/requests.js) (DBR001, request list), [js/workflows.js](../../../js/workflows.js) (`jenkinsPage`, `runBuild`), [js/admin.js](../../../js/admin.js) (integration health)
**API:** none. GitLab and Jenkins are not called. Build results are simulated.

## Current implementation

### Development team work

Development is the only team that waits for project initialization (`TEAMS.Development.init`). The wait is per project card: a ticket with several projects has one card per project crew, and each card waits only for the initialization that covers its project (see [backlog-action-plan.md](backlog-action-plan.md#one-card-per-project)). Like the other teams it ends with a review by the Dev Leader or the R&D Chief. *Break down* and *Add tasks* open only after the finalize, since every task belongs to one of the initialization's features or updates; a task left unpicked is *Other* (decided 18 Dec 2026). Done on the Development board means the project is ready to request QA; the card carries *＋ FQA03* and *＋ FQA04* from In Progress on, since betas are requested before Done.

```mermaid
flowchart TD
  S(["PM starts Development on a ticket"]) --> C1
  subgraph CH["R&D Chief"]
    C1["Pick up: choose leader (required)<br/>and members"]
  end
  subgraph TL["Dev Leader"]
    L1["Draft project initialization<br/>(features and updates, timeline)"]
    L2["Complete review"]
    R1["Raise DBR001 / FQA03 / FQA04<br/>(members too); confirm members' requests"]
    B1["Build & Deploy to DEV"]
  end
  subgraph PM["Project Manager"]
    P1{"Finalize?"}
  end
  subgraph TM["Dev Members"]
    M1["Break down (each task under a feature<br/>or update, else Other), start work<br/>per project card, update task %"]
    M2["Send for review"]
  end
  C1 --> L1 --> P1
  P1 -->|"Return"| L1
  P1 -->|"Finalize"| M1 --> M2 --> L2 --> E(["Development Done"])
  M1 -.-> R1
  M1 -.-> B1
```

**Status: Implemented.** See [backlog-action-plan.md](backlog-action-plan.md#5-the-team-works-the-ticket-on-its-board) and [project-management.md](project-management.md#project-initialization).

### DB requests (DBR001)

Development (the Dev Leader or a Dev Member) uses DBR001 V1.9 for all DB work: create or update the data structure, run a script, fix data, or create a database or user. Its route was decided on 19 Dec 2026 and differs from the QA forms (`chainOf`, [requests.js:31](../../../js/requests.js#L31)):

| # | Side | Signer | Does |
|---|---|---|---|
| — | Requesting | **Developer** (Dev Leader or Dev Member) | Raises it |
| 1 | Requesting | **R&D Chief** | Confirm |
| 2 | Requesting | **PM** | Approve to send it to the DB team, or reject |
| 3 | Receiving (DMB) | **DB officer**: any DB Member or the DB Leader | Review and receive, signed by name |
| 4 | Receiving | **DB deputy chief** of the project | Agree or disagree; a disagreement needs a comment and goes on to the chief. Skipped when the project has none. |
| 5 | Receiving | **DB Chief** | Approve with a priority (Normal, Urgent, Emergency) and assign the officer and due date, or reject |

There is no R&D deputy chief, Deputy Director or DB Leader step on DBR001. The DB Chief's officer list starts on the officer who received it. A rejection (PM, DB Chief) or a return sends it back to Development. Saved requests moved over when they loaded: one waiting for the R&D deputy chief now waits for the R&D Chief, one waiting for the Deputy Director for the PM, and a Deputy Director's rejection counts as the PM's (`upgradeRequests`, [requestforms.js:383](../../../js/requestforms.js#L383)). The printed DBR001 is unchanged: the officer, deputy chief and chief boxes on page 2.

```mermaid
flowchart TD
  S(["Ticket with Development in progress,<br/>in review or done"]) --> L1
  subgraph DV["Development (Dev Leader or Member)"]
    L1["New DBR001: ticket, version, request<br/>(create / update structure, run script, data fix,<br/>create database or user), environment,<br/>subject, reason, references, script, needed by"]
    L2["Revise and resubmit"]
    L3["Cancel"]
  end
  subgraph RQ["Requesting side"]
    F1["R&D Chief confirms"]
    F2{"PM: approve or reject"}
  end
  subgraph DB["DB side"]
    R1["DB officer reviews and receives"]
    R2["DB deputy chief agrees or disagrees<br/>(goes on to the chief either way)"]
    C1{"DB Chief: priority,<br/>approve and assign, or reject"}
    D1["Assigned officer records<br/>the result and the date"]
  end
  L1 --> F1 --> F2
  F2 -->|"Approve"| R1 --> R2 --> C1
  F2 -->|"Reject"| L2
  C1 -->|"Approve: officer, due date"| D1 --> E(["Done"])
  C1 -->|"Reject"| L2
  L2 --> F1
  L1 -.-> L3 --> X(["Cancelled"])
```

| Rule | Evidence | Status |
|---|---|---|
| Request types: Create new structure, Update structure, Run script, Data fix, Create database or user, Other; environments DEV, UAT, Production | `DB_REQUEST_TYPES` [requestforms.js:24](../../../js/requestforms.js#L24), `ENVIRONMENTS` [requests.js:17](../../../js/requests.js#L17) | Implemented |
| Raised only for tickets where Development is In Progress, In Review or Done | `requestTickets` [requests.js:99](../../../js/requests.js#L99) | Implemented |
| Needed-by date cannot be in the past; subject and reason are required | `saveRequest` [requestforms.js:162](../../../js/requestforms.js#L162) | Implemented |
| Signed in turn: R&D Chief → PM → DB officer → DB deputy chief → DB Chief; a project without a DB deputy chief skips that step; reject or return sends it back to Development | `chainOf`, `saveReqSign`, `reqReturn` [requests.js:31-260](../../../js/requests.js#L31-L260) | Implemented |
| The DB officer signs by name; the DB Chief's approval needs the officer and due date (starting on the officer who received it); the officer, the DB Leader or the Chief records the result | `saveReqSign`, `reqSignDialog`, `dbDone` | Implemented |
| Statuses: Waiting for (each signer, with the named deputy), Assigned, Returned, Done, Cancelled; late when past the due date | `signWait`, `dbTone` | Implemented |
| Printed as the paper DBR001: requester and system on page 1, the DB side on page 2, with the recorded signatures | `printRequest` [requestforms.js:267](../../../js/requestforms.js#L267) | Implemented |
| Each step is written to the ticket's history and the audit log | `reqLog`, `logAdmin` | Implemented |
| Open DB requests show in Work Package (Requests) and as a note on the sign-off review | [myturn.js](../../../js/myturn.js), `signoffCheck` [signoff.js](../../../js/signoff.js) | Implemented |

Sample requests cover each case: one waiting at each signer, the DB deputy chief disagreeing, rejections by the DB Chief and by the PM, assigned, done and cancelled.

Development → *Requests* lists what Development has asked the DB team and QA for (`devRequestsTab`, [requests.js:278](../../../js/requests.js#L278)).

### Jenkins build and DEV deployment

```mermaid
flowchart TD
  S(["Code ready for DEV"]) --> L1
  subgraph TL["Dev Leader"]
    L1["Open Development → Build & Deploy"]
    L2["Choose version v1.0.0 / v1.0.1<br/>and branch or tag"]
    L3["Environment: DEV (fixed)"]
    L4["Choose simulated result<br/>(mockup only)"]
    L5["Build & Deploy"]
  end
  subgraph SYS["System (simulated Jenkins)"]
    R{"Result"}
    A["Build Success,<br/>DEV deploy Success"]
    B["Build Success,<br/>DEV deploy Failed"]
    C["Build Failed,<br/>DEV deploy Not Attempted"]
    H["Add row to Execution history<br/>and the Jenkins report"]
  end
  L1 --> L2 --> L3 --> L4 --> L5 --> R
  R --> A --> H
  R --> B --> H
  R --> C --> H
  H --> N{"DEV deploy succeeded?"}
  N -->|"Yes"| Q(["Raise a QA request<br/>(qa-uat.md)"])
  N -->|"No"| L2
```

| Element | Evidence | Status |
|---|---|---|
| Repository "hrs-backend" (Human Resource System), already linked | Page heading [workflows.js:237](../../../js/workflows.js#L237) | UI Only |
| Version list (v1.0.0, v1.0.1) and branch list (release/1.0.0, develop, tag v1.0.0) | Fixed options [workflows.js:238](../../../js/workflows.js#L238) | UI Only |
| Build & Deploy action, Dev Leader only | `only("devlead", …)` [workflows.js:32](../../../js/workflows.js#L32) | Partial (simulated) |
| Execution history, also shown in the *Jenkins Build & DEV* report | `builds`, `runBuild` [workflows.js:302-307](../../../js/workflows.js#L302-L307) | Implemented (local) |
| Build feeds the DEV Rollout activity or the QA request | — | Missing |

### GitLab

| Element | Evidence | Status |
|---|---|---|
| Officers are registered with their GitLab email; "GitLab signs users in; the account role and team decide the PMS role" | `officersPage` [admin.js:166](../../../js/admin.js#L166) | UI Only (no sign-in) |
| **Feature references for commits.** Each feature or update in a project initialization gets a reference: project code, F or U, and a number that runs per project (`DICT-WEB-TCM-F1`, `DICT-WEB-TCM-U3`). Developers start each commit message with it. The initialization view and the QA request show the commits that name it: count, latest commit, and the list on open. | `featRef`, `gitCommits`, `commitHistory` [initform.js:192-211](../../../js/initform.js#L192-L211) | Partial (commits are sample data for TCMS v1.8) |
| GitLab and Jenkins integration settings (Enabled / Disabled) | `settingsForm` [pages.js:1391](../../../js/pages.js#L1391) | UI Only (not read anywhere) |
| Integration health: GitLab and Jenkins *Connected*; Telegram approval detection *Future enhancement* | System Settings → Integrations | UI Only |
| *GitLab Activity* report: commits, branches, open MRs, pending review per repository | `REPORTS` [workflows.js](../../../js/workflows.js) | UI Only (labelled sample data) |
| Link a project or version to a repository and branches | — | Missing |

## Observations

- **Jenkins works for one project**, with fixed versions and branches.
- **A successful DEV deploy does not update the DEV Rollout activity**, and the QA request asks for its own UAT deployment reference from the Infrastructure Deployment System.
- **The integration settings do not switch anything off** (W3).

## Proposed improvements

1. Link each project to its GitLab repository, and each version to a release branch or tag.
2. Make Build & Deploy available for every version with a linked repository.
3. Feed the GitLab report and each feature's commit history from repository data.
4. Let a successful DEV deploy update the DEV Rollout activity, and offer it as the starting point for a QA request.

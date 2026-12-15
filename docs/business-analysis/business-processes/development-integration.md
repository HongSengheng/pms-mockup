# Development and integration

**Menu:** Execution → Development (`dev`), tabs *Board*, *Requests*, *Build & Deploy* (`jenkins`); Execution → Database (`db`), tab *DB Requests*
**Files:** [js/tickets.js](../../../js/tickets.js) (Development ticket flow), [js/requests.js](../../../js/requests.js) (DBR001, request list), [js/workflows.js](../../../js/workflows.js) (`jenkinsPage`, `runBuild`), [js/admin.js](../../../js/admin.js) (integration health)
**API:** none. GitLab and Jenkins are not called. Build results are simulated.

## Current implementation

### Development team work

Development is the only team that waits for project initialization (`TEAMS.Development.init`, [tickets.js:9](../../../js/tickets.js#L9)). Like the other teams it ends with a review by the Dev Leader or the R&D Chief.

```mermaid
flowchart TD
  S(["PM starts Development on a ticket"]) --> C1
  subgraph CH["R&D Chief"]
    C1["Pick up: choose leader (required)<br/>and members"]
  end
  subgraph TL["Dev Leader"]
    L1["Draft project initialization"]
    L2["Complete review"]
    R1["Raise DBR001 / FQA03 / FQA04"]
    B1["Build & Deploy to DEV"]
  end
  subgraph PM["Project Manager"]
    P1{"Finalize?"}
  end
  subgraph TM["Dev Members"]
    M1["Break down, start work,<br/>update task %"]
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

The Dev Leader asks the DB team for a change script, a script run or other database work. The request goes straight to the DB Chief; the PM only follows it ([requests.js:1-3](../../../js/requests.js#L1-L3)).

```mermaid
flowchart TD
  S(["Ticket with Development in progress,<br/>in review or done"]) --> L1
  subgraph TL["Dev Leader"]
    L1["New DBR001: ticket, version, request type,<br/>environment, what to do, script path, needed by"]
    L2["Revise and resubmit"]
    L3["Cancel"]
  end
  subgraph DC["DB Chief"]
    C1["Assign an officer and a due date"]
    C2["Return with reason"]
  end
  subgraph DM["DB Chief, Leader or Member"]
    D1["Record the result and the date"]
  end
  subgraph SYS["System"]
    S1["DBR001-yyyy-nnn Submitted<br/>Ticket history entry"]
  end
  L1 --> S1 --> C1 --> D1 --> E(["Done"])
  S1 --> C2 --> L2 --> S1
  S1 -.-> L3 --> X(["Cancelled"])
```

| Rule | Evidence | Status |
|---|---|---|
| Request types: Change script, Run script, Data fix, Create database or user, Other; environments DEV, UAT, Production | [requests.js:12-13](../../../js/requests.js#L12-L13) | Implemented |
| Raised only for tickets where Development is In Progress, In Review or Done | `requestTickets` [requests.js:29](../../../js/requests.js#L29) | Implemented |
| Needed-by date cannot be in the past; "what to do" is required | `saveRequest` [requests.js:79-91](../../../js/requests.js#L79-L91) | Implemented |
| Assign (DB Chief), return with reason (DB Chief), record result (DB Chief, Leader, Member), cancel (Dev Leader) | [requests.js:122-171](../../../js/requests.js#L122-L171) | Implemented |
| Statuses: Submitted, Assigned, Returned, Done, Cancelled | `DBR_TONE` [requests.js:173](../../../js/requests.js#L173) | Implemented |
| Each step is written to the ticket's history and the audit log | `addHistory`, `logAdmin` | Implemented |
| Open DB requests show in Work Package (Requests) and as a note on the sign-off review | [myturn.js](../../../js/myturn.js), `signoffCheck` [signoff.js:57-58](../../../js/signoff.js#L57-L58) | Implemented |

Development → *Requests* lists what Development has asked the DB team and QA for (`devRequestsTab`, [requests.js:240-248](../../../js/requests.js#L240-L248)).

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
| Build & Deploy action, Dev Leader only | `only("devlead", …)` [workflows.js:238](../../../js/workflows.js#L238) | Partial (simulated) |
| Execution history, also shown in the *Jenkins Build & DEV* report | `builds`, `runBuild` [workflows.js:230-235](../../../js/workflows.js#L230-L235) | Implemented (local) |
| Build feeds the DEV Rollout activity or the QA request | — | Missing |

### GitLab

| Element | Evidence | Status |
|---|---|---|
| Officers are registered with their GitLab email; "GitLab signs users in; the account role and team decide the PMS role" | `officersPage` [admin.js:82-97](../../../js/admin.js#L82-L97) | UI Only (no sign-in) |
| GitLab and Jenkins integration settings (Enabled / Disabled) | `settingsForm` [pages.js:1218-1222](../../../js/pages.js#L1218-L1222) | UI Only (not read anywhere) |
| Integration health: GitLab and Jenkins *Connected*; Telegram approval detection *Future enhancement* | System Settings → Integrations [admin.js:274](../../../js/admin.js#L274) | UI Only |
| *GitLab Activity* report: commits, branches, open MRs, pending review per repository | `REPORTS` [workflows.js:280-281](../../../js/workflows.js#L280-L281) | UI Only (labelled sample data) |
| Link a project or version to a repository and branches | — | Missing |

## Observations

- **Jenkins works for one project**, with fixed versions and branches.
- **A successful DEV deploy does not update the DEV Rollout activity**, and the QA request asks for its own UAT deployment reference from the Infrastructure Deployment System.
- **The integration settings do not switch anything off** (W3).

## Proposed improvements

1. Link each project to its GitLab repository, and each version to a release branch or tag.
2. Make Build & Deploy available for every version with a linked repository.
3. Feed the GitLab report from repository data.
4. Let a successful DEV deploy update the DEV Rollout activity, and offer it as the starting point for a QA request.

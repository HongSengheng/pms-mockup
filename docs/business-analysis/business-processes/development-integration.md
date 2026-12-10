# Development and integration

**Menu:** Execution → Development (`dev`), tab *Build & Deploy* (`jenkins`)
**Files:** [js/workflows.js](../../../js/workflows.js) (`jenkinsPage`, `runBuild` [workflows.js:183-194](../../../js/workflows.js#L183-L194)), [js/tickets.js](../../../js/tickets.js) (Development ticket flow), [js/admin.js](../../../js/admin.js) (integration health)
**API:** none. GitLab and Jenkins are not called. Build results are simulated.

## Current implementation

### Development team work

The Development team is the only ticket team with a **leader** and a **leader review**. It is also the only team that has to wait for project initialization (`TEAMS.Development`, [tickets.js:9](../../../js/tickets.js#L9)).

```mermaid
flowchart TD
  S(["PM starts Development on a ticket"]) --> C1
  subgraph CH["Chief (R&DB)"]
    C1["Pick up: choose leader (required)<br/>and members"]
  end
  subgraph TL["Team Leader"]
    L1["Draft project initialization"]
    L2["Complete leader review"]
  end
  subgraph PM["Project Manager"]
    P1{"Finalize?"}
  end
  subgraph TM["Team Member (developer)"]
    M1["Start work"]
    M2["Send for review"]
  end
  C1 --> L1 --> P1
  P1 -->|"Return"| L1
  P1 -->|"Finalize"| M1 --> M2 --> L2 --> E(["Development Done"])
```

**Status: Implemented.** See [backlog-action-plan.md](backlog-action-plan.md#4-chief-picks-up-and-staffs-the-team-the-team-works-the-ticket) and [project-management.md](project-management.md#project-initialization).

### Jenkins build and DEV deployment

```mermaid
flowchart TD
  S(["Code ready for DEV"]) --> L1
  subgraph TL["Team Leader (Developer Leader)"]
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
    H["Add row to Execution history<br/>#nnn, version, branch, results, time"]
  end
  L1 --> L2 --> L3 --> L4 --> L5 --> R
  R --> A --> H
  R --> B --> H
  R --> C --> H
  H --> N{"DEV deploy succeeded?"}
  N -->|"Yes"| Q(["Submit QA request<br/>(qa-uat.md)"])
  N -->|"No"| L2
```

| Element | Evidence | Status |
|---|---|---|
| Repository "abc-backend", already linked | Page heading [workflows.js:191](../../../js/workflows.js#L191) | UI Only |
| Version list (v1.0.0, v1.0.1) and branch list (release/1.0.0, develop, tag v1.0.0) | Fixed options [workflows.js:192](../../../js/workflows.js#L192) | UI Only |
| Build & Deploy action, Team Leader only | `only("devlead", …)` [workflows.js:192](../../../js/workflows.js#L192) | Partial (simulated) |
| Execution history | `builds` [workflows.js:184](../../../js/workflows.js#L184), [workflows.js:193](../../../js/workflows.js#L193) | Implemented (local) |
| Build status feeds the SDLC "DEV Rollout" activity | — | Missing |

### GitLab

| Element | Evidence | Status |
|---|---|---|
| Officers sign in with their GitLab email; "GitLab signs users in; PMS decides what they can do" | [admin.js:56](../../../js/admin.js#L56) | UI Only (no sign-in) |
| GitLab and Jenkins integration settings (Enabled / Disabled) | [pages.js:484](../../../js/pages.js#L484) | UI Only (not read anywhere) |
| Integration health: GitLab and Jenkins *Connected*; Telegram approval detection *Future enhancement* | [admin.js:79](../../../js/admin.js#L79) | UI Only |
| *GitLab Activity* report: commits, branches, open MRs, pending review per repository | [workflows.js:223](../../../js/workflows.js#L223) | UI Only |
| *Jenkins Build & DEV* report | [workflows.js:224](../../../js/workflows.js#L224) | UI Only (does not read `builds`) |
| Link a project or version to a repository and branches | — | Missing |
| Timesheet note: "GitLab activity is a reference only and never counts as hours worked" | [workflows.js:211](../../../js/workflows.js#L211) | Business rule stated in the UI |

## Observations

- **Jenkins works only for the ABC project**, and versions and branches are fixed lists.
- **The *Jenkins Build & DEV* report does not show the builds run on the Build & Deploy tab.**
- **No step links a successful DEV deploy to the SDLC DEV Rollout activity or to the QA request.** The QA request asks for a separate UAT deployment reference from the "Infrastructure Deployment System" ([workflows.js:130](../../../js/workflows.js#L130)).
- **The integration settings do not switch anything off** (U6).

## Proposed improvements

1. Link each project to its GitLab repository, and each version to a release branch or tag.
2. Make Build & Deploy available for every version with a linked repository.
3. Feed the Jenkins and GitLab reports from build records and repository data.
4. Let a successful DEV deploy update the DEV Rollout activity, and offer it as the starting point for a QA request.
5. Make the integration settings disable the related screens when switched off.

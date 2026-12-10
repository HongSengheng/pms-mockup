# Management and reporting

**Menus:**
- Dashboard (`dashboard`)
- Reports → Management (`managementreport`), Admin / Data Quality (`adminreport`)
- Project Control → Timesheet (`timesheet`)

**Files:** [js/pages.js](../../../js/pages.js) (dashboard, management summary, admin report, CSV export), [js/workflows.js](../../../js/workflows.js) (role workspace, report tabs, timesheet)
**API:** none (client-side only)

## Current implementation

### Dashboard

The dashboard has four parts, top to bottom:

1. **Role workspace line.** One sentence for the selected role, with links to its main screens (`FOCUS`, [workflows.js:234-243](../../../js/workflows.js#L234-L243), [workflows.js:255](../../../js/workflows.js#L255)).
2. **Waiting on you.** Records that need an action from the selected role ([pages.js:415-432](../../../js/pages.js#L415-L432)).
3. **Project versions in progress.** A stage strip (Planning, Execution, Release, Sign-off) with progress, health and target for each version ([pages.js:434-447](../../../js/pages.js#L434-L447)).
4. **Totals.** Projects, queue items, open versions, and projects at risk or critical.

What appears in *Waiting on you*:

| Item | Shown to | Opens |
|---|---|---|
| Unplanned request *Pending Director* | IT Director | Unplanned Requests |
| Charter *Pending* or *Submitted* | IT Director | Project Charter |
| Sign-off *Pending Sign-off* | IT Director | Project Sign-off |
| Document *Pending Review* | Project Manager | Document Tracking |
| Open *High* risk | Project Manager, IT Director | Version detail |
| Open team assignment on a ticket | Chief (`chief`; `qalead` for QA) | Action Plan or Unplanned Requests |
| Overdue task | PM, Chief, Team Leader, Team Member | Team page |
| Current QA request step | The role whose turn it is (`QA_TURN`) | QA Request & UAT |

The PMS Administrator sees every item. **Status: Implemented**, but the IT Director's items have no action behind them (R1).

```mermaid
flowchart TD
  S(["Officer opens Dashboard"]) --> R["System reads the selected role"]
  R --> W["Collect items waiting on that role<br/>from tickets, charters, sign-offs,<br/>documents, risks, tasks, QA request"]
  W --> Q{"Any items?"}
  Q -->|"No"| N["Nothing is waiting on you"]
  Q -->|"Yes"| L["List with reference, action needed,<br/>status or date, Open link"]
  L --> O["Officer opens the record"]
  R --> V["For each version not signed off:<br/>derive stage from SDLC workflow"]
  V --> T["Versions in progress table"]
```

### Management report

| Part | Data | Status |
|---|---|---|
| *Management summary*: tasks, completed, overdue, completion %, grouped by bureau, work unit, project/version or officer | Live from tasks (`managementPage`, [pages.js:452-462](../../../js/pages.js#L452-L462)) | Implemented |
| *Portfolio & Delivery* | Fixed rows | UI Only |
| *Backlog & Action Plan* | Fixed rows; IDs do not match the register | UI Only |
| *SDLC Bottlenecks* | Fixed rows | UI Only |
| *Risks & Exceptions* | Fixed rows | UI Only |
| *GitLab Activity* | Fixed rows | UI Only |
| *Jenkins Build & DEV* | Fixed rows; does not read the build history | UI Only |

The six tabs come from `REPORTS` ([workflows.js:218-225](../../../js/workflows.js#L218-L225)) and are labelled "Illustrative data" ([workflows.js:258](../../../js/workflows.js#L258)).

Coverage of the reporting needs in the brief:

| Need | Status |
|---|---|
| Project portfolio | UI Only (Portfolio tab); dashboard totals are live |
| Version progress | Implemented (dashboard stage strip and typed progress) |
| Team workload | Partial (task counts grouped by officer or work unit; timesheet hours by member) |
| Task progress | Implemented (management summary) |
| Jenkins reports | UI Only |
| GitLab reports | UI Only |

### Admin / data quality report

Live counts ([pages.js:473-479](../../../js/pages.js#L473-L479)) of inactive accounts, tasks owned by no active officer, overdue tasks and versions without a charter. **Status: Implemented.** The last check counts every version, including those whose charter is "Not required".

### Timesheet

```mermaid
flowchart TD
  S(["Officer worked on a task"]) --> M1
  subgraph TM["Team Member"]
    M1["Record time: officer, assigned task, hours"]
  end
  subgraph SYS["System"]
    V{"Hours between 0 and 24?"}
    X["Alert"]
    E1["Entry status Submitted"]
  end
  subgraph APR["Project Manager or Chief"]
    A1["Approve entry"]
  end
  M1 --> V
  V -->|"No"| X
  V -->|"Yes"| E1 --> A1 --> E2(["Approved"])
  E2 --> R["Totals: by member, by project and task"]
```

| Step | Evidence | Status |
|---|---|---|
| Record time | `addTime` [workflows.js:198-203](../../../js/workflows.js#L198-L203), `only("member")` [workflows.js:213](../../../js/workflows.js#L213) | Implemented |
| Approve | `approveTime` [workflows.js:204-207](../../../js/workflows.js#L204-L207), approvers [workflows.js:210](../../../js/workflows.js#L210) | Implemented |
| Reject or return an entry | — | Missing |
| Totals by member and by project | `timeReport` [pages.js:465-471](../../../js/pages.js#L465-L471) | Implemented |
| Rule: GitLab activity never counts as hours worked | [workflows.js:211](../../../js/workflows.js#L211) | Stated in the UI |

The officer is picked from a list, so a Team Member can record time for someone else.

### Export

Every register and report panel has *Export CSV*. Only the visible rows are exported, and formula-like cells are escaped (`exportCsv`, [pages.js:160-171](../../../js/pages.js#L160-L171)). **Status: Implemented.**

## Observations

- **Six of the seven management report views use fixed data** that does not match the records.
- **There is no team workload view** that combines open tasks, SDLC activities and ticket assignments per officer.
- **Time entries cannot be returned or rejected.**
- **The "versions without a charter" check ignores the "Not required" flag.**

## Proposed improvements

1. Build the six report tabs from live records.
2. Add a workload view per officer and per bureau.
3. Add *Return* for time entries, and limit entry to the signed-in officer.
4. Count versions without a charter only where one is required.

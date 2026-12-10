# Overall business lifecycle

## Current implementation

The sidebar groups the screens in lifecycle order ([index.html:13-60](../../index.html#L13-L60)): Work Queue → Initiation & Planning → Execution → Release & Handover → Project Control → Reports → Administration. The dashboard uses four of those groups as the stage strip for each version (`PHASES`, [js/pages.js:378-383](../../js/pages.js#L378-L383)).

The diagram shows the path a piece of work takes through the screens that exist. Dashed boxes are steps that exist only as a record field or sample data.

```mermaid
flowchart TD
  S(["Work identified"]) --> Q{"Planned?"}
  Q -->|"Yes"| AP["PM registers Action Plan item<br/>AP-nnn"]
  Q -->|"No, urgent"| UP["PM registers Unplanned Request<br/>UP-nnn"]
  AP --> APPR{"Approved?<br/>(PM sets status)"}
  UP --> DEC{"Director decision<br/>(PM records it)"}
  DEC -->|"Rejected / Deferred"| STOP(["Stops"])
  APPR -->|"Draft / On Hold"| WAIT1["Not assignable"]
  APPR -->|"Approved"| ASSIGN
  DEC -->|"Approved"| ASSIGN["PM assigns SDLC teams<br/>BA, DEV, DB, QA, SEC"]
  ASSIGN --> PICK["Chief picks up and staffs each team"]
  PICK --> BA["BA team works the ticket"]
  PICK --> DEVT["Development team picked up"]
  DEVT --> INIT["Team Leader drafts project initialization"]
  INIT --> FIN{"PM finalizes?"}
  FIN -->|"Return"| INIT
  FIN -->|"Finalize"| CREATE["System creates project, version, tasks;<br/>adds related teams as Waiting"]
  CREATE --> CHQ{"Charter required?"}
  CHQ -->|"Yes"| CHARTER["PM creates charter draft"]
  CHARTER -.-> CHAPP["Charter approval<br/>(status field only)"]
  CHQ -->|"No"| SDLC
  CHAPP -.-> SDLC
  CREATE --> SDLC["PM sets up the version's SDLC workflow"]
  SDLC --> EXEC["Teams progress SDLC activities:<br/>Database, Development, DEV rollout, Security"]
  EXEC --> JEN["Team Leader runs Jenkins build and DEV deploy<br/>(ABC sample only)"]
  JEN --> QAR["QA Request and UAT<br/>(ABC v1.0.0 only)"]
  QAR --> MGMT["PM records management approval"]
  MGMT --> PROD["ITIB deploys to production"]
  EXEC -.-> REL["Instruction, media, training<br/>(generic team pages)"]
  PROD --> SO["Project sign-off<br/>(record only)"]
  REL -.-> SO
  SO --> E(["Version complete"])
  EXEC -.-> RPT["Dashboard and reports"]
  QAR -.-> RPT
```

### Stages and how complete each one is

| Stage | Screens | Status | Detail |
|---|---|---|---|
| Department backlog / action plan | Action Plan, Unplanned Requests | **Implemented** | [backlog-action-plan.md](business-processes/backlog-action-plan.md) |
| Business analysis | Business Analyst | **Partial** | Generic team work only. [business-analysis.md](business-processes/business-analysis.md) |
| Project / version initiation | Project Initialization, Projects & Versions, Project Charter | **Implemented**; charter approval **UI Only** | [project-management.md](business-processes/project-management.md), [version-management.md](business-processes/version-management.md) |
| Configurable SDLC | SDLC Workflow | **Implemented** | [sdlc-workflow.md](business-processes/sdlc-workflow.md) |
| Development / GitLab / Jenkins | Development, Build & Deploy | **Partial**; GitLab **UI Only** | [development-integration.md](business-processes/development-integration.md) |
| QA / UAT | QA Request & UAT | **Partial** (one sample request) | [qa-uat.md](business-processes/qa-uat.md) |
| Production deployment | QA Request & UAT (production steps), Deployment | **Partial** | [qa-uat.md](business-processes/qa-uat.md) |
| Release, handover and sign-off | Instruction, Media, Training, Project Sign-off | **Partial** | [sdlc-workflow.md](business-processes/sdlc-workflow.md#release-handover-and-sign-off) |
| Management reporting | Dashboard, Reports, Timesheet | **Partial** | [reporting.md](business-processes/reporting.md) |
| Administration | Officers, Bureaus, System Settings | **Partial** | [administration.md](business-processes/administration.md) |

## Requirement comparison

The intended lifecycle is:

> Department Backlog / Action Plan → BA → Project / Version Initiation → Configurable SDLC → Development / GitLab / Jenkins → QA / UAT → Production Deployment → Management Reporting

### Implemented processes

| Process | Evidence |
|---|---|
| Register Action Plan items and Unplanned Requests, with generated reference codes that are never reused | `newReference` [pages.js:243-249](../../js/pages.js#L243-L249) |
| Assign SDLC teams to a ticket, start teams now or later, reopen finished teams | `assignDialog`, `confirmAssign` [tickets.js:34-72](../../js/tickets.js#L34-L72) |
| Chief picks up a team assignment and assigns a leader or members | `pickDialog`, `confirmPick` [tickets.js:75-97](../../js/tickets.js#L75-L97) |
| Team work states with leader review for Development | `advance`, `completeReview` [tickets.js:98-184](../../js/tickets.js#L98-L184) |
| Team Leader drafts project initialization (several projects per ticket); PM finalizes or returns it | [tickets.js:158-264](../../js/tickets.js#L158-L264) |
| Finalizing creates the project, the version and the tasks, and adds the related teams | `ensureProject`, `approveInit` [tickets.js:212-239](../../js/tickets.js#L212-L239) |
| Full trace of one ticket: steps, people, project initialization, timeline | `traceReference` [tickets.js:329-350](../../js/tickets.js#L329-L350) |
| Configurable SDLC per version: templates, required activities, due dates, dependencies, locking | [sdlc.js](../../js/sdlc.js) |
| QA request → PM review → UAT → verification → retest → closure → approval → production deployment | [workflows.js:44-181](../../js/workflows.js#L44-L181) |
| Timesheet entry and approval, with totals | [workflows.js:196-253](../../js/workflows.js#L196-L253) |
| Officer and bureau administration with an audit trail | [admin.js](../../js/admin.js) |

### Partially implemented processes

| Process | What is missing |
|---|---|
| Business analysis | No requirements, process-flow, UI/UX or approval screens. BA is a generic team page. |
| Charter approval | Approval status is a field the PM edits. The IT Director cannot approve. |
| Unplanned request decision | The decision is a field the PM edits. The IT Director cannot decide. |
| Action Plan approval | The PM approves their own action by changing the status. No approver is defined. |
| QA / UAT | One hardcoded QA request (ABC v1.0.0, three items). No way to create a request for another version. |
| Defect reporting | A failed item needs a remark or defect reference. There is no defect register, owner or severity. |
| Jenkins build and DEV deploy | Simulated result, fixed version and branch lists, ABC only. |
| Production deployment | Works inside the ABC QA request. The Deployment menu is a generic team page not linked to it. |
| Release and handover | Instruction, Media and Training are generic team pages; the SDLC workflow tracks them as activities. |
| Project sign-off | A record with a status the PM edits. No checklist, open-item list or approver action. |
| Version progress | A number typed in by hand. It is not calculated from SDLC activities or tasks. |
| Management reports | One live summary; six tabs of fixed sample data. |

### Missing processes

| Process | Notes |
|---|---|
| Requirements gathering, business process flow, UI/UX design, requirement review and approval | Intended BA stage |
| Project members and participating bureaus | Projects have only a lead bureau and a PM name |
| GitLab repository and branch linking; merge request and commit tracking | Only a settings toggle and a sample report |
| Defect register and defect lifecycle | See above |
| Approver actions for the IT Director and Deputy Directors | See R1 in [actors-and-roles.md](actors-and-roles.md#gaps) |
| Role and permission configuration | Roles are hardcoded |
| Workflow template configuration | The three SDLC templates are hardcoded ([sdlc.js:18-22](../../js/sdlc.js#L18-L22)) |
| Team workload report | No per-officer load view beyond task counts grouped by officer |

### Inconsistent navigation

| # | Issue | Evidence |
|---|---|---|
| N1 | **Project Control → Project Management** opens a generic team page for a "Project Management" work unit, not a project screen. Projects live under **Initiation & Planning → Projects & Versions**. | `UNITS.pm` [pages.js:3](../../js/pages.js#L3), [pages.js:500](../../js/pages.js#L500) |
| N2 | **Business Analyst** sits under Initiation & Planning, but uses the same team page as the Execution teams. | [pages.js:500](../../js/pages.js#L500) |
| N3 | Jenkins and QA Request are tabs inside Development and Quality Assurance, but the dashboard and version detail link to them as separate screens. | `TAB_PAGES` [app.js:14](../../js/app.js#L14) |
| N4 | **Deployment** (Release & Handover) and the production steps of QA Request & UAT are separate and unconnected. | [pages.js:500](../../js/pages.js#L500), [workflows.js:146-153](../../js/workflows.js#L146-L153) |
| N5 | Version detail → Delivery tab says QA and Jenkins "use the ABC sample" whichever version is open. | [pages.js:369](../../js/pages.js#L369) |

### Workflow gaps

| # | Gap | Evidence |
|---|---|---|
| W1 | Teams are defined three times and do not line up: 5 ticket teams (`TEAMS`), 10 SDLC activities (`ACTIVITIES`), 10 work units (`UNITS`). A ticket's team state and the version's SDLC activity status are not connected. | [tickets.js:7-13](../../js/tickets.js#L7-L13), [sdlc.js:6-17](../../js/sdlc.js#L6-L17), [pages.js:3](../../js/pages.js#L3) |
| W2 | The QA request feeds the SDLC workflow only through a name check for "ABC v1.0.0". | `fromQaRequest` [sdlc.js:49-54](../../js/sdlc.js#L49-L54) |
| W3 | Action status "Completed" is set by hand; it does not follow from all teams being done. | [tickets.js:70](../../js/tickets.js#L70) moves Approved → In Progress only |
| W4 | A version created by project initialization starts in "Planning" with no SDLC workflow; the dashboard shows "Set up the SDLC workflow". There is no prompt in the initialization screen. | [tickets.js:220](../../js/tickets.js#L220), [pages.js:392](../../js/pages.js#L392) |
| W5 | Training, Media and Instruction teams are SDLC activities but not ticket teams, so they cannot be assigned from the Action Plan. | `TEAMS` vs `ACTIVITIES` |
| W6 | A project created by initialization has PM "To be assigned"; nothing asks for a PM afterwards. | [tickets.js:216](../../js/tickets.js#L216) |

### Unclear business rules

| # | Question | Why it is unclear |
|---|---|---|
| U1 | Who approves an Action Plan item? | The PM sets "Approved" in the same form used to create it. |
| U2 | Is a Deputy Director's **P** (main focus) used for anything? | It is stored and shown in the trace, but no step reads it. |
| U3 | When is a charter required? | It defaults to "Required" for Action Plan items and "Not required" for unplanned requests ([tickets.js:134](../../js/tickets.js#L134)); the leader can change it. |
| U4 | Does a project's health or lifecycle change automatically? | Both are typed in by hand ([pages.js:100](../../js/pages.js#L100)). |
| U5 | Who approves time for leaders and chiefs? | Only Team Member can record time. |
| U6 | Does the GitLab or Jenkins setting switch anything off? | The setting is stored; no code reads it. |
| U7 | Can the Security Review run in parallel with QA? | The SDLC defaults let Security start after Development, and production waits for both QA and Security ([sdlc.js:12-16](../../js/sdlc.js#L12-L16)). This looks intended but is not stated. |

## Proposed improvements

These are not implemented. They follow from the gaps above.

1. **Give approvers their own actions.** Add Approve / Return controls for the IT Director on charters, unplanned-request decisions, sign-off and production approval, and decide who approves Action Plan items.
2. **Read permissions from the officer account.** Map account roles to permissions, and add the missing actors (Project Coordinator, Deputy Director, Deputy Chief) or retire them.
3. **Unify teams.** Use one list of SDLC teams for tickets, SDLC activities and team pages, so a ticket's team state drives the version's activity status.
4. **Make QA requests and Jenkins builds per version.** Let the Team Leader create a QA request for any version, and remove the ABC name check.
5. **Add a BA process**: requirement documents, process flows, UI/UX artefacts, review and approval, feeding project initialization.
6. **Calculate version progress** from SDLC activities and tasks instead of typing it in.
7. **Add project membership**: members, roles on the project and participating bureaus.
8. **Fix navigation**: rename or repurpose **Project Control → Project Management**, and connect the Deployment page to production deployment.
9. **Feed the report tabs from live records**, or label them clearly as prototypes.

# Overall use case model

The PlantUML source is [use-cases/overall-use-cases.puml](use-cases/overall-use-cases.puml). Detailed diagrams per module are in [use-cases/module-use-cases/](use-cases/module-use-cases/).

To render a diagram, use any PlantUML tool, for example `plantuml -tsvg use-cases/overall-use-cases.puml` or the VS Code PlantUML extension.

## How to read the diagrams

- **System boundary:** the `DICT IT-PMS` rectangle. Packages inside it follow the sidebar menu groups.
- **Actors:** the eight business actors, plus the PMS Administrator as a supporting system actor. Every actor specializes **Any officer**, which covers what anyone can do: view the dashboard and reports, trace a ticket, export CSV.
- **Solid lines:** the actor has a working control in the code.
- **Dashed lines to grey `<<not implemented>>` use cases:** steps the intended process needs but the code has no control for.
- **`<<simulated>>` and `<<sample data>>`:** use cases that work on screen but use simulated results or fixed sample rows.
- **`<<include>>`:** always part of the base use case. **`<<extend>>`:** an optional or conditional addition.

## Actors in the overall diagram

| Actor | Main use cases | Status |
|---|---|---|
| IT Director | View dashboard and reports. *Approve charter, decide request, sign off, approve release* are not implemented. | UI Only |
| Deputy Director | None (data on tickets only) | Not implemented |
| Project Manager | Register and approve backlog items, assign teams, finalize project initialization, manage charters, projects, versions, SDLC setup, QA review, sign-off, documents and risks, approve time | Implemented |
| Project Coordinator | None | Not implemented |
| Chief | Pick up and staff tickets, work assignments, update and staff SDLC activities, QA tester assignment and verification, approve time | Implemented |
| Deputy Chief | None | Not implemented |
| Team Leader | Work assignments, leader review, draft project initialization, Jenkins build, QA request and retest | Partial (Development only) |
| Team Member | Work assignments, update SDLC activities, UAT testing, production deployment, record time | Implemented |
| PMS Administrator | Officers, bureaus, settings, audit, plus everything above | Implemented |

## Module diagrams

| Diagram | Covers | Use cases |
|---|---|---|
| [work-queue.puml](use-cases/module-use-cases/work-queue.puml) | Action Plan, Unplanned Requests, team assignment, trace | UC-01 to UC-09 |
| [business-analysis.puml](use-cases/module-use-cases/business-analysis.puml) | BA team page and missing BA activities | — |
| [initiation-planning.puml](use-cases/module-use-cases/initiation-planning.puml) | Project initialization, charter | UC-10 to UC-15 |
| [project-version.puml](use-cases/module-use-cases/project-version.puml) | Projects, versions, documents, risks | UC-16 to UC-21 |
| [sdlc-workflow.puml](use-cases/module-use-cases/sdlc-workflow.puml) | SDLC setup and progress, team pages, sign-off | UC-22 to UC-26 |
| [development-jenkins.puml](use-cases/module-use-cases/development-jenkins.puml) | Development, Jenkins, GitLab | UC-27 |
| [qa-uat-release.puml](use-cases/module-use-cases/qa-uat-release.puml) | QA request, UAT, production deployment | UC-28 to UC-35 |
| [reporting-timesheet.puml](use-cases/module-use-cases/reporting-timesheet.puml) | Dashboard, reports, timesheet, export | UC-36 to UC-41 |
| [administration.puml](use-cases/module-use-cases/administration.puml) | Officers, bureaus, settings, audit | UC-42 to UC-46 |

Each use case ID is traced to its route, files and status in [traceability-matrix.md](traceability-matrix.md).

## Role-based access differences

These are the points where the same screen behaves differently by role:

| Screen | Difference |
|---|---|
| Every register | Add, Edit and Delete appear for the PM and administrator only (`canManage`, [js/pages.js:112](../../js/pages.js#L112)) |
| Ticket queues | *Pick up & assign* appears only for the Chief who controls that team (`CHIEF_TEAMS`, [js/tickets.js:15](../../js/tickets.js#L15)) |
| SDLC Workflow | Setup is read-only except for the PM; activity status is read-only for Team Leader and QA roles |
| QA Request & UAT | Each step's controls appear only for the role whose turn it is. Others see "Waiting for &lt;role&gt;" (`only`, [js/workflows.js:32-35](../../js/workflows.js#L32-L35)). Unverified results are hidden outside QA. |
| Timesheet | *Record time* only for Team Member; *Approve* only for PM and Chief |
| Administration | Inputs disabled or hidden for everyone except the administrator |
| Dashboard | *Waiting on you* and the workspace line change with the role |

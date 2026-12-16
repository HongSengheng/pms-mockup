# Overall use case model

The PlantUML source is [use-cases/overall-use-cases.puml](use-cases/overall-use-cases.puml). Detailed diagrams per module are in [use-cases/module-use-cases/](use-cases/module-use-cases/). Rendered SVG files are in [diagrams/use-cases/](diagrams/use-cases/); re-render them with [diagrams/render.sh](diagrams/render.sh).

## How to read the diagrams

- **System boundary:** the `DICT-PMS` rectangle. Packages inside it follow the sidebar menu groups.
- **Actors:** the business actors, plus the PMS Administrator as a supporting system actor. Every actor specializes **Any officer**, which covers what anyone can do: view the dashboard, Work Package and reports, trace a ticket, export CSV, switch the style.
- **Chief, Team Leader and Team Member** stand for the role of the officer's own bureau or team. Where a step belongs to one team (for example the QA Leader), the use case name says so.
- **Management** (Director and Deputy Director) decides outside the system. A dotted line labelled *recorded by PM* shows a decision or signature the PM enters for them.
- **Solid lines:** the actor has a working control in the code.
- **Grey `<<not implemented>>` use cases:** steps the intended process needs but the code has no control for.
- **`<<simulated>>` and `<<sample data>>`:** use cases that work on screen but use simulated results or fixed sample rows.
- **`<<include>>`:** always part of the base use case. **`<<extend>>`:** an optional or conditional addition.

## Actors in the overall diagram

| Actor | Main use cases | Status |
|---|---|---|
| Director | Decides and signs outside the system; the PM records it. If the role is used: view management menus, record own signature or decision | Implemented (optional use) |
| Deputy Director | Signs charters and sign-offs second, outside the system; the PM records it | Implemented (optional use) |
| Project Manager | Register tickets, record decisions, assign teams, finalize initialization, plan the SDLC, sign charters and sign-offs first and record management's signatures, review QA requests, record production approval, approve timesheets | Implemented |
| Project Coordinator | Register and assign tickets, manage projects, versions, documents and risks, plan the SDLC | Implemented |
| Chief | Pick up their bureau's tickets and choose the crew, complete reviews, update and staff SDLC activities, review timesheets; QA Chief verifies results; DB Chief assigns DB requests | Implemented |
| Deputy Chief | Same as the Chief of their bureau | Implemented |
| Team Leader | Work and review their team's tickets; Dev Leader drafts initialization, raises DBR001 / FQA03 / FQA04, retests, runs Jenkins; QA Leader assigns testers and verifies | Implemented |
| Team Member | Work the tasks they own and record %; record meetings on their team's tickets; QA testers record Pass/Fail; Deployment members release to production; fill in timesheets | Implemented |
| PMS Administrator | Officers, bureaus, permissions, menus, settings, audit, plus everything above | Implemented |

## Module diagrams

| Diagram | Covers | Use cases |
|---|---|---|
| [work-queue.puml](use-cases/module-use-cases/work-queue.puml) | Action Plan, Unplanned Requests, decisions, team assignment, pick-up and Edit pick-up, boards, tasks, Work Package, Trace, meetings | UC-01 to UC-13, UC-66, UC-74 |
| [business-analysis.puml](use-cases/module-use-cases/business-analysis.puml) | BA codes, Flow and UI/UX cards, user demo | UC-14 to UC-15 |
| [initiation-planning.puml](use-cases/module-use-cases/initiation-planning.puml) | Project initialization, charter, signatures | UC-16 to UC-24, UC-71, UC-75 |
| [project-version.puml](use-cases/module-use-cases/project-version.puml) | Projects, pause, versions, documents, risks | UC-25 to UC-31 |
| [sdlc-workflow.puml](use-cases/module-use-cases/sdlc-workflow.puml) | SDLC plan and progress, SDLC Overview, sign-off and its paper form | UC-32 to UC-38, UC-73 |
| [development-jenkins.puml](use-cases/module-use-cases/development-jenkins.puml) | DB requests, Jenkins, GitLab | UC-39 to UC-42 |
| [qa-uat-release.puml](use-cases/module-use-cases/qa-uat-release.puml) | QA requests, betas, UAT, RQA05, production | UC-43 to UC-51 |
| [reporting-timesheet.puml](use-cases/module-use-cases/reporting-timesheet.puml) | Dashboard, reports, weekly timesheets, export | UC-52 to UC-58 |
| [administration.puml](use-cases/module-use-cases/administration.puml) | Officers, bureaus, permissions, menus, settings, public holidays, audit, style | UC-59 to UC-65, UC-72 |

Each use case ID is traced to its route, files and status in [traceability-matrix.md](traceability-matrix.md).

## Role-based access differences

The same screen behaves differently by role:

| Screen | Difference |
|---|---|
| Every register | Add, Edit and Delete follow the register's permission (`tickets`, `projects` or `documents`); PM and Coordinator by default ([js/pages.js:459-460](../../js/pages.js#L459-L460)). Charters and sign-offs have no Edit in the list and can be deleted only as a Draft (administrator: any). Every delete asks first and says what goes and what stays (`deleteMessage` [js/pages.js:932](../../js/pages.js#L932)) |
| Team boards | A card's button appears only for roles that act for that team (`canPick`, `canWork`, `canReview`, [js/tickets.js:165-168](../../js/tickets.js#L165-L168)); others see what the card is waiting for |
| Charter and sign-off | The PM's signature only for `pm` and the administrator; the Deputy Director's and Director's for roles with the signature permission |
| SDLC plan | Editable by PM and Coordinator; locked while the charter waits for signatures, except for the administrator |
| QA Requests & UAT | Each step's controls appear only for the role whose turn it is; others see "Waiting for …". Unverified results are hidden outside QA. |
| Timesheet | Fill for team people; review for the chief of the officer's bureau; approve for the PM |
| Menus | Each role sees its own menu set; the administrator can change it |
| Dashboard and Work Package | The workspace line and the waiting items change with the role |
| Administration | Inputs disabled or hidden without the officers or settings permission |

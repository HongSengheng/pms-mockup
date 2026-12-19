# Overall use case model

The PlantUML source is [use-cases/overall-use-cases.puml](use-cases/overall-use-cases.puml). Detailed diagrams per module are in [use-cases/module-use-cases/](use-cases/module-use-cases/). Rendered SVG files are in [diagrams/use-cases/](diagrams/use-cases/); re-render them with [diagrams/render.sh](diagrams/render.sh).

## How to read the diagrams

- **System boundary:** the `DICT-PMS` rectangle. Packages inside it follow the sidebar menu groups.
- **Actors:** the business actors, plus the PMS Administrator as a supporting system actor. Every actor specializes **Any officer**, which covers what anyone can do: view the dashboard, Work Package and reports, trace a ticket, export CSV, switch the style.
- **Chief, Team Leader and Team Member** stand for the role of the officer's own bureau or team. Where a step belongs to one team (for example the QA Leader), the use case name says so.
- **Management** (Director and Deputy Director) decides outside the system, except that the Deputy Director approves requests in the system. A dotted line labelled *recorded by PM* shows a decision or signature the PM enters for them.
- **Solid lines:** the actor has a working control in the code.
- **Grey `<<not implemented>>` use cases:** steps the intended process needs but the code has no control for.
- **`<<simulated>>` and `<<sample data>>`:** use cases that work on screen but use simulated results or fixed sample rows.
- **`<<include>>`:** always part of the base use case. **`<<extend>>`:** an optional or conditional addition.

## Actors in the overall diagram

| Actor | Main use cases | Status |
|---|---|---|
| Director | Decides and signs outside the system; the PM records it. If the role is used: view management menus, record own signature or decision | Implemented (optional use) |
| Deputy Director | Approves or rejects FQA03 and FQA04 in the system for the teams they lead, which sends the request to QA; signs charters and sign-offs on paper (the PM records it) | Implemented |
| Project Manager | Register tickets, record decisions, assign teams, finalize initialization, plan the SDLC, sign charters and sign-offs first and record management's signatures, approve or reject every DBR001, FQA03 and FQA04 on its route and decide on a QA Leader's rejection, record the UAT decision, the PM's approval and the Director's approval for production, collect the documents an FQA03 must provide, set the Deputy Directors' bureaus, approve timesheets | Implemented |
| Project Coordinator | Register and assign tickets, manage projects, versions, documents and risks, plan the SDLC | Implemented |
| Chief | Pick up their bureau's tickets on Assign Teams and choose the crew per project, complete reviews, update and staff SDLC activities, review timesheets, assign their deputy chiefs to projects; R&D Chief confirms requests (and ticks an FQA03's required documents when the project has no R&D deputy chief); DB Chief approves and assigns DBR001; QA Chief picks up the ticket once an FQA arrives, can verify results and issue the RQA05 | Implemented |
| Deputy Chief | Signs requests for the projects their chief assigned (R&D deputy confirms; DB and QA deputies agree or disagree); most also lead projects with their team's leader role | Implemented |
| Team Leader | Work and review their team's tickets; Dev Leader drafts initialization with its features and updates, raises DBR001 / FQA03 / FQA04, retests, runs Jenkins; a DB officer receives DBR001; QA Leader alone receives, reviews and approves or rejects FQA03 / FQA04 (creating a QA task per item), assigns testers, verifies and issues the RQA05 | Implemented |
| Team Member | Work the tasks they own and record %; record meetings on their team's tickets; QA testers record Pass/Fail; Deployment members release to production; fill in timesheets | Implemented |
| PMS Administrator | Officers, bureaus, deputies, permissions, menus, settings, audit, plus everything above | Implemented |

## Module diagrams

| Diagram | Covers | Use cases |
|---|---|---|
| [work-queue.puml](use-cases/module-use-cases/work-queue.puml) | Action Plan, Unplanned Requests, decisions, team assignment, the Assign Teams page with pick-up and Edit pick-up, boards, tasks, Work Package, Trace, meetings | UC-01 to UC-13, UC-66, UC-74, UC-78, UC-84, UC-88 |
| [business-analysis.puml](use-cases/module-use-cases/business-analysis.puml) | BA codes, Flow and UI/UX cards, user demo | UC-14 to UC-15 |
| [initiation-planning.puml](use-cases/module-use-cases/initiation-planning.puml) | Project initialization (features and updates), charter, signatures | UC-16 to UC-24, UC-71, UC-75, UC-79, UC-80 |
| [project-version.puml](use-cases/module-use-cases/project-version.puml) | Projects, pause, versions, documents, risks | UC-25 to UC-31, UC-86 |
| [sdlc-workflow.puml](use-cases/module-use-cases/sdlc-workflow.puml) | SDLC plan and progress, SDLC Overview, sign-off and its paper form | UC-32 to UC-38, UC-73 |
| [development-jenkins.puml](use-cases/module-use-cases/development-jenkins.puml) | DB requests and their signing, Jenkins, GitLab, feature commits | UC-39 to UC-42, UC-80, UC-81, UC-89, UC-90 |
| [qa-uat-release.puml](use-cases/module-use-cases/qa-uat-release.puml) | QA requests and their signing, the ticket on the QA board, QA tasks, betas, UAT, RQA05, production | UC-43 to UC-51, UC-82, UC-83, UC-85, UC-87, UC-91 |
| [reporting-timesheet.puml](use-cases/module-use-cases/reporting-timesheet.puml) | Dashboard, reports, weekly timesheets, export | UC-52 to UC-58 |
| [administration.puml](use-cases/module-use-cases/administration.puml) | Officers & Roles, Bureaus & Deputies, permissions, menus, settings, public holidays, audit, style | UC-59 to UC-65, UC-72, UC-76, UC-77 |

Each use case ID is traced to its route, files and status in [traceability-matrix.md](traceability-matrix.md).

## Role-based access differences

The same screen behaves differently by role:

| Screen | Difference |
|---|---|
| Every register | Add, Edit and Delete follow the register's permission (`tickets`, `projects` or `documents`); PM and Coordinator by default ([js/pages.js:1136-1137](../../js/pages.js#L1136-L1137)). Charters and sign-offs have no Edit in the list and can be deleted only as a Draft (administrator: any). Every delete asks first and says what goes and what stays (`deleteMessage` [js/pages.js:1003](../../js/pages.js#L1003)) |
| Team boards | A card's button appears only for roles that act for that team (`canPick`, `canWork`, `canReview`, [js/tickets.js:183-186](../../js/tickets.js#L183-L186)); others see what the card is waiting for |
| Charter and sign-off | The PM's signature only for `pm` and the administrator; the Deputy Director's and Director's for roles with the signature permission |
| Requests (DBR001, FQA03, FQA04) | Each step can be signed only by its role, or by the officer it names (deputy chief, Deputy Director) chosen with *Acting as*; others see *Waiting for …* |
| SDLC plan | Editable by PM and Coordinator; locked while the charter waits for signatures, except for the administrator |
| QA Requests & UAT | Each step's controls appear only for the role whose turn it is; others see "Waiting for …". Unverified results are hidden outside QA. |
| Timesheet | Fill for team people; review for the chief of the officer's bureau; approve for the PM |
| Menus | Each role sees its own menu set; the administrator can change it. A deputy chief sees only their own bureau's team menus |
| Dashboard and Work Package | The workspace line and the waiting items change with the role |
| Administration | Inputs disabled or hidden without the officers or settings permission |

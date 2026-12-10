# IT-PMS business process and use case analysis

This folder describes what the DICT IT-PMS frontend does today: its business processes, who does what, and where the implementation stops short of the intended project lifecycle. Every statement points to the source file that shows it.

The analysis covers the working tree of this repository as of 10 Dec 2026, including uncommitted changes.

## What the frontend is

The IT-PMS frontend is a clickable mockup:

- **No backend.** There are no `fetch`, XHR or `/api` calls anywhere. All records are sample data in [js/pages.js](../../js/pages.js) and are saved in the browser's localStorage ([js/app.js:20-40](../../js/app.js#L20-L40)). The *API endpoint* column in the traceability matrix therefore reads "None" throughout.
- **No URL routes.** Screens are keys passed to `go(key)` ([js/app.js:48-60](../../js/app.js#L48-L60)). The traceability matrix uses those keys as routes.
- **No sign-in.** A "View as role" dropdown in the top bar switches the active role ([js/app.js:72-78](../../js/app.js#L72-L78)). Permissions are role checks in the JavaScript, so they describe intended behaviour, not enforced security.

Because of this, the documents describe **frontend behaviour only**. Backend business rules are not inferred.

## Implementation status labels

| Label | Meaning |
|---|---|
| **Implemented** | The screen and the user actions exist and change data as described. |
| **Partial** | Part of the process works; named steps are missing or limited to one sample record. |
| **UI Only** | Shown on screen with fixed sample data, or a control that changes nothing else. |
| **Unclear** | The code allows it, but the intended business rule is not evident. |
| **Missing** | Part of the intended lifecycle with no screen or action. Listed under *Proposed improvements*. |

## Contents

| File | What it covers |
|---|---|
| [actors-and-roles.md](actors-and-roles.md) | The eight business actors, how they map to the roles in the code, and what each can do |
| [overall-business-lifecycle.md](overall-business-lifecycle.md) | End-to-end flow, and the comparison with the intended PMS lifecycle (gaps, inconsistencies) |
| [overall-use-case.md](overall-use-case.md) | Overall use case diagram, explained |
| [business-processes/backlog-action-plan.md](business-processes/backlog-action-plan.md) | Action Plan, Unplanned Requests, team assignment, tracing |
| [business-processes/business-analysis.md](business-processes/business-analysis.md) | Business Analyst team work (thin in the code) |
| [business-processes/project-management.md](business-processes/project-management.md) | Projects, project initialization, charters, documents, risks |
| [business-processes/version-management.md](business-processes/version-management.md) | Versions under a project, version detail |
| [business-processes/sdlc-workflow.md](business-processes/sdlc-workflow.md) | Per-version SDLC setup and progress, release and handover, sign-off |
| [business-processes/development-integration.md](business-processes/development-integration.md) | Development team, Jenkins build and DEV deployment, GitLab |
| [business-processes/qa-uat.md](business-processes/qa-uat.md) | QA request, UAT testing, verification, retest, production deployment |
| [business-processes/reporting.md](business-processes/reporting.md) | Dashboard, management and admin reports, timesheet |
| [business-processes/administration.md](business-processes/administration.md) | Officers, bureaus, system settings, audit |
| [use-cases/overall-use-cases.puml](use-cases/overall-use-cases.puml) | Overall PlantUML use case diagram |
| [use-cases/module-use-cases/](use-cases/module-use-cases/) | One PlantUML use case diagram per module |
| [traceability-matrix.md](traceability-matrix.md) | Every use case against actor, route, files, actions, API and status |

Business process flows use Mermaid, and use case diagrams use PlantUML. Each process file puts **Current implementation** first and keeps **Proposed improvements** in a separate section at the end.

## Headline findings

1. **The ticket path from backlog to project initialization works end to end.** You can register an action or request, assign SDLC teams, have chiefs pick up and staff them, have the Development leader draft project initialization and have the PM finalize it. Finalizing creates the project, the version and the tasks.
2. **QA/UAT through production deployment is the most complete workflow**, but it runs for one hardcoded request (ABC v1.0.0). Jenkins build and deploy is also limited to the ABC sample.
3. **Management approvals have no actor who can perform them.** The IT Director is shown charter approvals, unplanned-request decisions and sign-offs as "waiting on you", but only the PM or the administrator can change those fields.
4. **Four of the eight business actors have no permissions of their own:** Project Coordinator, Deputy Director, Deputy Chief and the IT Director (view only).
5. **Business Analysis has no dedicated process.** There is nothing for requirements gathering, process flows, UI/UX design or requirement approval.
6. **Reports mix live and fixed data.** The six management report tabs use their own sample rows, which do not match the records elsewhere in the app.

See [overall-business-lifecycle.md](overall-business-lifecycle.md#requirement-comparison) for the full comparison.

# DICT-PMS business process and use case analysis

This folder describes what the DICT-PMS frontend does today: its business processes, who does what, and where the implementation stops short of the intended project lifecycle. Every statement points to the source file that shows it.

The analysis covers the working tree of this repository as of **19 Dec 2026**. [What changed on 19 Dec](#what-changed-on-19-dec-2026), [on 18 Dec](#what-changed-on-18-dec-2026), [since 16 Dec](#what-changed-since-16-dec-2026), [on 16 Dec](#what-changed-on-16-dec-2026), [since 15 Dec](#what-changed-since-15-dec-2026) and [since 10 Dec](#what-changed-since-10-dec-2026) list the main differences.

## What the frontend is

The DICT-PMS frontend is a clickable mockup:

- **No backend.** There are no `fetch`, XHR or `/api` calls anywhere. All records are sample data in the JavaScript files and are saved in the browser's localStorage under `dict-pms-mockup-v3` ([js/app.js:20-45](../../js/app.js#L20-L45)). The *API endpoint* column in the traceability matrix therefore reads "None" throughout.
- **No URL routes.** Screens are keys passed to `go(key)` ([js/app.js:49-63](../../js/app.js#L49-L63)). The traceability matrix uses those keys as routes.
- **No sign-in.** A "View as role" dropdown in the top bar switches the active role, grouped by bureau, and *Acting as* picks the officer. The Officer List maps each account to a PMS role, and permissions are configurable in Administration, but nothing enforces them on a server.
- **Management mostly does not log in.** The Director and Deputy Director decide on paper or in meetings. The PM records their decisions and signatures with the date they were made. The one exception: the Deputy Director approves or rejects FQA03 and FQA04 requests in the system, and that approval sends the request to QA.
- **Three visual styles.** A *Style* picker in the top bar switches between *Workspace* (the default, laid out like Jira and OpenProject), *Registry* (the original look) and *Route line* (the Workspace layout with the menu drawn as one coloured line per lifecycle phase). The style changes only the appearance.

Because of this, the documents describe **frontend behaviour only**. Backend business rules are not inferred.

## Implementation status labels

| Label | Meaning |
|---|---|
| **Implemented** | The screen and the user actions exist and change data as described. |
| **Partial** | Part of the process works; named steps are missing or limited to sample data. |
| **UI Only** | Shown on screen with fixed sample data, or a control that changes nothing else. |
| **Unclear** | The code allows it, but the intended business rule is not evident. |
| **Missing** | Part of the intended lifecycle with no screen or action. Listed under *Proposed improvements*. |

## Contents

| File | What it covers |
|---|---|
| [actors-and-roles.md](actors-and-roles.md) | Business actors, the 31 PMS roles, deputy chiefs and Deputy Directors, how accounts map to roles, permissions and menus |
| [overall-business-lifecycle.md](overall-business-lifecycle.md) | End-to-end flow, and the comparison with the intended PMS lifecycle (gaps, open questions) |
| [overall-use-case.md](overall-use-case.md) | Overall use case diagram, explained |
| [business-processes/backlog-action-plan.md](business-processes/backlog-action-plan.md) | Action Plan, Unplanned Requests, management decisions, team assignment, team boards, Work Package, Trace |
| [business-processes/business-analysis.md](business-processes/business-analysis.md) | Business Analyst work: BA codes, Flow and UI/UX cards, user demo, printed documents |
| [business-processes/project-management.md](business-processes/project-management.md) | Project initialization (features and updates, timeline, per-project gate), projects, charters with three signatures, documents, risks, pause and health |
| [business-processes/version-management.md](business-processes/version-management.md) | Versions, progress from tasks, version detail, builds |
| [business-processes/sdlc-workflow.md](business-processes/sdlc-workflow.md) | SDLC delivery plan and baseline, progress, SDLC Overview, release, three-signature sign-off and the paper sign-off form |
| [business-processes/development-integration.md](business-processes/development-integration.md) | Development team, DB requests (DBR001), Jenkins build and DEV deployment, GitLab and feature commit references |
| [business-processes/qa-uat.md](business-processes/qa-uat.md) | Who signs a request, QA requests (FQA03, FQA04) with features as items, betas, UAT, RQA05, production approval and deployment |
| [business-processes/reporting.md](business-processes/reporting.md) | Dashboard, Work Package, management and admin reports, weekly timesheets |
| [business-processes/administration.md](business-processes/administration.md) | Officers & Roles, Bureaus & Deputies (deputy chiefs per project, Deputy Directors per team), System Settings, audit |
| [use-cases/overall-use-cases.puml](use-cases/overall-use-cases.puml) | Overall PlantUML use case diagram |
| [use-cases/module-use-cases/](use-cases/module-use-cases/) | One PlantUML use case diagram per module |
| [traceability-matrix.md](traceability-matrix.md) | Every use case against actor, route, files, actions, API and status |

Business process flows use Mermaid, and use case diagrams use PlantUML. Each process file puts **Current implementation** first and keeps **Proposed improvements** in a separate section at the end. [diagrams/render.sh](diagrams/render.sh) renders both to SVG in [diagrams/](diagrams/).

## Headline findings

1. **The ticket path runs end to end for every SDLC team.** The PM registers work and records management's decision. The PM assigns any of the nine SDLC teams. Each bureau chief picks up their own team's work and chooses a crew for each project; the board shows one card per project crew. Leaders and chiefs break the work into tasks and choose the owners; each member moves their own tasks, and the team moves cards on a board. Meetings with the requester are recorded on the ticket. The ticket can be completed only when every team is Done.
2. **Roles follow the organisation.** There are 31 roles: the PMS Administrator, four management roles, a deputy chief role, a chief per bureau, and a leader and a member for each of the nine teams. Deputy chiefs cover the projects their chief assigns; most also lead projects. Deputy Directors lead bureaus or teams. The administrator can change permissions and menus per role.
3. **Management decisions are recorded, not clicked by management.** Action approval, unplanned-request decisions, production approval and project suspension are recorded by the PM with who decided, the decision date and a DT or MoM reference. Charters and sign-offs need three signatures in order: PM, then Deputy Director, then Director.
4. **Requests follow the paper forms.** Development raises DBR001, FQA03 (release or numbered beta) and FQA04 (small update), and each is signed in the system. DBR001: developer, R&D Chief, PM, then the DB officer, DB deputy chief and DB Chief. FQA03 and FQA04: the R&D deputy chief, the PM, the R&D Chief and the Deputy Director, whose approval sends the request to QA; there the QA Leader alone approves, which turns each item into a QA task, or rejects it back to the PM. The features and updates from the project initialization, with their tasks and commits, are what QA tests. QA issues the RQA05; production approval is recorded by the PM in three steps: the UAT decision, the PM's approval and the Director's approval.
5. **Progress is calculated.** Task progress (0–100 %) rolls up to the version unless the PM overrides it with a reason. Management reports are built from the live records, except GitLab activity, which is still sample data.
6. **Remaining gaps:** SDLC activities are still not driven by ticket team states. Jenkins and GitLab are simulated. There is no defect register. Documents are uploaded into a share-drive folder the system names, but nothing is stored on a real drive. Officers and bureaus cannot be edited or deleted. Two business rules are waiting for confirmation (see [Open questions](overall-business-lifecycle.md#open-questions)).

See [overall-business-lifecycle.md](overall-business-lifecycle.md#requirement-comparison) for the full comparison.

## What changed on 19 Dec 2026

| Area | Change |
|---|---|
| DBR001 route | Developer → R&D Chief (confirm) → PM (approve or reject) → DB officer (review and receive) → DB deputy chief (agree or disagree) → DB Chief (approve, priority, officer). The R&D deputy chief and the Deputy Director no longer sign it ([development-integration.md](business-processes/development-integration.md)) |
| FQA03 / FQA04 route | R&D deputy chief → PM → R&D Chief → Deputy Director, whose approval sends the request to the QA board → QA Leader ([qa-uat.md](business-processes/qa-uat.md#who-signs-a-request)) |
| QA rejection | A QA Leader rejection goes back to the PM, who sends it back to the QA Leader (no new signatures) or returns it to Development |
| Production approval | Three steps the PM records in order: the UAT decision (business owner), the PM's approval and the Director's approval. A *no* at any step ends it as *Not approved*. The Deputy Director no longer signs production ([qa-uat.md](business-processes/qa-uat.md#production-approval-and-deployment)) |
| Assign Teams | New menu *Initiation & Planning → Assign Teams*: the PM assigns teams, and each chief picks up and edits their team there. Boards no longer show tickets waiting for pick-up; a notice links to the page ([backlog-action-plan.md](business-processes/backlog-action-plan.md#assign-teams-page)) |
| Init and charter links | On Assign Teams a ticket links to its project initialization, or to its charter once it has one |
| Reference documents | A ticket's MoM, DT or Change Request is uploaded; the system files it under the ticket's share-drive folder |
| Document Tracking | Documents are uploaded into the version's or ticket's share-drive folder. New status *Not required* ([project-management.md](business-processes/project-management.md#document-tracking)) |
| Required for FQA | When the R&D deputy chief signs an FQA03 (the R&D Chief when the project has no deputy) they tick the documents the release must provide. After the QA Leader approves, *Document Tracking → Required for FQA* lists each one as Missing, Soft copy only, Collected or Not required, with search and filters, and the PM gets a Work Package item to collect what is missing ([qa-uat.md](business-processes/qa-uat.md#documents-the-release-must-provide-fqa03)) |
| FQA03 print | Section V (soft and hard copy) is filled from the same document states, the charter included |
| Only finished work to QA | An FQA03 (beta or release) or FQA04 can include only features and updates whose tasks are all Done, and Done tasks. Unfinished ones are greyed out and listed under *Not in this build yet*; their status can be changed in the dialog, or on the board ([qa-uat.md](business-processes/qa-uat.md#raise-a-qa-request)) |
| DBR001 and the Database team | The DB Chief's approval also picks up the Database team on the ticket (added, picked up or reopened) and creates one Database task for the officer. *Record result* closes both; finishing the task asks for the result. The officer list puts the project's crew first; *Record result* in Work Package goes to the officer, not every DB member ([development-integration.md](business-processes/development-integration.md#the-db-chiefs-approval-is-the-database-teams-pick-up)) |
| Development → Requests | Choose QA requests or DB requests first, each with its colour and counts (open, need you); the list has its own buttons, Needs you / Open / Finished / All and a search. Signing routes are drawn as steps: signed, rejected, waiting now, to come |
| Presentation and flow PDFs | The deck and the two flow PDFs in [docs/output](../output/) follow the 19 Dec routes |

## What changed on 18 Dec 2026

| Area | Change |
|---|---|
| QA route | The QA Leader alone receives, reviews and approves or rejects FQA03 and FQA04; the QA deputy chief and QA Chief steps are gone. DBR001 keeps the DB Leader, DB deputy chief and DB Chief ([qa-uat.md](business-processes/qa-uat.md#who-signs-a-request)) |
| QA board | QA starts only from an FQA03 or FQA04 the PM approved: the PM can tick QA but has no *Start now* or *Reopen* for it. The QA card lists its FQAs with their review status ([qa-uat.md](business-processes/qa-uat.md#the-ticket-on-the-qa-board)) |
| QA tasks | The QA Leader's approval makes one QA task per item; it follows the item's tester, result and verification. Hand-made QA tasks go under a requested item or *Other* ([qa-uat.md](business-processes/qa-uat.md#qa-tasks)) |
| RQA05 | One per FQA. Dates and hours come from the QA tasks and submitted timesheets; the print has one IV.2 block per tester. *Issue RQA05* is also on the QA card ([qa-uat.md](business-processes/qa-uat.md#the-rqa05-result-report)) |
| Features | An initialization needs at least one feature or update, and every timeline task one of them. *Break down* opens only after the finalize; a Development task left unpicked is *Other*. Task cards and the Task List show what each task belongs to ([project-management.md](business-processes/project-management.md#project-initialization)) |
| Development card | *＋ FQA03* and *＋ FQA04* on cards In Progress, In Review or Done, with the ticket and project version chosen; a ticket counts when one project card qualifies |
| Done labels | Each board says what Done means: Development ready to request QA; QA testing finished and RQA05 ready to issue; DB ERD handed to Development; Training given; video and instruction finalized; Deployment rolled out ([backlog-action-plan.md](business-processes/backlog-action-plan.md)) |
| UAT activity | Opens when the QA Leader approves the FQA, closes when the RQA05 is issued. A Done QA card opens its issued RQA05s |
| Current flow PDFs | [docs/output](../output/) has the current design as a business flow (2 pages) and a system flow (5 pages), in the format of the target flow design; their sources, and the gap review's, are in [docs/output/source](../output/source/) |
| Sample data | AP-039's QA card is Done with FQA04-2026-044 ready for its RQA05. Every FQA is on a ticket and tests features of its version: betas a part, the final release all, FQA04 the updates. New tickets AP-038 to AP-042; AP-035 has its initialization; TSK-004 is on AP-031 |

## What changed since 16 Dec 2026

| Area | Change |
|---|---|
| Request route | DBR001, FQA03 and FQA04 follow the paper signers: the project's R&D deputy chief, the R&D Chief, the Deputy Director (approves or rejects in the system), the PM's final review, then the receiving leader, deputy chief (agree or disagree) and chief. A rejection returns the request to Development; a disagreement goes on to the chief ([qa-uat.md](business-processes/qa-uat.md#who-signs-a-request)) |
| Paper forms | The request dialog follows the paper DBR001 V1.9, FQA03 V1.2.1 and FQA04 V1.1.2 sections; each request prints as its paper form with the recorded signatures |
| RQA05 | QA completes the RQA05 V1.1.1 (transactions, bugs and pie chart, per-function grade) and prints it. Production approval for FQA03 and FQA04 is the paper RQA05, signed by the QA Chief, the Deputy Director covering QA and the Director; the PM records both decisions |
| Organisation | Deputy chiefs for every bureau. A deputy chief covers the projects their chief assigns; *Also leads projects* gives them their team's leader role. Deputy Directors lead bureaus or some teams. Management, PMs and Coordinators have no bureau ([actors-and-roles.md](actors-and-roles.md#deputy-chiefs-and-deputy-directors)) |
| Administration | Merged into three menus: Officers & Roles, Bureaus & Deputies, System Settings. *Add officer* is a dialog with checks (unique email and name, bureau, one chief per bureau). The account-role → PMS-role mapping is read-only. Deputy chiefs by project handle hundreds of projects: one bureau at a time, filter, search, bulk assign, 50 per page ([administration.md](business-processes/administration.md)) |
| Menus | A chief no longer sees the Deputy Directors tab. A deputy chief sees only their own bureau's team menus |
| Boards | One card per project crew for every team but BA: each card moves on its own; the team rolls up from its cards ([backlog-action-plan.md](business-processes/backlog-action-plan.md#one-card-per-project)) |
| Initialization gate | Per project: a card waits for the initialization covering its project; a project left out of another initialization of the same ticket needs none of its own ([project-management.md](business-processes/project-management.md#project-initialization)) |
| Features and updates | New step 8 of project initialization. Each feature or update gets a reference (project code, F or U, a number per project, e.g. `DICT-WEB-TCM-F1`) that developers put in their commit messages; the commits show as its history. Tasks sit under features (timeline, breakdown, task edit), and the QA request lists the features to test with their tasks below |
| Sample data | Cases for every use case: AP-034 to AP-037, UP-014 to UP-016, CH-016, CH-017, risks, tasks, documents, VER-015, a Critical project, a draft timesheet; every request route case; AP-037 has three features with commits and five tasks |

## What changed on 16 Dec 2026

| Area | Change |
|---|---|
| Project initialization | Follows the paper *Initiation-Timeline* template in 8 steps: projects, problem and objective, scope and deliverables (with dimension), risks, Development team, needs (six Yes / No / Don't know questions), dates and remark, timeline. Size and effort are gone; the timeline replaces them. The leader and the PM can save a draft ([project-management.md](business-processes/project-management.md#project-initialization)) |
| Timeline | One card per task: item and project (a related project too), team and owner, predecessor, days, start, finish. Finish dates skip weekends and public holidays; tasks over 10 working days are flagged. Tasks move up and down; predecessors follow |
| Public holidays | System Settings → Public holidays, used by every timeline ([administration.md](business-processes/administration.md#system-settings-audit-and-look)) |
| Charter template | Create charter opens the paper template in 6 steps (projects, project and sponsor, problem and objective, scope and deliverables, project resource, timeline). Fields are filled in from the system and can be revised; Save draft keeps it for later. The *Teams and tasks* step is gone: the timeline names the teams |
| Charter page and print | Nine numbered sections as on paper, Edit charter, and a printed timeline annex with a month chart and three signatures. A change to any section, the resource or the timeline after approval is signed again |
| Add charter | Lists only finalized initializations without a charter, grouped by ticket |
| Delivery plan | Templates are New system, Enhancement and Fix bug; each activity can take a start date |
| Sample data | AP-028-1 has the new initialization fields, a risk and a two-task timeline; CH-014 has a sponsor, owner, problem and reference |
| Sign-off form | The sign-off has a *Sign-off form* tab and prints DICT's paper Project Sign-off: header, planned and actual development dates with durations in working days and weeks, objective / scope / deliverables, project resource with SDLC weights (each person's share of timesheet hours, frozen when the PM signs), four comments the PM ticks with the system's suggestion, and the Deputy Director's and Director's signatures. The PM's signature is kept but not printed; the request date is the day the PM signs ([sdlc-workflow.md](business-processes/sdlc-workflow.md#the-sign-off-form-dicts-paper-project-sign-off)) |
| Sign-off samples | One sign-off per status: SO-028 Draft, SO-027 Returned, SO-026 Waiting for Deputy Director, new SO-029 (HomeTax v2.1) Waiting for Director, SO-021 Signed Off; timesheets for HRS v1.0.0 and ToI e-Filing v1.3.4 |
| Edit pick-up | The chief can change a pick-up while the team is Assigned, In Progress or In Review: people, lead, projects, BA codes and weights. The status stays; work already started cannot be removed; the change goes into the ticket history ([backlog-action-plan.md](business-processes/backlog-action-plan.md#edit-pick-up-change-the-crew-after-pick-up)) |
| Edit pick-up as admin | The administrator can also correct a pick-up after the team is Done; the dialog warns, and the history marks it *admin override*. BA codes saved before Flow and UI/UX stages stay one card when edited ([backlog-action-plan.md](business-processes/backlog-action-plan.md#edit-pick-up-change-the-crew-after-pick-up)) |
| Sign-off list | No Edit; filters (With the PM, With management, Signed off); signature line, actual finish against plan, tickets and what to note; *Add Sign-off* picks a version ready to close; *Record signed copy*; Delete only on a Draft ([sdlc-workflow.md](business-processes/sdlc-workflow.md#the-sign-off-list-and-add-sign-off)) |
| Charter list and page | No Edit in the list; *Change PM* and *Record signed copy* on the charter page; Delete only on a Draft. Deleting frees the initializations and removes the still-Waiting teams the charter added; tasks stay ([project-management.md](business-processes/project-management.md#project-charter)) |
| Delete confirmation | Says what goes and what stays before anything is deleted: for a charter, ticket by ticket; for a sign-off, that the version goes back to Add Sign-off; for a signed record, who signed it |
| Sample data | VER-014 Receiving Payment System v1.2 is released (FQA03-2026-024) and ready for sign-off |

## What changed since 15 Dec 2026

| Area | Change |
|---|---|
| Style | A third *Route line* style: the menu is one coloured line per lifecycle phase, with a station for each screen ([styles.css](../../css/styles.css), `html[data-skin=line]`) |
| Project lead | Each team has a **Project lead** per project, with an optional **Co-lead**. This is a label for that project; it is not the *Team Leader* account role and gives no extra permissions ([actors-and-roles.md](actors-and-roles.md#project-lead-and-team-leader)) |
| Project teams | Project Detail has *Teams on this project*: each chief saves the lead, co-lead and members of their team for the project. Business Analyst is saved per BA code ([project-management.md](business-processes/project-management.md#teams-on-a-project)) |
| Pick-up | One block per project, each with its own crew. The project box searches; the crew list searches; blocks start from what earlier teams recorded; a version shows only when a team recorded it ([backlog-action-plan.md](business-processes/backlog-action-plan.md#4-chief-picks-up-the-team-and-chooses-the-crew-per-project)) |
| Business Analyst | A BA code in use brings back its project and latest crew; a new code starts from the project's latest BA code or the project's leader ([business-analysis.md](business-processes/business-analysis.md)) |
| Project initialization | The draft starts from the projects already recorded. The version is typed, optional, and always new (next versions are suggested; one the project already has is refused). Related projects can name a version. Related teams show who is already on the ticket; the PM verifies them and can start the waiting ones ([project-management.md](business-processes/project-management.md#project-initialization)) |
| Data | A ticket's projects are derived from what teams recorded (BA codes, project crews, initializations) and are no longer typed into the ticket. Teams that picked up carry one crew per project in the sample data. A project's lead lives in one place, the saved project team; the old *Project leads* field is gone from the project form |
| Combined charter | One charter covers several finalized initializations of the same ticket. The PM picks a *base project* (its version, PM and SDLC plan) and ticks the others, in *Create charter*, *Change combined projects* or the Add Charter form. The base version's sign-off closes all of them. Version Detail reads *Planned in charter … (base: …)* ([project-management.md](business-processes/project-management.md#project-charter)) |
| Charter review | When the charter is made, the PM reviews and revises each covered project's teams (add; remove while Waiting) and tasks (add, edit or remove while Not Started). Changes go into the ticket history. *Replaced on 16 Dec 2026 by the charter's Timeline step* |
| Sample data | AP-033 has three finalized initializations (HomeTax Web v2.2, ToI Admin v1.1, ToI e-Filing v1.3.5) with no charter, to try combining |

## What changed since 10 Dec 2026

| Area | 10 Dec 2026 | 15 Dec 2026 |
|---|---|---|
| Roles | 9 view-as roles; account role had no effect | 30 roles by bureau and team; account role + team give the PMS role; permissions and menus configurable |
| Ticket teams | 5 teams | 9 teams, the same as the team pages |
| Management decisions | A status field the PM edited | *Record decision* with outcome, who decided, decision date and reference |
| Charter and sign-off | A status field | Three signatures in order; the Director's signature approves the charter (baseline) or closes the version |
| SDLC plan | Separate SDLC Workflow screen | Planned in the charter; locked while signing; baseline after approval; progress on Version Detail → Delivery |
| QA | One hardcoded request (ABC v1.0.0) | FQA03 / FQA04 per ticket and version, numbered betas, RQA05, DBR001 for the DB team |
| Business analysis | Generic team page | BA codes per project, Flow and UI/UX cards, user demo, *printed* as Done |
| Progress | Typed by hand | Task % rolls up to the version; PM override needs a reason |
| Timesheet | Single entries, approved by PM or chief | Weekly sheets filled from tasks; chief reviews, PM approves, either returns |
| Reports | 6 of 7 tabs fixed data | 7 of 8 tabs live; GitLab still sample |
| Work Package | — | Every step waiting for the selected role, most urgent first |

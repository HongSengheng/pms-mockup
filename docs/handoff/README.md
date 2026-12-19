# Enhance the existing PMS with the DICT SDLC workflow

You are working in DICT's **existing PMS**, the production system. It does not yet support the SDLC workflow that DICT designed in a clickable prototype (**DICT-PMS prototype**). Your job is to bring that workflow into the existing system.

- **What to build** comes from the prototype and its business and system flows.
- **How it looks and behaves** comes from the existing system: its UI components, layout, navigation, forms, tables, dialogs, wording style and permissions model.

Do not copy the prototype's HTML, CSS or visual style. The prototype shows *what* the screens must do; the existing system decides *how* they look.

Work in two phases with a stop in between:

1. **Design the menus and screens** (no functional code). Wait for the user's confirmation.
2. **Build the functionality**, one menu at a time.

**Scope.** The six SDLC menus are the main work: **Dashboard, Work Package, Work Queue, Initiation & Planning, Execution, Release & Handover.**

For everything else the workflow needs, such as officers, bureaus and teams, deputy chiefs, Deputy Directors, roles and permissions, menu access, public holidays, documents, sign-off or reports, start from the existing system:

- **Adapt** an existing screen or menu when one already does the job (for example, add a bureau and team field to the existing user screen).
- **Add** it where it fits best in the existing navigation when nothing covers it. It does not have to sit where the prototype puts it (the prototype's Project Control, Reports and Administration menus).

Record each of these choices in the design document (`02-menu-and-screen-design.md`), with the reason for it, so the user can confirm it in Phase 1.

---

## 1. Sources of truth

Ask the user where the prototype folder is if it is not next to this file. Read these before anything else, in this order:

| Source | Path in the prototype | Use it for |
|---|---|---|
| Business flow (2 pages) | `docs/output/pms-current-business-flow.pdf` | The lifecycle in 9 steps, and who approves what |
| System flow (5 pages) | `docs/output/pms-current-system-flow.pdf` | Each flow as boxes and arrows, with the system's rules beside it |
| Business analysis index | `docs/business-analysis/README.md` | What changed, and the status of each area |
| Actors and roles | `docs/business-analysis/actors-and-roles.md` | Roles, permissions and default menus |
| Business processes | `docs/business-analysis/business-processes/*.md` | Each process in detail: steps, rules, states, edge cases |
| Traceability matrix | `docs/business-analysis/traceability-matrix.md` | Every use case (UC-01 to UC-91) with its screen and code |
| Working prototype | `index.html` (open it in a browser; no server needed) | How each screen behaves. Use *View as role* and *Acting as* in the top bar to see each role. |
| Prototype code | `js/*.js` | The exact rules when a document is unclear (file map in section 8) |

When the documents and the prototype disagree, the prototype's behaviour wins. Note the difference in your design document.

---

## 2. Rules for this work

- **Follow the existing system first.** Reuse its components, page layout, menu system, table and form patterns, dialogs, notifications, date formats, permission checks, API style, data access and test setup. When the existing system has no component for something (for example a signing-route stepper), build it from the existing building blocks in the same style. Do not bring in a new UI library.
- **Map before you build.** For every target feature, find what the existing system already has: same screen, similar screen, or nothing. Extend before you add. Do not create a second version of a screen that already exists.
- **Existing fields first.** Build each page's fields from the existing system's records and fields first: for example its project information, project versions, tickets, users and documents. Use the existing field names, types, lists of values and validation. Add a new field only when the workflow needs something no existing field holds, and say why in the design document. Do not add a prototype field that only repeats an existing one under another name.
- **Server-side for real.** The prototype keeps everything in the browser (localStorage) and checks permissions only on screen. In the existing system, every rule, state change and permission check runs on the server. The screen only shows what the server allows.
- **Keep existing data working.** Add migrations for new tables and fields. Existing projects, tickets and users must keep working, with sensible defaults for new fields.
- **Do not copy the prototype-only parts:**
  - *View as role* and *Acting as*. The real login decides the user, role and officer.
  - Sample data, and the *Style* picker (the prototype has three visual styles).
  - Simulated Jenkins and GitLab, and simulated uploads (the prototype builds a share-drive path but stores no file).
  
  Ask how the existing system handles each of these.
- **Ask, don't guess,** when a business rule is unclear or the existing system works differently from the prototype. Collect the questions and ask them together.
- **Report honestly.** Say what is done, what is partial and what is not started. Never mark a flow done without running it.

---

## 3. Phase 1: design the menus and screens (stop for confirmation)

The goal is a design the user can review, before any functionality is built.

### Step 1. Learn the existing system
- The menu, routing and layout, the main components, and how a typical list page, detail page, form and dialog are built.
- The data model for projects, versions, tickets or requests, tasks, users, roles and permissions.
- How approvals, statuses, history and notifications work today.

### Step 2. Gap analysis
Write `docs/sdlc-enhancement/01-gap-analysis.md`. For each of the six menus, give a table:

| Target capability (from the prototype) | Use case | Existing system today | Gap: none / extend / new | Notes |
|---|---|---|---|---|

Then add two more tables:

- **Supporting features outside the six menus** (see *Scope*): the same columns, plus *Placed in*: the existing screen it adapts, or where in the navigation it is added.
- **Roles** (see section 6): prototype account role → its PMS role(s) → the existing role → reuse / extend / new.

### Step 3. Menu and screen design
Write `docs/sdlc-enhancement/02-menu-and-screen-design.md`. For each menu:

- **Menu placement:** where it sits in the existing navigation, its sub-items, and which roles see it.
- **Screen flow:** for each screen, how the user gets there, what they see first and where each action leads. Draw it in Mermaid.
- **Each screen:** a wireframe made from the existing system's components (ASCII, or Mermaid, or a static page built from real components on a design branch, whichever the existing system makes easy). Label each part with the existing component it uses.
- **States:** empty, loading, error, *nothing waits for you*, and read-only for roles that can only look.
- **Per role:** what each role sees and can do on the screen.
- **Fields:** for each form and table, list its fields and where each comes from: *existing* (the existing record and field), *extended* (an existing field with new values or rules) or *new* (with the reason). Start from the existing fields; the prototype's fields only show what the page must cover.

### Step 4. Stop
Show the user both documents and ask them to confirm or change the design. Do not start Phase 2 until they confirm. Record their decisions at the top of the design document.

---

## 4. Phase 2: build the functionality (after confirmation)

Write `docs/sdlc-enhancement/03-implementation-plan.md` first: the data model changes, API changes, migrations and tests for each step below, in this order. Each step must work end to end before the next one starts.

1. **Foundations.** Roles, bureaus and teams, deputy chiefs per project, Deputy Directors per bureau or team, public holidays, and the audit log. Build only what the six menus need and the existing system lacks. Adjust the existing roles and permissions as section 6 describes.
2. **Work Queue.** Action Plan, Unplanned Requests, and management decisions recorded by the PM.
3. **Initiation & Planning.** Assign Teams, Business Analyst, Project Initialization, Project Charter.
4. **Execution.** The team boards and tasks, DBR001, FQA03 and FQA04, and QA with UAT and the RQA05.
5. **Release & Handover.** Training, Media and Instruction boards, Deployment, production approval, Project Sign-off.
6. **Work Package and Dashboard.** These read from everything above, so they come last.

For each step: show the user the result running, list what passed, and get a yes before the next step.

---

## 5. The target workflow

This is a summary. The documents in section 1 hold the detail and are the reference.

### 5.1 People

- **Management.** The Director and the Deputy Directors decide on paper or in meetings, and the PM records each decision with who decided, the date and a DT or MoM reference. One exception: the Deputy Director approves FQA03 and FQA04 in the system, and that approval sends the request to QA.
- **PM and Coordinator.** The Coordinator has the PM's rights for tickets, projects, documents and planning, but does not finalize, sign, record decisions or approve timesheets.
- **Bureaus and their teams.** Each bureau has a chief and deputy chiefs. A deputy chief covers the projects their chief assigns them, and most also lead projects. The nine SDLC teams each have a leader and members:

| Team | Bureau |
|---|---|
| Business Analyst | R&DB |
| Development | R&DB |
| Database | DMB |
| Quality Assurance | QAB |
| Security | ITIB |
| Deployment | ITIB |
| Instruction | ITSB |
| Media | MMB |
| Training | TRNB |

- **Project lead.** A label per project. It does not grant permissions.
- **Administrator.** Can do everything and override locks; every override is logged.

### 5.2 Lifecycle (business flow)
1. **Register.** The PM registers an Action Plan item or an Unplanned Request, with its DT or plan reference. The PMS reference is never reused.
2. **Decide.** Management decides; the PM records it. Anything other than an approval needs a reason. A deferred request comes back for a new decision.
3. **Assign Teams** (under Initiation & Planning). The PM assigns any of the nine teams, to start now or later. Each chief picks up their team on the same page and chooses a crew (project lead, co-lead, members) for each project. The page links each ticket's initialization, or its charter once it has one. Boards show only work that has been picked up. QA cannot be started by hand.
4. **Business Analyst.** One card per BA code: Flow, then UI/UX, a demo to users, then printed. Done means the document is printed. Codes share a ticket by weight %.
5. **Project initialization.** The Dev Leader drafts it in eight steps, following DICT's paper template:
   1. projects;
   2. problem and objective;
   3. scope and deliverables;
   4. risks;
   5. the Development team;
   6. six Needs questions (Yes / No / Don't know);
   7. dates;
   8. the timeline: tasks in working days with predecessors, skipping weekends and public holidays.
   
   Each version has features and updates, each with a reference such as `DICT-WEB-TCM-F1` that developers put in their commit messages. The PM finalizes it, which creates the version and its tasks, or returns it. Development breaks work down only after the finalize; a task under no feature is *Other*.
6. **Charter** (when the Needs answers require one). Pre-filled from the initialization in six steps. Signed by the PM, then the Deputy Director, then the Director (recorded by the PM). The Director's signature freezes the plan as the baseline. A changed charter is signed again.
7. **Development.** Tasks sit under the features and updates. Done means the project is ready to request QA.
8. **Requests** (section 5.3): DBR001 for database work, and FQA03 or FQA04 for QA.
9. **QA and UAT.**
   - The QA Leader's approval of an FQA opens UAT and creates one QA task per item.
   - Testers record Pass or Fail, and the QA Leader verifies.
   - A failure is fixed and retested on the same request.
   - One RQA05 per FQA; issuing it closes UAT.
   - Betas are numbered per version, and a tested beta can be kept as a test build.
10. **Production approval.** The PM records three steps in order, each with its date: the UAT decision (business owner), the PM's approval, then the Director's approval. A *no* at any step needs a reason and ends it as Not approved.
11. **Deployment.** The Deployment team records the release as released, or as failed with a reason and then retries.
12. **Sign-off and closure.** Once every ticket of the version is completed, the PM prepares the sign-off: planned against actual dates, the project resource with SDLC weights, and four comments. The PM signs, then records the Deputy Director's and the Director's signatures. Only the sign-off closes a version.

### 5.3 Request routes (signed in the system)

| Form | Route | Notes |
|---|---|---|
| **DBR001** (DB request) | Developer raises → R&D Chief confirms → PM approves or rejects → DB officer reviews and receives → DB deputy chief of the project agrees or disagrees (skipped if none; a disagreement goes on to the chief) → DB Chief sets the priority, approves and assigns the officer and due date, or rejects | The DB Chief's approval also **picks up the Database team** on the ticket (adds it, picks it up or reopens it) and **creates one Database task** for the officer. *Record result* closes both; finishing the task asks for the result. |
| **FQA03** (release or numbered beta) and **FQA04** (small update) | R&D deputy chief confirms → PM approves → R&D Chief confirms → **Deputy Director approves, which puts the ticket on the QA board** → QA Leader approves (UAT opens, one QA task per item) or rejects | A QA Leader rejection goes to the PM, who sends it back to the QA Leader (no new signatures) or returns it to Development. |

Rules on every route:
- Only the right role or named officer signs each step.
- A rejection or return sends the request back to Development, and resubmitting starts the route again.
- Every step goes into the ticket's history.
- Each form prints as its paper form with the recorded signatures.

FQA rules:
- **Only finished work goes to QA.** A feature or update can be included only when all its tasks are Done; a task only when it is Done. Unfinished work is shown greyed out, a beta lists it under *Not in this build yet*, and a task's status can be changed from the request dialog.
- The final release needs every Development task on the ticket Done. No beta comes after the final release request.
- **Required documents.** The R&D deputy chief ticks the documents an FQA03 must provide (the R&D Chief does it if the project has no deputy). After the QA Leader approves, the missing ones show in *Document Tracking → Required for FQA*, and the PM gets a Work Package item to collect them.

### 5.4 What Done means on each board

| Board | Done means |
|---|---|
| Business Analyst | The document is printed |
| Development | Ready to request QA |
| Database | The ERD is handed to Development, or every DBR001 on the ticket is done |
| Quality Assurance | Testing is finished and the RQA05 is ready to issue |
| Training | Training was given to the users |
| Media | The video is finalized |
| Instruction | The instruction is finalized with management |
| Deployment | Rolled out |

Each team's status rolls up from its project cards: a ticket with several projects has one card per project crew.

### 5.5 The six menus

| Menu | Screens | Key use cases |
|---|---|---|
| **Dashboard** | One per role: what is late, waiting and done, from live records | UC-52 |
| **Work Package** | Everything waiting for the current user, most urgent first, grouped: Decisions, Tickets & teams, Initialization & charters, Requests, Meetings, Timesheets, Follow-up. One button does the step. | UC-13 |
| **Work Queue** | Action Plan, Unplanned Requests, decisions, reference documents, meetings with the requester, Trace | UC-01 to UC-04, UC-11, UC-12, UC-66, UC-88 |
| **Initiation & Planning** | Assign Teams, Business Analyst, Project Initialization, Project Charter | UC-05, UC-06, UC-14 to UC-24, UC-74, UC-75, UC-79, UC-84 |
| **Execution** | Development (board, tasks, Requests tab, Build & Deploy), Database (board, DB Requests), Quality Assurance (board, QA Requests & UAT, RQA05), Security Assurance | UC-07 to UC-10, UC-39 to UC-48, UC-78, UC-80 to UC-83, UC-85 to UC-87, UC-89 to UC-91 |
| **Release & Handover** | Training, Media, Instruction, Deployment, Project Sign-off | UC-08 to UC-10 (boards), UC-36 to UC-38, UC-49 to UC-51, UC-73 |

The traceability matrix is the full list. Check the IDs above against it.

---

## 6. Adjust the existing roles and permissions

The new workflow needs more from roles than most systems have: bureau and team scope, deputies, and steps that only one named officer may sign. Adjust the existing roles and permissions model to support it. Do not build a second one. `docs/business-analysis/actors-and-roles.md` is the reference for every rule below.

### 6.1 Map, don't replace
- Keep the existing system's roles, the place where permissions are stored, and its screen for managing them. Extend them; add a role or permission only when nothing existing matches.
- Fill in the **Roles** table of the gap analysis (Phase 1, step 2): each of the prototype's nine account roles, the PMS role(s) it becomes, the existing role it maps to, and whether that is reuse, extend or new.
- A user's working role comes from their account: account role + bureau + team + *Also leads projects*. The user never picks it (the prototype's *View as role* and *Acting as* go away). A Deputy Bureau Chief who also leads projects gets their team's leader rights **and** still signs their deputy steps.

### 6.2 What each account and project must carry
| Data | Used for |
|---|---|
| Account role, bureau, and team (R&DB and ITIB have two teams each) | The working role and its scope |
| *Also leads projects* (Deputy Bureau Chief) | Gives the team's leader rights as well |
| Deputy chief per project, per bureau | Signs the deputy step of a request for that project; no deputy chief skips the step |
| Deputy Director per team (whole bureaus or some teams) | The DD covering Development approves FQA03 and FQA04 |

Place the screens that set these following *Scope*: adapt the existing user and organisation screens, or add them where they fit.

### 6.3 Permissions
- Use the 24 keys in `PERMISSIONS` (`js/pages.js`) and the *Default permissions* table of `actors-and-roles.md` as the target list. For each, use the existing permission that matches or add one with the same default roles. The administrator must be able to change every one, except that their own rights cannot be removed.
- Every check also applies its **scope**, on the server: a chief only for the teams of their own bureau, a leader or member only for their own team, and a member only for the tasks they own (`inScope`, `canMoveTask` in `js/tickets.js`).
- **Turn the fixed-role steps into permissions.** The prototype checks these against fixed roles, so its administrator cannot reassign them (gap R3 in `actors-and-roles.md`). In the existing system, make each one a permission with these defaults:

| Step | Default roles |
|---|---|
| Assign testers, verify QA results, issue the RQA05 | QA Leader, QA Chief |
| Record Pass / Fail on a QA task | QA Member (tester), QA Leader |
| Record a fix and request a retest | Dev Leader |
| Start, complete, fail and retry production deployment | Deployment Leader, Deployment Member |
| Run Build & Deploy | Dev Leader |
| Record a DB request's result (closes its Database task) | DB Chief, DB Leader; DB Member only on a request assigned to them |

### 6.4 Signing steps are not permissions
Each step of a request's route names who signs it: a role, or a named officer. The server checks it when the step is signed. The administrator can sign any step, and each such signature is logged as an override. The routes as of 19 Dec 2026:

- **DBR001:** R&D Chief confirms → PM approves or rejects → DB officer (member or leader) reviews and receives → the project's DB deputy chief agrees or disagrees (skipped if none) → DB Chief approves and assigns, or rejects.
- **FQA03 and FQA04:** the project's R&D deputy chief confirms (skipped if none) → PM → R&D Chief → the Deputy Director covering Development approves → QA Leader approves or rejects. The QA Chief does not sign them.

Rules that cross the normal permissions:
- The DB Chief's approval also picks up the Database team on the ticket and creates the officer's Database task. It is part of the approval, so it does not need the separate *pick up tickets* permission.
- The Deputy Director's approval puts the ticket on the QA board without a pick-up.
- A task's status changed from a request dialog follows the same rule as moving it on the board.

### 6.5 Menu access
- Default menus follow the *Default menus* table of `actors-and-roles.md`, in the existing menu-access mechanism.
- *Assign Teams* is new for the PM, the Coordinator, the Director, the Deputy Directors, every chief and the deputy chiefs.
- A deputy chief sees only their own bureau's team menus.
- The server refuses a page or action the role cannot see. Hiding the menu is not enough.

### 6.6 Existing users and data
- Existing users keep their access. Each new permission is seeded with its default roles; permissions the administrator already changed stay as they are.
- Existing users get the new menus once, through a migration.
- List the users who have no bureau or team yet, so the administrator can fill them in before go-live.
- History and the audit log record the **logged-in user** as well as the role (the prototype records only the role: gap R2).

---

## 7. Done checklist for Phase 2

- Every use case in scope works end to end in the existing system, for each role that has it.
- The role mapping (section 6.1) is confirmed with the user, and every account has its bureau, team and deputies set.
- The permission checks run on the server and match `actors-and-roles.md`, with the fixed-role steps turned into permissions (section 6.3).
- History and the audit log record every state change.
- Existing data still loads; the migrations are reversible or documented.
- Tests follow the existing system's practice and cover each route, including rejections, returns and the edge cases in the process documents.
- `docs/sdlc-enhancement/` lists the decisions made, the open questions and every difference from the prototype.

---

## 8. Prototype code map (for exact rules)

| Area | File |
|---|---|
| Roles, QA flow, production approval, RQA05 data | `js/workflows.js` |
| Request routes, signing, DBR001 ↔ Database team and task, Requests tab | `js/requests.js` |
| Request forms, paper prints, Document Tracking, Required for FQA | `js/requestforms.js` |
| Boards, Assign Teams, pick-up and crews, tasks, Trace | `js/tickets.js` |
| Project initialization (features, timeline) | `js/initform.js` |
| Charter | `js/charterform.js` |
| Sign-off | `js/signoff.js`, `js/signoffform.js` |
| RQA05 form | `js/rqa05.js` |
| Work Package | `js/myturn.js` |
| Registers, decisions, history, documents, permissions | `js/pages.js` |
| SDLC plan and progress | `js/sdlc.js` |
| Project teams, officer lookups | `js/roster.js` |
| Meetings with the requester | `js/meetings.js` |
| Timesheets | `js/timesheet.js` |
| Administration (officers, bureaus, deputies, menus) | `js/admin.js` |
| Navigation, data migrations | `js/app.js`, `index.html` |

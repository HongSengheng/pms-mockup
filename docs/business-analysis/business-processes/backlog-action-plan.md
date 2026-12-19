# Department backlog: Action Plan, Unplanned Requests and team work

**Menu:** Work Package (`myturn`); Work Queue → Action Plan (`action`), Unplanned Requests (`unplanned`); each team's menu → Board
**Files:** [js/pages.js](../../../js/pages.js) (registers, decisions, history), [js/tickets.js](../../../js/tickets.js) (team assignment, pick-up, boards, tasks, trace), [js/myturn.js](../../../js/myturn.js)
**API:** none (client-side only)

Every Action Plan item and Unplanned Request is a **ticket**. A ticket carries its team assignments (`assign`), the project initialization drafted for it (`inits`) and a timeline of every step (`history`) ([js/tickets.js:1397-1401](../../../js/tickets.js#L1397-L1401)).

## Current implementation

### 1. Register an Action Plan item

| Step | Actor | Detail | Status |
|---|---|---|---|
| Open *＋ Add Action* | Project Manager, Project Coordinator | Title (KH and EN), priority (Critical, High, Normal, Low, Lowest), planned start and finish, status, responsible bureau(s), Deputy Director(s) with one marked **P**, expected outcome, reference documents (type, title, share-drive path) ([pages.js:420](../../../js/pages.js#L420)) | Implemented |
| Generate reference | System | `AP-nnn`, never reused after a delete (`newReference`, [pages.js:903-909](../../../js/pages.js#L903-L909)) | Implemented |
| Record management's approval | Project Manager | Management approves the Action Plan outside the system. Choosing *Approved* opens *Record decision*: who decided, the decision date (not in the future) and a reference such as "Action Plan 2026 · MoM 12 Jan 2026" (`DECISIONS.actions`, `decideDialog`, [pages.js:614-650](../../../js/pages.js#L614-L650)) | Implemented |
| Record history | System | "Registered", "Management decision recorded", "Status changed Old → New" | Implemented |

```mermaid
flowchart TD
  S(["Planned work identified"]) --> A1
  subgraph PM["Project Manager"]
    A1["Add Action:<br/>titles KH/EN, priority, dates, bureaus,<br/>Deputy Directors (P), outcome, references"]
    A3["Record decision:<br/>Approved, by whom, date, reference"]
    A5["Assign teams"]
  end
  subgraph MG["Management (outside the system)"]
    M1["Approves the action<br/>(Action Plan, meeting)"]
  end
  subgraph SYS["System"]
    A2["Generate AP-nnn<br/>Status Draft<br/>History: Registered"]
    A4["Status Approved<br/>Date and who show under the status<br/>History: decision recorded"]
  end
  A1 --> A2 --> M1
  M1 -.->|"PM records it"| A3 --> A4 --> A5
  A5 --> T(["Team assignment"])
```

Action statuses: `Draft`, `Approved`, `In Progress`, `Completed`, `On Hold`. A Draft action shows in the PM's Work Package as a decision to record. A ticket can be assigned when it is not Draft or On Hold (`isApproved`, [tickets.js:34](../../../js/tickets.js#L34)).

### 2. Register an Unplanned Request and record the decision

Fields ([pages.js:421](../../../js/pages.js#L421)): title (KH and EN), DT number, requesting unit (external units DAGA, DSMT, DLT, internal bureaus, or a typed unit), requested date, responsible bureau(s), Deputy Director(s), reason (Security issue, Regulatory change, Production incident, Other), priority, planned and actual dates, decision, status after approval, impact and reference documents.

**Reference documents** (changed 19 Dec 2026). Each one has a type (MoM, DT or Change Request), a title and an uploaded file. The system stores the file on the share drive in the ticket's folder, `P:\DICT-DEV-PROJECT-MANAGEMENT\Unplanned Requests\〈id〉 〈title〉\` (Action Plans for an Action Plan item), and keeps the path. Picking a file fills an empty title from the file name. A document without a type, a title or an uploaded file is refused (`refRow`, `refPicked`, `refFolder`, [pages.js:871-918](../../../js/pages.js#L871-L918)).

```mermaid
flowchart TD
  S(["Urgent or new work"]) --> U1
  subgraph PM["Project Manager"]
    U1["Add Request"]
    U3["Record decision:<br/>outcome, who decided, date,<br/>reference; reason unless Approved"]
  end
  subgraph SYS["System"]
    U2["Generate UP-nnn<br/>Decision: Pending Director<br/>Work Package: decision to record"]
    U4["History: decision recorded<br/>Audit log entry"]
  end
  subgraph MG["Management (outside the system)"]
    D1["Decides"]
  end
  U1 --> U2 --> D1
  D1 -.->|"PM records it"| U3 --> U4 --> DEC{"Decision"}
  DEC -->|"Approved"| T(["Team assignment"])
  DEC -->|"Rejected"| E1(["Stops"])
  DEC -->|"Deferred"| U2
```

Decision values: `Pending Director`, `Approved`, `Rejected`, `Deferred`. The status after approval is `Not started`, `In Progress`, `Completed` or `On Hold`. Its work cannot start or complete until the decision is Approved (`notReadyToComplete`, [pages.js:762-768](../../../js/pages.js#L762-L768)). **Status: Implemented.**

### 3. Assign SDLC teams to a ticket

The PM opens *Assign teams* on an approved ticket, from the ticket or from the [Assign Teams page](#assign-teams-page) (`assignDialog`, [tickets.js:217](../../../js/tickets.js#L217)). Any of the nine teams can be ticked: Business Analyst, Development, Database Management, Quality Assurance, Security Assurance, Training, Media, Instruction and Deployment (the same order everywhere: menu, role picker, Trace). An *SDLC* box ticks all of them. For each team the PM chooses **Start now** (sent to its chief) or leaves it waiting.

**Quality Assurance is the exception** (decided 18 Dec 2026). The PM can tick it, but it has no *Start now* and no *Reopen*: it waits, with the note *Starts with an FQA request*, until the Deputy Director approves an FQA03 or FQA04 for the ticket (changed 19 Dec 2026; it was the PM's approval). That approval opens it for the QA Chief ([qa-uat.md](qa-uat.md#the-ticket-on-the-qa-board)).

```mermaid
flowchart TD
  S(["Approved ticket"]) --> P1
  subgraph PM["Project Manager"]
    P1["Open Assign teams"]
    P2{"For each team"}
    P3["Start a waiting team"]
    P4["Reopen a Done team"]
  end
  subgraph SYS["System"]
    S1["Team added as Open<br/>History: starts now"]
    S2["Team added as Waiting<br/>History: waits for the PM"]
    S3["Team removed<br/>History: Removed"]
    S4["Ticket → In Progress<br/>when any team is not Waiting"]
    S5["Assign Teams → To pick up,<br/>and Work Package, for the team's chief"]
  end
  P1 --> P2
  P2 -->|"Tick + Start now"| S1
  P2 -->|"Tick only"| S2
  P2 -->|"Untick a Waiting/Open team"| S3
  S2 -.->|"later"| P3 --> S1
  S1 --> S4 --> S5 --> C(["Chief pick-up"])
  C -.->|"after Done"| P4 --> S1
```

Rules from `confirmAssign` ([tickets.js:241](../../../js/tickets.js#L241)):

- A team that is Assigned, In Progress or In Review cannot be removed.
- A Done team can be reopened; it goes back to Open. QA is not reopened by hand: the next approved FQA reopens it.
- Teams added later by project initialization join as Waiting, or as Open when the PM ticks *Start now* while finalizing (never QA). A team already on the ticket keeps its status; the project is recorded on it and in the history (`approveInit`, [tickets.js:1151](../../../js/tickets.js#L1151); see [project-management.md](project-management.md#project-initialization)).

**Status: Implemented.**

### Assign Teams page

Added 19 Dec 2026. *Initiation & Planning → Assign Teams* is the one place where the PM assigns teams and where each chief picks up their team (`assignPage`, `assignCell`, `initDocLinks`, [tickets.js:1579-1623](../../../js/tickets.js#L1579-L1623)). It replaced the pick-up cards on the team boards. The PM, the Coordinator, the Director, the Deputy Directors, the chiefs and the deputy chiefs have the menu.

| Tab | Shows |
|---|---|
| To assign | Approved tickets with no team yet |
| To pick up | Teams that are Open: a chief sees only their own teams; everyone else sees every Open team |
| Working | Tickets with a team picked up and not yet Done |
| All | Every approved ticket |

Each row has the ticket (id, priority, *Unplanned* for an unplanned request, and for the PM *Assign teams* or *Change teams*), the title with links to the ticket's project initialization (*View init*), replaced by its charter once it has one, and one column per team. A team cell shows the team's status, with *Pick up* for the chief while it is Open and *Edit* while the chief can still change the crew (`canEditPick`, [tickets.js:523](../../../js/tickets.js#L523)). Both open the pick-up dialog in section 4.

The Database team is also picked up by the DB Chief's approval of a DBR001: the approval adds, picks up or reopens it with the assigned officer, so it shows under *Working* without a separate pick-up ([development-integration.md](development-integration.md#the-db-chiefs-approval-is-the-database-teams-pick-up)).

The team boards show only teams that have been picked up. When tickets wait for pick-up, the board shows a notice with the count and a link to *Pick up on Assign Teams* ([tickets.js:954](../../../js/tickets.js#L954)). Work Package and Trace still offer the pick-up.

**Status: Implemented.**

### 4. Chief picks up the team and chooses the crew per project

The chief of the team's bureau opens *Pick up* on the [Assign Teams page](#assign-teams-page) (`pickDialog`, [tickets.js:356](../../../js/tickets.js#L356)). The ticket summary is on the left. On the right is **one block per project the ticket touches**, each with its own crew. Business Analyst is different: it picks up per BA code ([business-analysis.md](business-analysis.md)).

```mermaid
flowchart TD
  S(["Team is Open on a ticket"]) --> B1
  subgraph CH["Bureau chief"]
    B1["Open Pick up"]
    B2["Check the project blocks<br/>(search to change or add a project)"]
    B3["Revise each crew:<br/>Project lead, Co-lead, Members, P"]
    B4["Pick up"]
  end
  subgraph SYS["System"]
    S1["Start each block from what earlier teams recorded"]
    S2["Fill each crew: the project's saved team,<br/>else the project's leader"]
    S3["Validate: a project lead per block,<br/>no project and version twice"]
    S4["Save one crew per project;<br/>team → Assigned; history"]
  end
  B1 --> S1 --> S2 --> B2 --> B3 --> B4 --> S3 --> S4
```

**Where the blocks start from** (`definedProjects`, [tickets.js:303](../../../js/tickets.js#L303)). A pick-up starts from what the teams before it recorded:

| Team | Projects chosen at the start |
|---|---|
| Development | The projects of the ticket's BA codes. Development has no version here: the version is set in its project initialization. Empty if BA has not recorded a project. |
| Quality Assurance, Database Management | Development's project initialization, the finalized project versions, Development's own pick-up, the BA codes, and the requests Development raised (FQA03 / FQA04 for QA, DBR001 for Database). |
| Security, Training, Media, Instruction, Deployment | The same, without requests. |
| Business Analyst | One block per BA code; see [business-analysis.md](business-analysis.md). |

**Rules in a block**

| Rule | Detail | Evidence |
|---|---|---|
| Project | A type-to-search box over every project. A name that is not in the list is refused. | `projBlock`, `validProject` [tickets.js:292](../../../js/tickets.js#L292), [roster.js:115](../../../js/roster.js#L115) |
| Version | Teams after Development see a read-only version, shown only when a team recorded it (initialization, finalized project, request). Otherwise *Version not known yet*; nothing is guessed. | `autoVersion` [tickets.js:300](../../../js/tickets.js#L300) |
| Roles | Each officer is *Not on it*, *Member*, *Co-lead* or *Project lead*. One project lead is required, there is at most one co-lead, and one member can be marked **P** (main focus). A new lead moves the old lead to Co-lead when that place is free, else to Member. A new co-lead moves the old one to Member. | `crewList`, `crewRole` [tickets.js:263](../../../js/tickets.js#L263), [tickets.js:377](../../../js/tickets.js#L377) |
| Who is listed | The team's own leader and members first. The bureau's other officers are one click away (*Show n other officers*) and are searched too. Directors and the PM staff are not listed. A search box appears when there are more than four officers; anyone already given a role stays visible. | `crewMore`, `crewFilter` [tickets.js:276](../../../js/tickets.js#L276), [roster.js:176](../../../js/roster.js#L176) |
| Fill order | The project's saved team (Project Detail → *Teams on this project*), else empty. The saved team is the only place a project's lead is kept. A note says where it came from. A crew the chief has edited is never overwritten when the project changes. | `prefillProject`, `markProjectLead` [roster.js:132](../../../js/roster.js#L132), [roster.js:182](../../../js/roster.js#L182) |
| Save | One crew per project and version (`crews`). The ticket-level leader, co-lead and members are kept as a summary. The same project and version twice is refused. With several blocks every block needs a project. A single block with no project saves one crew for the whole ticket, for a ticket whose project is not known yet. | `confirmPick` [tickets.js:444](../../../js/tickets.js#L444) |
| Project lead is not Team Leader | *Project lead* is a label for one project. It does not change what the person may do; permissions follow the account role. | [actors-and-roles.md](../actors-and-roles.md#project-lead-and-team-leader) |

| Step | Actor | Detail | Evidence |
|---|---|---|---|
| Pick up | The chief of the team's bureau | Blocks and crews as above | `pickDialog`, `confirmPick` |
| Edit pick-up | The chief of the team's bureau (and the administrator) | Change the crew later; see below | `pickDialog(id, team, true)` |
| BA pick-up | R&D Chief | One block per BA code instead of one per project | [business-analysis.md](business-analysis.md) |
| Remark | Chief | An optional remark is kept in the ticket history. | `stepRemark` [pages.js:886](../../../js/pages.js#L886) |

#### Edit pick-up: change the crew after pick-up

After pick-up the chief can still change who works on the ticket: someone leaves or goes on leave, the work touches another project, or BA needs another code. *Edit* is in the team's cell on the [Assign Teams page](#assign-teams-page) and beside the team in Trace; it is no longer on the board cards (changed 19 Dec 2026). It opens the same dialog filled with what was saved (`pickDialog(id, team, true)`, `fillPickEdit` [tickets.js:356](../../../js/tickets.js#L356), [tickets.js:533](../../../js/tickets.js#L533)). Team leaders and members do not see it: they ask their chief. For BA that is the R&D Chief.

```mermaid
flowchart TD
  S(["Team is Assigned, In Progress or In Review<br/>(administrator: also Done)"]) --> E1
  subgraph CH["Bureau chief"]
    E1["Edit pick-up"]
    E2["Change people, lead or co-lead;<br/>add a project or BA code; change BA weights"]
    E3["Save changes"]
  end
  subgraph SYS["System"]
    F["Fill the dialog with the saved pick-up;<br/>lock BA codes with work started"]
    C{"Removes a project, code or card with work,<br/>or a person who owns open tasks?"}
    X["Refuse and name what to reassign or cancel first"]
    N["Nothing changed: close"]
    H["Save; status unchanged;<br/>history: what changed"]
  end
  E1 --> F --> E2 --> E3 --> C
  C -->|"Yes"| X --> E2
  C -->|"No"| H
  E3 -.->|"no change"| N
```

| Rule | Detail | Evidence |
|---|---|---|
| Who and when | The team's chief, while the team is Assigned, In Progress or In Review. Not after Done. | `canEditPick` [tickets.js:523](../../../js/tickets.js#L523) |
| Administrator after Done | The administrator can also edit a Done team's pick-up, as a lock override. The dialog warns that the team is Done; the history entry reads *&lt;team&gt;: pick-up changed (admin override, team was Done)*. | `pickOverride` [tickets.js:522](../../../js/tickets.js#L522) |
| Status stays | The team's status does not go back to Assigned. For BA, a Flow or UI/UX card that exists keeps its progress; a new code's cards start as Assigned. | `confirmPick` [tickets.js:444](../../../js/tickets.js#L444) |
| BA codes without stages | A BA code saved as one card, before Flow and UI/UX stages existed (for example AP-026), stays one card: the stage boxes are hidden, a note says why, and no Flow code is asked for. | `fillPickEdit` [tickets.js:533](../../../js/tickets.js#L533) |
| Started BA codes | A BA code whose card has started, or that has tasks, keeps its code, project and stages; its people can change. A shared Flow keeps its code once started. | `fillPickEdit` [tickets.js:533](../../../js/tickets.js#L533) |
| What cannot be removed | A BA code or card that has started or has tasks; a project with tasks on the ticket; a person who still owns open tasks on it. The message lists the tasks to reassign or cancel first. | `pickEditProblem` [tickets.js:574](../../../js/tickets.js#L574) |
| BA codes stay unique | The ticket's own codes and Flow codes are not counted as taken by another ticket. | `confirmPick` |
| History | One entry, *&lt;team&gt;: pick-up changed*, with what changed, for example "Human Resource System v1.0.0: project lead Officer G → Officer L, Officer G project lead → co-lead". Saving with no change adds nothing. | `pickChanges` [tickets.js:593](../../../js/tickets.js#L593) |

**Status: Implemented.**

A ticket's projects are never typed in. They come from what the teams recorded: the finalized project versions, project initializations, BA codes, project crews and tasks (`ticketLinks`, [pages.js:1167](../../../js/pages.js#L1167)). Every team that picked up a sample ticket carries `crews`, one per project and version. Development and Business Analyst are left as they were: Development may pick up before any project exists, and Business Analyst works per BA code.

### 5. The team works the ticket on its board

Each team page opens on **Board**, with two views (`teamBoard`, [tickets.js:912](../../../js/tickets.js#L912)):

- **Tickets**: one card per ticket, or **one card per project crew** when the team picked up several projects (per BA code or stream for BA), in columns Assigned, In progress, In review, Done in the last 30 days. A team still waiting for pick-up is not on the board: it is on the [Assign Teams page](#assign-teams-page).
- **Tasks**: one lane per ticket, its tasks in columns Not started, In progress, Blocked, In review, Done (`TASK_COLS`, `taskBoard`, [tickets.js:1041-1073](../../../js/tickets.js#L1041-L1073)). A late task shows *late* on its due date. A Development or QA task shows what it belongs to: its feature or update, the FQA item it tests, or *Other*; the Task List shows the same (`belongChip`, [tickets.js:964](../../../js/tickets.js#L964)).
- **QA cards** also list the ticket's FQA requests that reached QA, each with its review status, and carry *Issue RQA05 · 〈request〉* when a request's testing is finished; a Done QA card also opens the RQA05s already issued ([qa-uat.md](qa-uat.md#the-ticket-on-the-qa-board)).
- **Development cards** In Progress, In Review or Done carry *＋ FQA03* and *＋ FQA04* for the Dev Leader and Dev Members ([qa-uat.md](qa-uat.md#raise-a-qa-request)).

**What Done means.** Decided 18 Dec 2026, shown under each board's Done column (`DONE_MEANS`, [tickets.js:910](../../../js/tickets.js#L910)). The labels state the team's agreement; only BA's is enforced by the steps (the last step is *Mark it printed and done*).

| Team | Done means |
|---|---|
| Business Analyst | The document is printed |
| Development | The project is ready to request QA. UAT opens when the QA Leader receives and approves the request. |
| Database Management | The ERD is finalized and handed to the Development team, or every DB request (DBR001) on the ticket is done |
| Quality Assurance | Testing is finished: the RQA05 is ready to issue. UAT closes once the RQA05 is issued. |
| Training | The training was given to the users |
| Media | The video is finalized with Training and management |
| Instruction | The instruction is finalized with management |
| Deployment | It is rolled out to production |
| Security Assurance | Not defined yet |

Filters: All, Waiting on me, Late, Critical & High. A card shows the priority, Khmer and English titles, due date, crew, tasks done with the average %, documents collected and the latest remark. Cards can be dragged or moved with their button. A drop runs the same rule as the button (`dropCard`, [tickets.js:1117](../../../js/tickets.js#L1117)).

#### One card per project

Decided 18 Dec 2026, for every team except Business Analyst (which already has a card per BA code or stream). When the chief picks up a ticket with more than one project, the board shows a card per project crew (`perProject`, `crewKey`, `syncCrews`, `advanceCrew`, [tickets.js:97-109](../../../js/tickets.js#L97-L109), [tickets.js:95](../../../js/tickets.js#L95)):

- The card carries a project chip and shows only that crew's lead, co-lead and members.
- Each card moves on its own: start work, send for review, complete review, remarks, tasks. The breakdown makes the crew the owners and gives the tasks the crew's project; *Edit tasks* lists only that project's tasks.
- The team's status rolls up from its cards: Done when every card is Done, otherwise the least advanced (`rollCrews`). *Edit pick-up* keeps each crew's status; a crew added later starts *Assigned*.
- Work Package gives one turn per card, e.g. "Start the Development work on Tax on Income - ToI e-Filing (Admin)".
- For Development, each card waits only for the initialization that covers its project ([project-management.md](project-management.md#project-initialization)). A ticket with no initialization yet shows *Draft project initialization* on every card, with one Work Package turn for the ticket.

Sample data: AP-033 (HomeTax Web v2.2 in progress, ToI Admin v1.1 assigned) for Development, and the other teams' samples with two projects each.

| Step | Actor | Detail | Evidence |
|---|---|---|---|
| Break down | Team Leader, Chief (own team); PM, Coordinator | Create the ticket's tasks for this team (or this project card): title, label, owner(s), assign and due dates. For Development, each task goes under a **feature or update** from the project initialization (only that project's features on a project card); left unpicked it is *Other*. For QA, each task goes under an item of an approved FQA, or *Other*. Due dates after the ticket's planned finish are flagged. For Development it opens only once the initialization covering the card's project is finalized (decided 18 Dec 2026). | `canBreakDown`, `breakdownDialog`, `breakRow`, `confirmBreakdown`, `belongOptions` [tickets.js:664](../../../js/tickets.js#L664), [tickets.js:950](../../../js/tickets.js#L950), [tickets.js:990-1060](../../../js/tickets.js#L990-L1060) |
| Edit tasks | Team (own team) | All of the ticket's (or card's) tasks for the team in one window. A member can change only the tasks they own; changing an owner needs the right to assign. Development tasks can be moved to another feature or to Other; hand-made QA tasks to another requested item or Other. A QA task made from a request item stays with it. | `ticketTasksDialog`, `saveTicketTasks` [tickets.js:985-1042](../../../js/tickets.js#L985-L1042) |
| Start work | Team (own team) | Assigned → In Progress. Starting the first task also starts the ticket (and its card). | `advance`, `startWork` [tickets.js:611](../../../js/tickets.js#L611), [tickets.js:1091](../../../js/tickets.js#L1091) |
| Move a task | Task owner, Team Leader, Chief | Drag the task or set its status: Not started → In progress → In review → Done, or Blocked at any point. The owner, the leader or the chief moves In review to Done. | `canMoveTask`, `dropTask`, `taskStatusChanged` [tickets.js:200](../../../js/tickets.js#L200) |
| Task progress | Task owner, Team Leader, Chief | A task in progress takes a % (0–100). Not started counts 0, Done 100. | `taskPct`, `setTaskPct` [tickets.js:62-71](../../../js/tickets.js#L62-L71) |
| Send for review | Team (own team) | In Progress → In Review. If tasks are still open, the system lists them and asks to confirm. | `okToFinish` [tickets.js:605](../../../js/tickets.js#L605) |
| Complete review | The team's leader or its bureau's chief | In Review → Done | `completeReview` [tickets.js:797](../../../js/tickets.js#L797) |
| Development gate | System | A Development card cannot start or be broken down until the PM has finalized the initialization that covers its project; paused (On Hold) tickets give no turn | `nextStep`, `coverOf` [tickets.js:840](../../../js/tickets.js#L840), [tickets.js:652](../../../js/tickets.js#L652) |
| Add remark | Team | A remark without moving the card; every move can also carry one | `addRemark`, `stepDialog` [tickets.js:825-857](../../../js/tickets.js#L825-L857) |

The ticket card's own review stays manual: when the tasks are done, the team still sends the card for review and the leader or chief completes it. Task *In review* is a check inside the team; it does not move the card.

**Who changes a task** (`canMoveTask`, `canEditTask`, `canAssignTasks`, [tickets.js:200-203](../../../js/tickets.js#L200-L203)):

| Who | Move and update tasks | Create tasks, choose owners |
|---|---|---|
| Team Member | Only the tasks they own | No |
| Team Leader, Chief (own team) | Any task of the team (`taskAny`) | Yes (`taskAssign`) |
| PM, Coordinator, administrator | Any task | Yes |

A member's role does not say which officer they are, so a member role has an **Acting as** list beside the role picker. It lists the team's members, and the choice is kept per role in the browser (`actingAs`, `syncActAs`, [tickets.js:197](../../../js/tickets.js#L197), [app.js:136](../../../js/app.js#L136)). Tasks the member does not own show *Owner only* and cannot be dragged. `taskAny` and `taskAssign` can be changed on *Roles & Permissions*.


Team assignment states ([tickets.js:25](../../../js/tickets.js#L25)):

```mermaid
stateDiagram-v2
  [*] --> Waiting: PM assigns, not started
  [*] --> Open: PM assigns with Start now (not QA)
  Waiting --> Open: PM starts the team (QA - the Deputy Director approves an FQA)
  Waiting --> [*]: PM removes the team
  Open --> [*]: PM removes the team
  Open --> Assigned: Chief picks up on Assign Teams
  Assigned --> InProgress: Start work (or the first task starts)
  InProgress --> InReview: Send for review
  InReview --> Done: Leader or chief completes the review
  Done --> Open: PM reopens (QA - the next approved FQA)
  note right of Assigned
    Development waits here until the PM
    finalizes the initialization covering
    the card's project; with several projects
    each card has these states, and the team
    rolls up from its cards
  end note
  note left of InProgress
    Edit pick-up changes the crew
    while Assigned, In Progress or In Review;
    the state stays
  end note
  note right of InReview
    BA: users review a demo and BA revises;
    Done means the document is printed
  end note
```

### 6. Complete the ticket

| Rule | Evidence | Status |
|---|---|---|
| A ticket can be set to Completed only when every assigned team is Done; otherwise the system names the teams still open | `notReadyToComplete` [pages.js:762-768](../../../js/pages.js#L762-L768) | Implemented |
| Actual start fills itself in when the first team starts; actual finish when the ticket is Completed | `stampActuals` [pages.js:897-901](../../../js/pages.js#L897-L901) | Implemented |
| Status can be changed straight from the table; a decision value opens *Record decision* | `quickSet` [pages.js:769-781](../../../js/pages.js#L769-L781) | Implemented |

### 7. Work Package and Trace

**Work Package** lists every step where it is the selected role's turn to act, most urgent first, then the newest ([myturn.js](../../../js/myturn.js)). It has tabs: Decisions, Tickets & teams, Initialization & charters, Requests, Meetings, Timesheets and Follow-up. The menu shows the count, and the Dashboard shows the first six. See [reporting.md](reporting.md#work-package).

**Trace** opens the whole journey of one ticket (`traceReference`, [tickets.js:1452-1486](../../../js/tickets.js#L1452-L1486)):

- **Where it is now**, and plan against reality ("Finished 2 days late", `variance`).
- **Who it belongs to:** requesting unit, responsible bureaus and Deputy Directors, with the main focus (P) highlighted.
- **Step strip:** Registered → Approval → Teams (e.g. "2/9 done") → Project initialization → Charter → Completed (`journey`, [tickets.js:1396-1431](../../../js/tickets.js#L1396-L1431)).
- **Details:** meetings with the requester, teams and people, BA codes, project initialization blocks, reference documents (the share-drive path is copied for File Explorer) and a timestamped timeline with remarks.

**Meetings** with the requester are recorded on the ticket and shown in Trace; see section 8.

**Status: Implemented.**

### 8. Meetings with the requester

DICT meets the requester a few times until a ticket is done. After each meeting, the PM, the Coordinator or anyone on one of the ticket's SDLC teams records it: Trace → *Meetings* → **＋ Record meeting** (`meetingDialog`, `saveMeeting`, [meetings.js:18-51](../../../js/meetings.js#L18-L51); permission `meetings`).

| Field | Input | Required |
|---|---|---|
| Meeting date | date, not in the future | Yes |
| Type | Requirement discussion, Demo / review, Progress follow-up, Handover, Other | Yes |
| Requester side | free text: who came from the requester | No |
| DICT side | free text: who came from DICT | No |
| Summary | free text: what was discussed | Yes |
| Result & to-do | free text: what was agreed and who does what next | No |
| Next meeting | date, not before this meeting | No |
| Remark | free text | No |

- Trace lists the meetings newest first, each with an *Edit* link, and the ticket summary shows "2 meetings · last 5 Dec · next 18 Dec" (`meetingsPanel`, `meetingLine`, [meetings.js:53-100](../../../js/meetings.js#L53-L100)).
- Recording or editing a meeting adds an entry to the ticket timeline.
- **Work Package**, tab *Meetings*: the PM sees "Meeting with the requester today / tomorrow" from the next-meeting date, and "Record the meeting … or set a new date" once that date has passed with no newer record and the ticket is not Completed ([myturn.js:97-105](../../../js/myturn.js#L97-L105)).
- To-dos are written in *Result & to-do*; they do not become tasks.

**Status: Implemented.**

## Alternative and exception flows

| Case | What happens |
|---|---|
| Required field missing | The form does not save and names the field |
| Decision date in the future | "Enter the date management decided. It cannot be in the future." |
| Rejected or Deferred without a reason | "Give the reason management gave." |
| Ticket in Draft or On Hold, or a request not Approved | *Assign teams* is hidden |
| Completing a ticket with teams not Done | Refused, with the list of open teams |
| Finishing a team with open tasks | The system lists up to five open tasks and asks to confirm |
| A member moves a task they do not own | Refused: "Only the task's owner, the team leader or the chief can change this task." |
| Meeting without a summary, or dated in the future | The meeting is not saved and the form says what to fix |
| Deleting a ticket | Allowed for PM / Coordinator / administrator after a confirmation. No check for teams in progress. |

## Observations

- **Management never clicks in the system.** The PM records each decision with the date it was made; the record shows who entered it and when.
- **A ticket can still be deleted while teams are working on it.** `removeRecord` checks links only for projects and versions ([pages.js:1026-1034](../../../js/pages.js#L1026-L1034)).
- **Action Plan approval and Unplanned decisions stay single decisions recorded by the PM** (Q1 decided on 16 Dec 2026, [overall-business-lifecycle.md](../overall-business-lifecycle.md#decided-on-16-dec-2026)).

## Proposed improvements

1. Block deleting a ticket that has teams beyond Waiting.
2. Offer to set the ticket to Completed when its last team finishes.
3. Apply the three-signature rule to other decisions if the department confirms Q1.

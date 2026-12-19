# Actors and roles

## How roles work in the code

| Concept | Where | What it does |
|---|---|---|
| **PMS roles** (31) | `ROLES`, [js/workflows.js:5-13](../../js/workflows.js#L5-L13) | Every permission check and menu list. Chosen in the top-bar *View as role* dropdown, grouped by bureau. |
| **Team role keys** | `TEAM_ROLE_KEYS`, [js/pages.js:15-25](../../js/pages.js#L15-L25) | For each of the nine SDLC teams: its leader role, member role and bureau. |
| **Chief per bureau** | `CHIEF_BUREAU`, [js/pages.js:10](../../js/pages.js#L10) | One chief role per bureau. A chief acts only for the teams of their own bureau (`ROLE_TEAMS`, `inScope`, [js/tickets.js:24-25](../../js/tickets.js#L24-L25)). |
| **Deputy chief** | `depchief`, [js/workflows.js:11](../../js/workflows.js#L11) | A deputy chief who does not lead projects. One who leads works as their team's leader (see below). |
| **Account roles** (9) | `ACCOUNT_ROLES`, [js/admin.js:8](../../js/admin.js#L8) | Stored on each officer account on the Officer List. |
| **No bureau** | `NO_BUREAU`, [js/admin.js:7](../../js/admin.js#L7) | The administrator, the Director, Deputy Directors, PMs and Coordinators belong to no bureau. |
| **Account role → PMS role** | `ROLE_MAP_DEFAULT`, `pmsRoleOf`, [js/admin.js:304-314](../../js/admin.js#L304-L314) | Fixed, not editable. A Bureau Chief becomes the chief of their own bureau; a Team Leader or Team Member the leader or member of their own team. A Deputy Bureau Chief becomes `depchief`, or their team's leader when *Also leads projects* is ticked (`leadsTeam`, [js/admin.js:63](../../js/admin.js#L63)). |
| **Permissions** (24) | `PERMISSIONS`, [js/pages.js:627-652](../../js/pages.js#L627-L652) | Each permission has default roles. The administrator can tick or untick any role in Administration → Officers & Roles → *Roles & Permissions*. |
| **Menu access** | `menuDefaults`, `canSeeMenu`, [js/admin.js:373-397](../../js/admin.js#L373-L397) | Which menu items each role sees; editable by the administrator. A deputy chief sees only their own bureau's team menus. |
| **Acting as** | `actAsNames`, `actingAs`, [js/tickets.js:196-197](../../js/tickets.js#L196-L197) | Beside the role picker: which officer the role is acting as. Lists the Deputy Directors for `deputy`, the officers holding the role for deputy chiefs and leaders, and the team's people for members. A signature step that names an officer is signed only by that officer. |

The PMS Administrator passes every check (`allowed`, [js/pages.js:656](../../js/pages.js#L656); `only`, [js/workflows.js:32](../../js/workflows.js#L32)) and can override rule-based locks, such as a plan locked while its charter is being signed. Overrides are written to the audit log.

## Business actors and their roles

| Business actor | PMS role(s) | Account role | Status | Notes |
|---|---|---|---|---|
| **Director** | `director` | Director | **Implemented** (optional use) | Management does not log in. The PM records the Director's decisions and signatures. The role sees management menus and can record its own signature if it chooses. |
| **Deputy Director** | `deputy` | Deputy Director | **Implemented** | Leads several bureaus, or some teams of a bureau (Administration → Bureaus & Deputies). **Approves or rejects FQA03 and FQA04 in the system** for the teams they cover; the approval sends the request to the QA board (19 Dec 2026: no longer signs DBR001 or production approval). Signs charters and sign-offs on paper; the PM records those. |
| **Project Manager** | `pm` | Project Manager | **Implemented** | Registers and assigns tickets, records management decisions, finalizes project initialization, plans the SDLC, signs charters and sign-offs first, approves or rejects every DBR001 (sending it to the DB team) and every FQA03 and FQA04 after the R&D deputy chief, decides what happens when the QA Leader rejects an FQA (send it back to the QA Leader or return it to Development), records the UAT decision, the PM's own approval and the Director's approval for production, collects the documents an FQA03 must provide, approves timesheets, sets which teams each Deputy Director covers. |
| **Project Coordinator** | `coord` | Project Coordinator | **Implemented** | Same default permissions as the PM for tickets, projects, documents and the SDLC plan. Cannot finalize initialization, record decisions, sign or approve timesheets. |
| **Chief** | `rdchief`, `dbchief`, `qachief`, `itibchief`, `trnchief`, `mmchief`, `itschief` | Bureau Chief | **Implemented** | One per bureau. Picks up their bureau's tickets on *Assign Teams* and chooses the crew per project, creates tasks and chooses their owners, completes team reviews, reviews their bureau's timesheets, **assigns their deputy chiefs to projects**, and signs requests on their side (R&D Chief confirms a DBR001 after the developer and an FQA after the PM, and ticks an FQA03's required documents when the project has no R&D deputy chief; DB Chief approves or rejects DBR001; the approval also picks up the Database team on the ticket and creates the officer's task). The QA Chief does not sign FQA03 or FQA04 in the system (decided 18 Dec 2026): they pick up the ticket on the QA board once an FQA arrives, can assign testers and issue the RQA05, and sign the RQA05 on paper. |
| **Deputy Chief** | `depchief`, or their team's leader role | Deputy Bureau Chief | **Implemented** | Below the chief. Covers the projects their chief assigns, and signs requests for those projects: on the requesting side the R&D deputy chief confirms FQA03 and FQA04 first and ticks the documents an FQA03 must provide (the R&D side of a DBR001 is the R&D Chief alone); on the receiving side the DB deputy chief agrees or disagrees on a DBR001 (a disagreement goes on to the chief). The QA side has no deputy chief step. Most deputy chiefs also lead projects: *Also leads projects* gives them their team's leader role, and they still sign their deputy steps. |
| **Team Leader** | `balead`, `devlead`, `dblead`, `qalead`, `seclead`, `trnlead`, `mmlead`, `inslead`, `deplead` | Team Leader | **Implemented** | Works and reviews their team's tickets, creates tasks and chooses their owners, moves any task of the team. The Development leader also drafts project initialization (with its features and updates) and raises DBR001, FQA03 and FQA04. A DB officer (member or leader) reviews and receives a DBR001 after the PM approves it. The QA leader alone receives, reviews and approves or rejects FQA03 and FQA04 (the approval creates a QA task per item; a rejection goes back to the PM), assigns testers, verifies results and issues the RQA05. |
| **Team Member** | `bamember`, `devmember`, `dbmember`, `tester`, `secmember`, `trnmember`, `mmmember`, `insmember`, `deploy` | Team Member | **Implemented** | Moves and updates only the tasks they own (chosen with *Acting as*) and fills in weekly timesheets. Dev Members also raise DBR001, FQA03 and FQA04. QA testers own the QA task of each item they test and record Pass/Fail. Deployment members release to production. |

### Supporting system actor

| Actor | PMS role | Status | Notes |
|---|---|---|---|
| **PMS Administrator** | `admin` | **Implemented** | Manages officers, bureaus, deputies, permissions, menus and settings. Passes every check and can override locks, with each override logged. Its own permissions cannot be unticked, so the administrator cannot be locked out. |

### Teams, bureaus and their roles

| Team | Bureau | Chief | Leader | Member |
|---|---|---|---|---|
| Business Analyst | R&DB | R&D Chief | BA Leader | BA Member |
| Development | R&DB | R&D Chief | Dev Leader | Dev Member |
| Database Management | DMB | DB Chief | DB Leader | DB Member |
| Quality Assurance | QAB | QA Chief | QA Leader | QA Member (tester) |
| Security Assurance | ITIB | ITIB Chief | Security Leader | Security Member |
| Training | TRNB | Training Chief | Training Leader | Training Member |
| Media | MMB | Media Chief | Media Leader | Media Member |
| Instruction | ITSB | ITSB Chief | Instruction Leader | Instruction Member |
| Deployment | ITIB | ITIB Chief | Deployment Leader | Deployment Member |

R&DB and ITIB have two teams each, so their officers carry a *Team* field on the Officer List (`teamsOfBureau`, `officerTeam`, [js/admin.js:56-58](../../js/admin.js#L56-L58)).

### Deputy chiefs and Deputy Directors

| | **Deputy chief** | **Deputy Director** |
|---|---|---|
| Covers | Projects, per bureau: one deputy chief per project in each bureau (a bureau can have several deputy chiefs) | Teams: whole bureaus, or some teams of a bureau; one Deputy Director per team |
| Set by | The bureau's chief (permission `deputies`), in Administration → Bureaus & Deputies → *Deputy Chiefs* | The PM or the Director (permission `ddteams`), in Bureaus & Deputies → *Deputy Directors* |
| Stored in | `db.deputyProjects` (`deputyOf`, [js/admin.js:71](../../js/admin.js#L71)) | `db.ddTeams` (`ddOf`, `ddOfBureau`, `setDdTeam`, [js/admin.js:83-95](../../js/admin.js#L83-L95)) |
| Signs | The deputy step of a request for that project; a project with no deputy chief skips the step | The DD covering Development approves requests in the system; the DD covering QA signs the RQA05 on paper |

Sample data: Deputy Chiefs A and D (R&DB), B (DMB), C (QAB), E (TRNB), F (MMB), G (ITSB) and H (ITIB). All lead projects except G. Receiving Payment System has no R&D deputy chief, to show the skipped step.

### Project lead and Team Leader

The two names look alike but mean different things.

| | **Team Leader** | **Project lead** |
|---|---|---|
| What it is | An account role, with a PMS role per team (`devlead`, `qalead`, …) | The person who leads a team's work on one project or ticket |
| Set by | The administrator, on the Officer List | The chief of the team's bureau, at pick-up on *Assign Teams* (or later with *Edit* there) or in *Teams on this project* |
| Lasts | While the account has the role | For that project or ticket |
| Decides | What the person may do: move any task of the team, complete reviews, draft project initialization | Only who is named as the lead. It gives no permissions. |

A project lead can be any active officer of the team's bureau, not only the account Team Leader. Each project may also have one **co-lead**, who covers for the project lead: a project has a lead and a co-lead, or just a lead. Moving a task depends on the account role or owning the task, never on being project lead (`canMoveTask`, [js/tickets.js:200](../../js/tickets.js#L200)).

```mermaid
flowchart LR
  subgraph Accounts["Account role on the Officer List"]
    A1["PMS Administrator"]
    A2["Director"]
    A3["Deputy Director"]
    A4["Project Manager"]
    A5["Project Coordinator"]
    A6["Bureau Chief"]
    A9["Deputy Bureau Chief"]
    A7["Team Leader"]
    A8["Team Member"]
  end
  subgraph Roles["PMS role"]
    R1["admin"]
    R2["director"]
    R3["deputy"]
    R4["pm"]
    R5["coord"]
    R6["chief of the officer's bureau<br/>rdchief, dbchief, qachief, itibchief,<br/>itschief, mmchief, trnchief"]
    R9["depchief"]
    R7["leader of the officer's team<br/>balead, devlead, dblead, qalead, seclead,<br/>deplead, inslead, mmlead, trnlead"]
    R8["member of the officer's team<br/>bamember, devmember, dbmember, tester, secmember,<br/>deploy, insmember, mmmember, trnmember"]
  end
  A1 --> R1
  A2 --> R2
  A3 --> R3
  A4 --> R4
  A5 --> R5
  A6 -->|"+ bureau"| R6
  A9 -->|"does not lead"| R9
  A9 -->|"Also leads projects<br/>+ team"| R7
  A7 -->|"+ team"| R7
  A8 -->|"+ team"| R8
```

## Default permissions

From `PERMISSIONS` ([js/pages.js:627-652](../../js/pages.js#L627-L652)). ✅ means the role has the permission by default. *Own team* means the check also requires the team to be in the role's scope (`inScope`). The administrator has every permission.

| Permission | Director, Deputy | PM | Coordinator | Chiefs | Leaders | Members |
|---|---|---|---|---|---|---|
| Create, edit and assign tickets | — | ✅ | ✅ | — | — | — |
| Pick up tickets and choose the crew for each project on *Assign Teams*; change it later with *Edit* | — | — | — | ✅ own bureau | — | — |
| Set a project's team (lead, co-lead, members) | — | — | — | ✅ own bureau | — | — |
| Move cards, work on their own tasks, add remarks | — | — | — | ✅ own bureau | ✅ own team | ✅ own team |
| Move and update any task of the team | — | — | — | ✅ | ✅ | — |
| Create tasks and assign their owners | — | — | — | ✅ own bureau | ✅ own team | — |
| Record meetings with the requester | — | ✅ | ✅ | ✅ | ✅ | ✅ |
| Complete a team review | — | — | — | ✅ own bureau | ✅ own team | — |
| Manage projects, versions, charters, risks, sign-offs | — | ✅ | ✅ | — | — | — |
| Record documents | — | ✅ | ✅ | — | — | — |
| Raise DBR001, FQA03, FQA04 | — | — | — | — | Dev Leader | Dev Member |
| Draft project initialization | — | — | — | — | Dev Leader | — |
| Finalize project initialization | — | ✅ | — | — | — | — |
| Plan a version's SDLC | — | ✅ | ✅ | — | — | — |
| Update SDLC activity status | — | ✅ | ✅ | ✅ | ✅ | — |
| Fill in and submit timesheets | — | — | — | ✅ | ✅ | ✅ |
| Review timesheets | — | — | — | ✅ own bureau | — | — |
| Approve timesheets | — | ✅ | — | — | — | — |
| Record management decisions | ✅ | ✅ | — | — | — | — |
| Record charter signatures (Deputy Director, Director) | ✅ | ✅ | — | — | — | — |
| Record sign-off signatures (Deputy Director, Director) | ✅ | ✅ | — | — | — | — |
| Assign their bureau's deputy chiefs to projects | — | — | — | ✅ own bureau | — | — |
| Set which bureaus and teams each Deputy Director leads | Director only | ✅ | — | — | — | — |
| Manage officers and bureaus; change settings | — | — | — | — | — | — |

Signing a request is not a permission: each step of the request's chain names its signer (see [qa-uat.md](business-processes/qa-uat.md#who-signs-a-request)). The PM's own signature on a charter or sign-off can be given only by the `pm` role or the administrator (`canSign`, [js/signoff.js:38](../../js/signoff.js#L38)). The PM fills the sign-off form until they sign; after that only the administrator can change it (`canEditSignoff`, [js/signoffform.js:23](../../js/signoffform.js#L23)).

### Step owners outside the permission list

Some workflow steps check the role or the named officer directly instead of a permission:

| Step | Who | Evidence |
|---|---|---|
| Sign a request step (confirm, approve or reject, receive, agree or disagree) | The step's role, or the officer the step names (deputy chief, Deputy Director) | `chainOf`, `canSignStep` [requests.js:31-76](../../js/requests.js#L31-L76) |
| Assign testers, verify QA results, issue the RQA05 (from the request or the QA card) | QA Leader, QA Chief | `qaActions` [workflows.js](../../js/workflows.js), `canIssueRqa05` [rqa05.js](../../js/rqa05.js) |
| Record Pass / Fail, send for verification | QA Member (tester), QA Leader | `qaActions` |
| Record a fix and request a retest | Dev Leader | `qaActions` |
| Start, complete, fail, retry production deployment | Deployment Member, Deployment Leader | `qaActions` |
| Run Jenkins Build & Deploy | Dev Leader | `jenkinsPage` [workflows.js](../../js/workflows.js) |
| Record a DB request's result (closes its Database task) | DB Chief, Leader; a DB Member only for a request assigned to them in Work Package | `canDbWork`, `dbDone` [requests.js](../../js/requests.js) |

## Default menus

From `menuDefaults` ([js/admin.js:373-391](../../js/admin.js#L373-L391)). *Initiation & Planning → Assign Teams* (19 Dec 2026) is on for the PM, the Coordinator, the Director, the Deputy Directors, every chief and the deputy chiefs; a browser with saved menus gets it once (`db.assignTeamsMenu`, [js/app.js:347](../../js/app.js#L347)). Everyone sees Dashboard, Work Package, Action Plan, Unplanned Requests, Projects & Versions, SDLC Overview and Timesheet.

| Role | Extra menus |
|---|---|
| PM | Every menu except Officers & Roles and System Settings; Bureaus & Deputies included |
| Coordinator | Every menu except Administration |
| Director | Project Initialization, Project Charter, Project Sign-off, Document Tracking, Management report, Quality Assurance, Bureaus & Deputies |
| Deputy Director | Project Initialization, Project Charter, Project Sign-off, Document Tracking, Management report, Development, Database, Quality Assurance (where the requests they approve are) |
| R&D Chief | Business Analyst, Development, Project Initialization, Project Charter, Bureaus & Deputies |
| Other chiefs | Their own teams' menus, Bureaus & Deputies |
| Deputy chief | Only their own bureau's team menus, whether they lead projects or not (`deputyTeamPages`, [admin.js:395](../../js/admin.js#L395)) |
| Dev Leader | Development, Quality Assurance, Project Initialization |
| Deployment Leader and Member | Deployment, Quality Assurance |
| Other leaders and members | Their own team's menu |
| PMS Administrator | Everything |

A menu group disappears when all its items are hidden (`applyMenuAccess`, [js/admin.js:405](../../js/admin.js#L405)). Switching the role or the acting officer opens the Dashboard when the current page is not in the new menu.

## Gaps

| # | Gap | Evidence |
|---|---|---|
| R1 | There is no sign-in. The role and the acting officer are chosen freely in the top bar, so the account → role mapping is not enforced. | role picker in [app.js](../../js/app.js), `actingAs` |
| R2 | The audit log and ticket history record the acting **role**; only request signatures record the named officer. | `logAdmin` [admin.js:97](../../js/admin.js#L97), `addHistory` [pages.js:975](../../js/pages.js#L975) |
| R3 | Several QA, deployment and Jenkins steps check fixed roles rather than a permission, so the administrator cannot reassign them in Roles & Permissions. | see *Step owners* above |

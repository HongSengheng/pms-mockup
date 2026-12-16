# Actors and roles

## How roles work in the code

| Concept | Where | What it does |
|---|---|---|
| **PMS roles** (30) | `ROLES`, [js/workflows.js:5-13](../../js/workflows.js#L5-L13) | Every permission check and menu list. Chosen in the top-bar *View as role* dropdown, grouped by bureau. |
| **Team role keys** | `TEAM_ROLE_KEYS`, [js/pages.js:14-24](../../js/pages.js#L14-L24) | For each of the nine SDLC teams: its leader role, member role and bureau. |
| **Chief per bureau** | `CHIEF_BUREAU`, [js/pages.js:9](../../js/pages.js#L9) | One chief role per bureau. A chief acts only for the teams of their own bureau (`ROLE_TEAMS`, `inScope`, [js/tickets.js:23-24](../../js/tickets.js#L23-L24)). |
| **Account roles** (9) | `ACCOUNT_ROLES`, [js/admin.js:5](../../js/admin.js#L5) | Stored on each officer account on the Officer List. |
| **Account role → PMS role** | `ROLE_MAP_DEFAULT`, `pmsRoleOf`, [js/admin.js:145-154](../../js/admin.js#L145-L154) | A Bureau Chief or Deputy Bureau Chief account becomes the chief of the officer's own bureau. A Team Leader or Team Member account becomes the leader or member of the officer's own team. The administrator can change the mapping. |
| **Permissions** (19) | `PERMISSIONS`, [js/pages.js:433-454](../../js/pages.js#L433-L454) | Each permission has default roles. The administrator can tick or untick any role in System Settings → Roles & Permissions. |
| **Menu access** | `menuDefaults`, [js/admin.js:210-227](../../js/admin.js#L210-L227) | Which menu items each role sees; also editable by the administrator. |

The PMS Administrator passes every check (`allowed`, [js/pages.js:457](../../js/pages.js#L457); `only`, [js/workflows.js:31-34](../../js/workflows.js#L31-L34)) and can override rule-based locks, such as a plan locked while its charter is being signed. Overrides are written to the audit log.

## Business actors and their roles

| Business actor | PMS role(s) | Account role | Status | Notes |
|---|---|---|---|---|
| **Director** | `director` | Director | **Implemented** (optional use) | Management does not log in. The PM records the Director's decisions and signatures. The role sees management menus and can record its own signature if it chooses. |
| **Deputy Director** | `deputy` | Deputy Director | **Implemented** (optional use) | Signs charters and sign-offs second (recorded by the PM). Deputy Directors are also named on tickets, with one marked **P** (main focus). |
| **Project Manager** | `pm` | Project Manager | **Implemented** | Registers and assigns tickets, records management decisions, finalizes project initialization, plans the SDLC, signs charters and sign-offs first, reviews QA requests, approves timesheets. |
| **Project Coordinator** | `coord` | Project Coordinator | **Implemented** | Same default permissions as the PM for tickets, projects, documents and the SDLC plan. Cannot finalize initialization, record decisions, sign or approve timesheets. |
| **Chief** | `rdchief`, `dbchief`, `qachief`, `itibchief`, `trnchief`, `mmchief`, `itschief` | Bureau Chief | **Implemented** | Picks up their bureau's tickets and chooses the crew, creates tasks and chooses their owners, moves any task of their teams, completes team reviews, reviews their bureau's timesheets. The R&D Chief controls BA and Development; the ITIB Chief controls Security Assurance and Deployment. |
| **Deputy Chief** | the chief role of their bureau | Deputy Bureau Chief | **Implemented** | Maps to the same chief role as the Bureau Chief. |
| **Team Leader** | `balead`, `devlead`, `dblead`, `qalead`, `seclead`, `trnlead`, `mmlead`, `inslead`, `deplead` | Team Leader | **Implemented** | Works and reviews their own team's tickets, creates tasks and chooses their owners, and moves any task of the team. The Development leader also drafts project initialization and raises DBR001, FQA03 and FQA04 requests. The QA leader assigns testers and verifies results. |
| **Team Member** | `bamember`, `devmember`, `dbmember`, `tester`, `secmember`, `trnmember`, `mmmember`, `insmember`, `deploy` | Team Member | **Implemented** | Moves and updates only the tasks they own (chosen with *Acting as* beside the role picker) and fills in weekly timesheets. Dev Members also raise DBR001, FQA03 and FQA04 requests. QA testers record Pass/Fail. Deployment members release to production. |

### Supporting system actor

| Actor | PMS role | Status | Notes |
|---|---|---|---|
| **PMS Administrator** | `admin` | **Implemented** | Manages officers, bureaus, permissions, menus and settings. Passes every check and can override locks, with each override logged. Its own permissions cannot be unticked, so the administrator cannot be locked out. |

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

R&DB and ITIB have two teams each, so their officers carry a *Team* field on the Officer List (`teamsOfBureau`, `officerTeam`, [js/admin.js:44-46](../../js/admin.js#L44-L46)).

### Project lead and Team Leader

The two names look alike but mean different things.

| | **Team Leader** | **Project lead** |
|---|---|---|
| What it is | An account role, with a PMS role per team (`devlead`, `qalead`, …) | The person who leads a team's work on one project or ticket |
| Set by | The administrator, on the Officer List | The chief of the team's bureau, at pick-up (or later with *Edit pick-up*) or in *Teams on this project* |
| Lasts | While the account has the role | For that project or ticket |
| Decides | What the person may do: move any task of the team, complete reviews, draft project initialization | Only who is named as the lead. It gives no permissions. |

A project lead can be any active officer of the team's bureau, not only the account Team Leader. Each team may also name one **co-lead** per project, who covers for the project lead; the project lead stays accountable and a co-lead has no extra rights. Moving a task depends on the account role or owning the task, never on being project lead (`canMoveTask`, [js/tickets.js:182](../../js/tickets.js#L182)).

```mermaid
flowchart LR
  subgraph Accounts["Account role on the Officer List"]
    A1["PMS Administrator"]
    A2["Director"]
    A3["Deputy Director"]
    A4["Project Manager"]
    A5["Project Coordinator"]
    A6["Bureau Chief /<br/>Deputy Bureau Chief"]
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
    R7["leader of the officer's team<br/>balead, devlead, dblead, qalead, seclead,<br/>deplead, inslead, mmlead, trnlead"]
    R8["member of the officer's team<br/>bamember, devmember, dbmember, tester, secmember,<br/>deploy, insmember, mmmember, trnmember"]
  end
  A1 --> R1
  A2 --> R2
  A3 --> R3
  A4 --> R4
  A5 --> R5
  A6 -->|"+ bureau"| R6
  A7 -->|"+ team"| R7
  A8 -->|"+ team"| R8
```

## Default permissions

From `PERMISSIONS` ([js/pages.js:433-454](../../js/pages.js#L433-L454)). ✅ means the role has the permission by default. *Own team* means the check also requires the team to be in the role's scope (`inScope`). The administrator has every permission.

| Permission | Director, Deputy | PM | Coordinator | Chiefs | Leaders | Members |
|---|---|---|---|---|---|---|
| Create, edit and assign tickets | — | ✅ | ✅ | — | — | — |
| Pick up tickets and choose the crew for each project; change it later with *Edit pick-up* | — | — | — | ✅ own bureau | — | — |
| Set a project's team (lead, co-lead, members) | — | — | — | ✅ own bureau | — | — |
| Move cards, add tasks and remarks | — | — | — | ✅ own bureau | ✅ own team | ✅ own team |
| Complete a team review | — | — | — | ✅ own bureau | ✅ own team | — |
| Manage projects, versions, charters, risks, sign-offs | — | ✅ | ✅ | — | — | — |
| Record documents | — | ✅ | ✅ | — | — | — |
| Raise DBR001, FQA03, FQA04 | — | — | — | — | Dev Leader only | — |
| Draft project initialization | — | — | — | — | Dev Leader only | — |
| Verify related teams and start them (Finalize) | — | ✅ | — | — | — | — |
| Finalize project initialization | — | ✅ | — | — | — | — |
| Plan a version's SDLC | — | ✅ | ✅ | — | — | — |
| Update SDLC activity status | — | ✅ | ✅ | ✅ | ✅ | — |
| Fill in and submit timesheets | — | — | — | ✅ | ✅ | ✅ |
| Review timesheets | — | — | — | ✅ own bureau | — | — |
| Approve timesheets | — | ✅ | — | — | — | — |
| Record management decisions | ✅ | ✅ | — | — | — | — |
| Record charter signatures (Deputy Director, Director) | ✅ | ✅ | — | — | — | — |
| Record sign-off signatures (Deputy Director, Director) | ✅ | ✅ | — | — | — | — |
| Manage officers and bureaus; change settings | — | — | — | — | — | — |

The PM's own signature on a charter or sign-off can be given only by the `pm` role or the administrator (`canSign`, [js/signoff.js:38-41](../../js/signoff.js#L38-L41)). The PM's signature on a sign-off is not printed: DICT's paper sign-off has only the Deputy Director and the Director. The PM fills the sign-off form until they sign; after that only the administrator can change it (`canEditSignoff`, [js/signoffform.js:23](../../js/signoffform.js#L23)).

### Step owners outside the permission list

Some workflow steps check the role directly instead of a permission:

| Step | Roles | Evidence |
|---|---|---|
| Assign testers, verify QA results | QA Leader, QA Chief | `qaActions` [workflows.js:165-172](../../js/workflows.js#L165-L172) |
| Record Pass / Fail, send for verification | QA Member (tester), QA Leader | [workflows.js:169-170](../../js/workflows.js#L169-L170) |
| Submit, resubmit a QA request; record a fix and request a retest | Dev Leader | [workflows.js:156-174](../../js/workflows.js#L156-L174) |
| Review a QA request (forward or return) | PM | [workflows.js:163-164](../../js/workflows.js#L163-L164) |
| Start, complete, fail, retry production deployment | Deployment Member, Deployment Leader | [workflows.js:187-194](../../js/workflows.js#L187-L194) |
| Run Jenkins Build & Deploy | Dev Leader | `jenkinsPage` [workflows.js:236-241](../../js/workflows.js#L236-L241) |
| Assign a DB request; record its result | DB Chief; DB Chief, Leader, Member | `canDbChief`, `canDbWork` [requests.js:26-27](../../js/requests.js#L26-L27) |

## Default menus

From `menuDefaults` ([js/admin.js:210-227](../../js/admin.js#L210-L227)). Everyone sees Dashboard, Work Package, Action Plan, Unplanned Requests, Projects & Versions, SDLC Overview and Timesheet.

| Role | Extra menus |
|---|---|
| PM, Coordinator | Every menu except Administration |
| Director, Deputy Director | Project Initialization, Project Charter, Project Sign-off, Document Tracking, Management report |
| R&D Chief | Business Analyst, Development, Project Initialization, Project Charter |
| Other chiefs | Their own teams' menus |
| Dev Leader | Development, Quality Assurance, Project Initialization |
| Deployment Leader and Member | Deployment, Quality Assurance |
| Other leaders and members | Their own team's menu |
| PMS Administrator | Everything |

A menu group disappears when all its items are hidden (`applyMenuAccess`, [js/admin.js:236-244](../../js/admin.js#L236-L244)).

## Gaps

| # | Gap | Evidence |
|---|---|---|
| R1 | There is no sign-in. The role is chosen freely in the top bar, so the account → role mapping is not enforced. | [app.js:124-134](../../js/app.js#L124-L134) |
| R2 | The audit log and ticket history record the acting **role**, not the officer's name. | `logAdmin` [admin.js:49](../../js/admin.js#L49), `addHistory` [pages.js:742](../../js/pages.js#L742) |
| R3 | Several QA, deployment and Jenkins steps check fixed roles rather than a permission, so the administrator cannot reassign them in Roles & Permissions. | see *Step owners* above |
| R4 | Deputy Bureau Chief has no role of its own; it maps to the chief role. If deputies should have fewer rights, a separate role is needed. | `ROLE_MAP_DEFAULT` [admin.js:145](../../js/admin.js#L145) |

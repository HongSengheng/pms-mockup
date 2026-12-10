# Actors and roles

## Two role lists in the code

The frontend holds two separate lists of roles:

| List | Where | Used for |
|---|---|---|
| **View-as roles** (9) | `ROLES`, [js/workflows.js:4-14](../../js/workflows.js#L4-L14) | Every permission check. Chosen from the top-bar dropdown. |
| **Account roles** (9) | `ACCOUNT_ROLES`, [js/admin.js:4](../../js/admin.js#L4) | Stored on each officer account. Used only to list "Team Leader" accounts first when a chief picks a Development leader ([js/tickets.js:77](../../js/tickets.js#L77)). |

An account's role never grants or limits access. That is a gap in its own right (see [Gaps](#gaps)).

## Business actors

This analysis uses the eight business actors confirmed for DICT. The table maps each one to the view-as roles that act for it in the code.

| Business actor | View-as role(s) in code | Account role | Status | Notes |
|---|---|---|---|---|
| **IT Director** | `director` "IT Director" | IT Director | **UI Only** | Sees approvals and decisions in *Waiting on you* ([js/pages.js:418-422](../../js/pages.js#L418-L422)) but has no control to act on any of them. Grants production approval outside the system (Telegram); the PM records it. |
| **Project Manager** | `pm` "Project Manager" | Project Manager | **Implemented** | Manages every register (`canManage`, [js/pages.js:112](../../js/pages.js#L112)), assigns teams, finalizes project initialization, sets up SDLC workflows, reviews QA requests. |
| **Project Coordinator** | none | Project Coordinator | **Missing** | Exists only as an account role value. |
| **Deputy Director** | none | Deputy Director | **Data only** | Recorded on Action Plan items and Unplanned Requests, with one marked **P** (main focus) ([js/pages.js:102-103](../../js/pages.js#L102-L103)). Has no actions. |
| **Chief** | `chief` "Bureau Chief"; `qalead` "QA Chief / Leader" | Bureau Chief | **Implemented** | `chief` picks up BA, Development, Database and Security tickets ([js/tickets.js:15](../../js/tickets.js#L15)) and staffs SDLC activities for R&DB only ([js/sdlc.js:46](../../js/sdlc.js#L46)). `qalead` picks up QA tickets, assigns testers and verifies UAT results. |
| **Deputy Chief** | none | Deputy Bureau Chief | **Missing** | Exists only as an account role value. |
| **Team Leader** | `devlead` "Developer Leader" | Team Leader | **Partial** | Only the Development team has a leader in the workflow (`TEAMS`, [js/tickets.js:7-13](../../js/tickets.js#L7-L13)). The leader reviews work, drafts project initialization, submits QA requests and runs Jenkins builds. |
| **Team Member** | `member` "Team Member"; `tester` "QA Tester"; `deploy` "ITIB Deployment Team" | Team Member / Officer | **Implemented** | `member` works tickets, updates SDLC activities and records time. `tester` records UAT Pass/Fail. `deploy` carries out production deployment. |

### Supporting system actor

| Actor | View-as role | Status | Notes |
|---|---|---|---|
| **PMS Administrator** | `admin` | **Implemented** | Not one of the eight business actors, but the code has a full administration module for it ([js/admin.js](../../js/admin.js)). It is the default role and passes every role check (`only()`, [js/workflows.js:32-35](../../js/workflows.js#L32-L35)). |

### Roles named in the brief

| Brief role | Covered by |
|---|---|
| Project Manager (PM) | Project Manager |
| Developer Leader | Team Leader (`devlead`) |
| Business Analyst (BA) | No role. BA is a team; BA officers act as Team Member. |
| Developer | Team Member (`member`) |
| QA / Tester | Chief (`qalead`) for QA leadership; Team Member (`tester`) for testing |
| Bureau Chief | Chief (`chief`) |
| Department Management | IT Director (view only); Deputy Director (data only) |
| System Administrator | PMS Administrator (`admin`) |

```mermaid
flowchart LR
  subgraph Business["Business actors"]
    ITD["IT Director"]
    PM["Project Manager"]
    PC["Project Coordinator"]
    DD["Deputy Director"]
    CH["Chief"]
    DC["Deputy Chief"]
    TL["Team Leader"]
    TM["Team Member"]
  end
  subgraph Code["View-as roles in the code"]
    director["director"]
    pm["pm"]
    chief["chief"]
    qalead["qalead"]
    devlead["devlead"]
    member["member"]
    tester["tester"]
    deploy["deploy"]
    admin["admin (PMS Administrator)"]
  end
  ITD --> director
  PM --> pm
  CH --> chief
  CH --> qalead
  TL --> devlead
  TM --> member
  TM --> tester
  TM --> deploy
  PC -.->|"no role"| X1["not implemented"]
  DC -.->|"no role"| X1
  DD -.->|"data field only"| X2["ticket field"]
```

## What each actor can do

Rows are user actions. ✅ means the control is shown and works for that actor. 👁 means view only. The PMS Administrator can do everything in this table.

| Action | IT Director | Project Manager | Chief (`chief`) | Chief (`qalead`) | Team Leader (`devlead`) | Team Member (`member`) | Team Member (`tester`) | Team Member (`deploy`) | Evidence |
|---|---|---|---|---|---|---|---|---|---|
| Add, edit or delete records in any register | 👁 | ✅ | 👁 | 👁 | 👁 | 👁 | 👁 | 👁 | `canManage` [pages.js:112](../../js/pages.js#L112), `register` [pages.js:144-155](../../js/pages.js#L144-L155) |
| Approve an action, decide on a request, approve a charter, sign off (by editing the field) | 👁 | ✅ | 👁 | 👁 | 👁 | 👁 | 👁 | 👁 | same |
| Assign SDLC teams to a ticket | 👁 | ✅ | — | — | — | — | — | — | `ticketExtra` [tickets.js:30-31](../../js/tickets.js#L30-L31) |
| Pick up a ticket and assign people | — | — | ✅ BA, DEV, DB, SEC | ✅ QA | — | — | — | — | `canPick` [tickets.js:24](../../js/tickets.js#L24) |
| Start work, mark done, send for review | — | — | ✅ | ✅ | ✅ | ✅ | ✅ | — | `canWork` [tickets.js:25](../../js/tickets.js#L25) |
| Complete leader review (Development) | — | — | — | — | ✅ | — | — | — | `canReview` [tickets.js:26](../../js/tickets.js#L26) |
| Draft project initialization | — | — | — | — | ✅ | — | — | — | [tickets.js:201-204](../../js/tickets.js#L201-L204) |
| Finalize or return project initialization, set version, create charter | — | ✅ | — | — | — | — | — | — | `initPage` [tickets.js:289-304](../../js/tickets.js#L289-L304) |
| Set up a version's SDLC workflow | — | ✅ | — | — | — | — | — | — | `canSetup` [sdlc.js:43](../../js/sdlc.js#L43) |
| Update SDLC activity status, deliverable, evidence | — | ✅ | ✅ | — | — | ✅ | — | — | `canUpdate` [sdlc.js:44](../../js/sdlc.js#L44) |
| Assign members to an SDLC activity | — | ✅ | ✅ R&DB only | — | — | — | — | — | `canAssign` [sdlc.js:46](../../js/sdlc.js#L46) |
| Run Jenkins build and DEV deploy | — | — | — | — | ✅ | — | — | — | [workflows.js:192](../../js/workflows.js#L192) |
| Submit or resubmit a QA request; record fix and request retest | — | — | — | — | ✅ | — | — | — | `qaActions` [workflows.js:125-143](../../js/workflows.js#L125-L143) |
| Review QA request (forward or return) | — | ✅ | — | — | — | — | — | — | [workflows.js:133](../../js/workflows.js#L133) |
| Assign testers; verify results | — | — | — | ✅ | — | — | — | — | [workflows.js:135-141](../../js/workflows.js#L135-L141) |
| Record Pass/Fail; send for verification | — | — | — | — | — | — | ✅ | — | [workflows.js:139](../../js/workflows.js#L139), [workflows.js:167](../../js/workflows.js#L167) |
| See unverified test results | — | — | — | ✅ | — | — | ✅ | — | `qaSide` [workflows.js:164](../../js/workflows.js#L164) |
| Record management approval; upload approval document | — | ✅ | — | — | — | — | — | — | [workflows.js:145](../../js/workflows.js#L145), [workflows.js:173](../../js/workflows.js#L173) |
| Start, complete, fail or retry production deployment | — | — | — | — | — | — | — | ✅ | [workflows.js:147-153](../../js/workflows.js#L147-L153) |
| Record time | — | — | — | — | — | ✅ | — | — | `only("member")` [workflows.js:213](../../js/workflows.js#L213) |
| Approve time entries | — | ✅ | ✅ | — | — | — | — | — | `approver` [workflows.js:210](../../js/workflows.js#L210) |
| View dashboard, reports, timesheet totals, CSV export | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | No role check |
| Manage officers, bureaus, settings; reset demo data | — | — | — | — | — | — | — | — | `isAdmin` [admin.js:44](../../js/admin.js#L44) (administrator only) |

## Gaps

| # | Gap | Evidence |
|---|---|---|
| R1 | The IT Director cannot perform any approval. Items in *Waiting on you* open lists where only the PM or administrator has controls. | [pages.js:418-422](../../js/pages.js#L418-L422) vs `canManage` [pages.js:112](../../js/pages.js#L112) |
| R2 | Project Coordinator, Deputy Director and Deputy Chief have no view-as role and no permissions. | `ROLES` [workflows.js:4-14](../../js/workflows.js#L4-L14) |
| R3 | An account's PMS role does not drive permissions; the role is chosen freely in the top bar. | [admin.js:52](../../js/admin.js#L52), [app.js:72-78](../../js/app.js#L72-L78) |
| R4 | `ITIB Deployment Team`, `QA Tester` and `Developer Leader` are not account roles, so no officer account can hold them. | `ACCOUNT_ROLES` [admin.js:4](../../js/admin.js#L4) |
| R5 | The demo Bureau Chief belongs to R&DB by assumption; the chief's bureau is not read from an account. | [sdlc.js:45-46](../../js/sdlc.js#L45-L46) |
| R6 | Team Leader, QA Chief and QA Tester cannot update SDLC activity status, although they do the work. | `canUpdate` [sdlc.js:44](../../js/sdlc.js#L44) |
| R7 | Only Team Member can record time; leaders and chiefs cannot record their own hours. | [workflows.js:213](../../js/workflows.js#L213) |
| R8 | No business analyst role exists, although Business Analyst is a team and a menu item. | `TEAMS` [tickets.js:8](../../js/tickets.js#L8) |

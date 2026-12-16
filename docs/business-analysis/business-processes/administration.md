# Administration

**Menu:** Administration → Officers (`officers`), Bureaus (`bureaus`), System Settings (`systemsettings`)
**Files:** [js/admin.js](../../../js/admin.js), [js/pages.js](../../../js/pages.js) (`PERMISSIONS`, `settingsForm`), [js/app.js](../../../js/app.js) (save, reset, migrations, style and menu)
**API:** none (client-side only)
**Actor:** PMS Administrator (supporting system actor). Other roles see these screens read-only unless given the permissions.

## Current implementation

### Officer accounts

```mermaid
flowchart TD
  S(["New officer"]) --> A1
  subgraph AD["PMS Administrator"]
    A1["Add officer: name, GitLab email,<br/>bureau, account role"]
    A2["Change bureau, team or account role"]
    A3["Activate or deactivate"]
  end
  subgraph SYS["System"]
    V1{"Name given and<br/>email valid?"}
    V2{"Email already used?"}
    C["Create account, Active"]
    T["Team reset to the bureau's first team<br/>when the bureau changes"]
    P["PMS role worked out from<br/>account role + bureau or team"]
    L["Audit log entry"]
    X["Alert"]
  end
  A1 --> V1
  V1 -->|"No"| X
  V1 -->|"Yes"| V2
  V2 -->|"Yes"| X
  V2 -->|"No"| C --> P --> L
  A2 --> T --> P
  A3 --> L
  L --> E(["Officer List updated"])
```

| Step | Evidence | Status |
|---|---|---|
| Add officer with validation | `addOfficer` [admin.js:53-59](../../../js/admin.js#L53-L59) | Implemented |
| Change bureau, team or account role | `setOfficer` [admin.js:60-64](../../../js/admin.js#L60-L64) | Implemented |
| PMS role column shows the role each account gets | `pmsRoleOf` [admin.js:148-154](../../../js/admin.js#L148-L154) | Implemented |
| Activate or deactivate | `toggleOfficer` [admin.js:65-69](../../../js/admin.js#L65-L69) | Implemented. Inactive officers drop out of pick-up, testers, SDLC members, owners and timesheets. |
| Edit name or email; delete an officer | — | Missing |

Account roles: PMS Administrator, Director, Deputy Director, Project Manager, Project Coordinator, Bureau Chief, Deputy Bureau Chief, Team Leader, Team Member ([admin.js:5](../../../js/admin.js#L5)). The *Team* column appears only for bureaus with two teams (R&DB, ITIB).

### Bureaus

| Step | Evidence | Status |
|---|---|---|
| List bureaus with their active officer count | `bureausPage` [admin.js:98-104](../../../js/admin.js#L98-L104) | Implemented |
| Add bureau (unique code, upper case) | `addBureau` [admin.js:70-77](../../../js/admin.js#L70-L77) | Implemented |
| Edit or retire a bureau | — | Missing |

A new bureau appears in bureau pickers. Teams and SDLC activities keep their fixed bureaus.

### Roles and permissions

System Settings → **Roles & Permissions** (`rolesAndPermissions`, [admin.js:181-204](../../../js/admin.js#L181-L204)) has three views: *Management & chiefs*, *Team leaders*, *Team members*.

| Part | What the administrator can do | Status |
|---|---|---|
| Roles | See what each role is for, which account roles map to it and how many active officers have it | Implemented |
| Permissions | Tick or untick any of the 19 permissions per role; *Reset to defaults*. The administrator's own column is always ticked. | Implemented (`togglePermission`, `resetPermissions` [admin.js:163-180](../../../js/admin.js#L163-L180)) |
| Menu access | Show or hide each menu item per role; a group is hidden when all its items are | Implemented (`menuAccessPanel`, `toggleMenu` [admin.js:229-263](../../../js/admin.js#L229-L263)) |
| Account role → PMS role | Change which PMS role an account role gives, including "chief / leader / member of the officer's own bureau or team" | Implemented (`setRoleMap` [admin.js:170-173](../../../js/admin.js#L170-L173)) |
| Add a new role | — | Missing |

Every change is written to the audit log. See [actors-and-roles.md](../actors-and-roles.md) for the defaults.

### Workflow configuration

| Need | Status | Notes |
|---|---|---|
| Choose activities per version | Implemented | In the charter or on the Delivery tab, by the PM or Coordinator |
| Edit SDLC templates and the activity list | Missing | `TEMPLATES` and `ACTIVITIES` are fixed ([sdlc.js:8-24](../../../js/sdlc.js#L8-L24)) |
| Edit teams | Missing | `TEAMS` and `TEAM_ROLE_KEYS` are fixed ([tickets.js:7-17](../../../js/tickets.js#L7-L17), [pages.js:14-24](../../../js/pages.js#L14-L24)) |

### System settings, audit and look

| Step | Evidence | Status |
|---|---|---|
| General: default reporting period, timezone, GitLab and Jenkins integration on/off | `settingsForm` [pages.js:1218-1222](../../../js/pages.js#L1218-L1222) | UI Only (stored, never read) |
| Public holidays: date and name; add and remove. The project initialization and charter timelines skip them, with weekends, when working out finish dates. The sample list has Cambodia's 2026–2027 holidays | `holidayPanel`, `addHoliday`, `removeHoliday` [initform.js:33-49](../../../js/initform.js#L33-L49) | Implemented (browser storage) |
| Integrations: GitLab, Jenkins, Telegram status | [admin.js:274](../../../js/admin.js#L274) | UI Only |
| Audit history: account changes, record saves and deletes, decisions and signatures, SDLC changes, assignments, requests, plus each QA request's log | `logAdmin`, `auditTable` [admin.js:49-52](../../../js/admin.js#L49-L52), [admin.js:106-109](../../../js/admin.js#L106-L109) | Implemented (browser storage) |
| Reset all demo data (administrator) | `resetData` [app.js:41-45](../../../js/app.js#L41-L45) | Implemented (mockup feature) |
| Saved data from older versions of the mockup is migrated on load | [app.js:135-203](../../../js/app.js#L135-L203) | Implemented |
| Style picker (Workspace / Registry) and a collapsible icon menu, remembered per browser | [index.html:9](../../../index.html#L9), [app.js:74-122](../../../js/app.js#L74-L122) | Implemented |

## Observations

- **Officer accounts are not used for sign-in.** The role switcher in the top bar decides the role.
- **No edit or delete for officers, and no edit for bureaus.**
- **The audit log records the acting role, not the officer.**
- **Templates, activities and teams cannot be changed without editing the code.**

## Proposed improvements

1. Sign in with GitLab and take the role from the officer account.
2. Allow editing officers and bureaus.
3. Add editing of SDLC templates, activities and teams.
4. Record the officer's name in the audit log.

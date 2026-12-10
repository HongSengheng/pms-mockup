# Administration

**Menu:** Administration → Officers (`officers`), Bureaus (`bureaus`), System Settings (`systemsettings`)
**Files:** [js/admin.js](../../../js/admin.js), [js/pages.js](../../../js/pages.js) (`settingsForm` [pages.js:481-485](../../../js/pages.js#L481-L485)), [js/app.js](../../../js/app.js) (save and reset)
**API:** none (client-side only)
**Actor:** PMS Administrator (supporting system actor; not one of the eight business actors). Other roles see these screens read-only.

## Current implementation

### Officer accounts

```mermaid
flowchart TD
  S(["New officer"]) --> A1
  subgraph AD["PMS Administrator"]
    A1["Add officer: name, GitLab email,<br/>bureau, PMS role"]
    A2["Change bureau or PMS role"]
    A3["Activate or deactivate"]
  end
  subgraph SYS["System"]
    V1{"Name given and<br/>email valid?"}
    V2{"Email already used?"}
    C["Create account, Active"]
    L["Audit log entry"]
    X["Alert"]
  end
  A1 --> V1
  V1 -->|"No"| X
  V1 -->|"Yes"| V2
  V2 -->|"Yes"| X
  V2 -->|"No"| C --> L
  A2 --> L
  A3 --> L
  L --> E(["Officer list updated"])
```

| Step | Evidence | Status |
|---|---|---|
| Add officer with validation | `addOfficer` [admin.js:19-25](../../../js/admin.js#L19-L25) | Implemented |
| Change bureau or PMS role | `setOfficer` [admin.js:26-29](../../../js/admin.js#L26-L29) | Implemented (no effect on access; R3) |
| Activate or deactivate | `toggleOfficer` [admin.js:30-34](../../../js/admin.js#L30-L34) | Implemented. Inactive officers drop out of pick-up, SDLC and task lists. |
| Edit name or email; delete an officer | — | Missing |

PMS roles offered: PMS Administrator, IT Director, Deputy Director, Bureau Chief, Deputy Bureau Chief, Project Manager, Project Coordinator, Team Leader, Team Member / Officer ([admin.js:4](../../../js/admin.js#L4)).

### Bureaus

| Step | Evidence | Status |
|---|---|---|
| List bureaus with their active officer count | `bureausPage` [admin.js:61-67](../../../js/admin.js#L61-L67) | Implemented |
| Add bureau (unique code, upper case) | `addBureau` [admin.js:35-42](../../../js/admin.js#L35-L42) | Implemented |
| Edit or retire a bureau | — | Missing |

A new bureau appears in bureau pickers. SDLC activities and ticket teams keep their fixed bureaus.

### Roles and permissions

| Need | Status | Notes |
|---|---|---|
| Configure roles | Missing | `ROLES` and `ACCOUNT_ROLES` are fixed in code |
| Configure permissions per role | Missing | Each permission is a role check in code (see [actors-and-roles.md](../actors-and-roles.md#what-each-actor-can-do)) |

### Workflow configuration

| Need | Status | Notes |
|---|---|---|
| Choose activities per version | Implemented | SDLC Setup, by the PM, not the administrator |
| Edit workflow templates and activity list | Missing | `TEMPLATES` and `ACTIVITIES` are fixed ([sdlc.js:6-22](../../../js/sdlc.js#L6-L22)) |
| Edit ticket teams | Missing | `TEAMS` is fixed ([tickets.js:7-13](../../../js/tickets.js#L7-L13)) |

### System settings and audit

| Step | Evidence | Status |
|---|---|---|
| Default reporting period, timezone, GitLab and Jenkins integration on/off | `settingsForm` [pages.js:481-485](../../../js/pages.js#L481-L485) | UI Only (stored, never read; U6) |
| Integration health: GitLab, Jenkins, Telegram | [admin.js:79](../../../js/admin.js#L79) | UI Only |
| Audit history: account changes, record saves and deletes, SDLC changes, assignments, plus the QA request log | `logAdmin`, `auditTable` [admin.js:15-18](../../../js/admin.js#L15-L18), [admin.js:69-72](../../../js/admin.js#L69-L72) | Implemented (browser storage) |
| Reset all demo data | `resetData` [app.js:41-45](../../../js/app.js#L41-L45) | Implemented (mockup feature) |

## Observations

- **Officer accounts are not used for sign-in or access.** The role switcher overrides them.
- **No edit or delete for officers, and no edit for bureaus.**
- **The audit log records the acting role, not the officer.**
- **Workflow templates and teams cannot be changed without editing the code.**

## Proposed improvements

1. Sign in with GitLab and take the role and bureau from the officer account.
2. Add role and permission configuration.
3. Add editing of SDLC templates, activities and ticket teams.
4. Record the officer's name in the audit log.
5. Allow editing officers and bureaus.

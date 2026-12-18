# Administration

**Menu:** Administration has three items (merged on 17 Dec 2026):
- **Officers & Roles** (`officers`): tabs *Officer List* and *Roles & Permissions* (`roles`)
- **Bureaus & Deputies** (`bureaus`): tabs *Bureau List*, *Deputy Chiefs* (`deputychiefs`) and *Deputy Directors* (`deputydirectors`)
- **System Settings** (`systemsettings`): tabs *General*, *Public holidays*, *Integrations*, *Audit history*

**Files:** [js/admin.js](../../../js/admin.js), [js/pages.js](../../../js/pages.js) (`PERMISSIONS`, `settingsForm`), [js/initform.js](../../../js/initform.js) (public holidays), [js/app.js](../../../js/app.js) (save, reset, migrations, style and menu)
**API:** none (client-side only)
**Actors:** PMS Administrator (officers, roles, settings). Chiefs assign their deputy chiefs; the PM and the Director set the Deputy Directors' bureaus. Other roles see these screens read-only, or not at all.

## Current implementation

### Officer accounts

Administration → Officers & Roles → *Officer List* (`officersPage`, [admin.js:166-180](../../../js/admin.js#L166-L180)).

```mermaid
flowchart TD
  S(["New officer"]) --> A1
  subgraph AD["PMS Administrator"]
    A1["Add officer (dialog): name, GitLab email,<br/>account role, bureau, team,<br/>Also leads projects (deputy chief)"]
    A2["Change bureau, team, account role<br/>or Also leads projects"]
    A3["Activate or deactivate"]
  end
  subgraph SYS["System"]
    V1{"Name and email valid,<br/>email and name unused?"}
    V2{"Bureau given when the role has one;<br/>one active chief per bureau?"}
    C["Create account, Active"]
    P["PMS role from account role +<br/>bureau or team (shown before saving)"]
    L["Audit log entry; toast with the next step<br/>(deputy chief: chief assigns projects;<br/>Deputy Director: set bureaus)"]
    X["Alert"]
  end
  A1 --> V1
  V1 -->|"No"| X
  V1 -->|"Yes"| V2
  V2 -->|"No"| X
  V2 -->|"Yes"| C --> P --> L
  A2 --> V2
  A3 --> L
  L --> E(["Officer List updated"])
```

| Step | Evidence | Status |
|---|---|---|
| Add officer in a dialog. Bureau and team show only when the account role has them; the bureau has no default. The dialog shows the PMS role the account will get. | `addOfficerDialog`, `addOfficerFields`, `addOfficer` [admin.js:103-139](../../../js/admin.js#L103-L139) | Implemented |
| Checks: valid email, email and name not already used (deputy assignments and *Acting as* go by name), bureau chosen when the role has one, one active Bureau Chief per bureau | `addOfficer`, `setOfficer` [admin.js:125-148](../../../js/admin.js#L125-L148) | Implemented |
| Change bureau, team, account role or *Also leads projects*. Changing to a role without a bureau clears the bureau. | `setOfficer` [admin.js:140-148](../../../js/admin.js#L140-L148) | Implemented |
| PMS role column; a deputy chief who leads shows their leader role "and deputy chief" | `pmsRoleOf` [admin.js:307-314](../../../js/admin.js#L307-L314) | Implemented |
| Activate or deactivate | `toggleOfficer` [admin.js:149-153](../../../js/admin.js#L149-L153) | Implemented. Inactive officers drop out of pick-up, testers, deputies, owners and timesheets. |
| Edit name or email; delete an officer | — | Missing |

Account roles: PMS Administrator, Director, Deputy Director, Project Manager, Project Coordinator, Bureau Chief, Deputy Bureau Chief, Team Leader, Team Member ([admin.js:8](../../../js/admin.js#L8)). The first five have **no bureau** (`NO_BUREAU`, [admin.js:7](../../../js/admin.js#L7)); the list shows "—". The *Team* column is a picker only for bureaus with two teams (R&DB, ITIB).

### Bureaus and deputies

Administration → **Bureaus & Deputies**. The *Deputy Chiefs* tab is shown to the administrator, chiefs, the PM and the Director; the *Deputy Directors* tab only to the administrator, the PM and the Director.

| Tab | What it shows and does | Evidence | Status |
|---|---|---|---|
| Bureau List | Code, name, active officers, the Deputy Director(s) who lead it (with the teams when they lead only some), the chief, the deputy chiefs (marked when they lead projects). The administrator adds a bureau (unique code, upper case). | `bureausPage`, `addBureau` [admin.js:255-262](../../../js/admin.js#L255-L262), [admin.js:154-161](../../../js/admin.js#L154-L161) | Implemented |
| Deputy Chiefs | One bureau at a time (a chief sees their own). Filter chips per deputy chief with counts, *No deputy chief*, search by name or code, 50 projects per page, a select per project, and bulk assign: tick projects, choose a deputy chief or *No deputy chief (remove)*. One deputy chief per project in each bureau. | `deputyPanel`, `depTable`, `depBulk`, `setProjectDeputy` [admin.js:192-250](../../../js/admin.js#L192-L250) | Implemented |
| Deputy Directors | Bureau by bureau: a *Whole bureau* select (for two-team bureaus) and a select per team. One Deputy Director per team; a Deputy Director can lead several bureaus. | `ddPanel`, `setDdBureau`, `setDdTeam` [admin.js:243-254](../../../js/admin.js#L243-L254), [admin.js:86-95](../../../js/admin.js#L86-L95) | Implemented |
| Edit or retire a bureau | — | — | Missing |

A new bureau appears in bureau pickers. Teams and SDLC activities keep their fixed bureaus. How the deputies sign requests is in [qa-uat.md](qa-uat.md#who-signs-a-request).

### Roles and permissions

Officers & Roles → **Roles & Permissions** (`rolesAndPermissions`, [admin.js:336-372](../../../js/admin.js#L336-L372)) has three sub-tabs: *Management & chiefs*, *Team leaders*, *Team members*.

| Part | What the administrator can do | Status |
|---|---|---|
| How an officer gets their PMS role | A read-only table: each account role, the PMS role it gives, and how many active officers have it. The mapping is fixed by how DICT is organised. | Implemented |
| Roles | What each role is for (`ROLE_INFO`, [admin.js:289](../../../js/admin.js#L289)) and how many active officers have it | Implemented |
| Permissions | Tick or untick any of the 22 permissions per role; *Reset to defaults*. The administrator's own column is always ticked. | Implemented (`togglePermission`, `resetPermissions` [admin.js:323-335](../../../js/admin.js#L323-L335)) |
| Menu access | Show or hide each menu item per role; a group is hidden when all its items are | Implemented (`toggleMenu`, `menuAccessPanel` [admin.js:398-433](../../../js/admin.js#L398-L433)) |
| Add a new role | — | Missing |

Every change is written to the audit log. See [actors-and-roles.md](../actors-and-roles.md) for the defaults.

### Workflow configuration

| Need | Status | Notes |
|---|---|---|
| Choose activities per version | Implemented | In the charter or on the Delivery tab, by the PM or Coordinator |
| Edit SDLC templates and the activity list | Missing | `TEMPLATES` and `ACTIVITIES` are fixed ([sdlc.js](../../../js/sdlc.js)) |
| Edit teams | Missing | `TEAMS` and `TEAM_ROLE_KEYS` are fixed ([tickets.js](../../../js/tickets.js), [pages.js:15-25](../../../js/pages.js#L15-L25)) |

### System settings, audit and look

| Step | Evidence | Status |
|---|---|---|
| General: default reporting period, timezone, GitLab and Jenkins integration on/off | `settingsForm` [pages.js:1391](../../../js/pages.js#L1391) | UI Only (stored, never read) |
| Public holidays: date and name; add and remove. The project initialization and charter timelines skip them, with weekends, when working out finish dates. The sample list has Cambodia's 2026–2027 holidays | `holidayPanel`, `addHoliday`, `removeHoliday` [initform.js:33-49](../../../js/initform.js#L33-L49) | Implemented (browser storage) |
| Integrations: GitLab, Jenkins, Telegram status | `systemsettings` page [admin.js:448-457](../../../js/admin.js#L448-L457) | UI Only |
| Audit history: account changes, deputy assignments, record saves and deletes, decisions and signatures, SDLC changes, assignments, requests, plus each QA request's log | `logAdmin`, `auditTable` [admin.js:97](../../../js/admin.js#L97), [admin.js:264](../../../js/admin.js#L264) | Implemented (browser storage) |
| Reset all demo data (administrator) | `resetData` [app.js:42](../../../js/app.js#L42) | Implemented (mockup feature) |
| Saved data from older versions of the mockup is migrated on load: old menu keys become the merged ones, management accounts lose their bureau, deputy chiefs get *Also leads projects*, new samples are added once | [app.js](../../../js/app.js) (flags such as `adminMenusMerged`, `managementNoBureau`, `featureSamples`) | Implemented |
| Style picker (Workspace / Registry / Route line) and a collapsible icon menu, remembered per browser | [index.html](../../../index.html), [app.js](../../../js/app.js) | Implemented |

## Observations

- **Officer accounts are not used for sign-in.** The role switcher and *Acting as* in the top bar decide who is acting.
- **No edit or delete for officers, and no edit for bureaus.**
- **The audit log records the acting role, not the officer.**
- **Templates, activities and teams cannot be changed without editing the code.**

## Proposed improvements

1. Sign in with GitLab and take the role and the officer from the account.
2. Allow editing officers and bureaus.
3. Add editing of SDLC templates, activities and teams.
4. Record the officer's name in the audit log.

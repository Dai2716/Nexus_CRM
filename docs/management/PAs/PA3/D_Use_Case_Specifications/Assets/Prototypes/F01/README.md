# F01 — Prototype SVGs

Editable SVG mockups for the five F01 use cases, following the Nexus CRM prototype style used by F02 and UC-007. Auth screens use the same navy and blue brand palette with a focused form layout.

| Use case | Screen files |
|---|---|
| UC-001 — Register | `UI-01_Login-Page-With-Register-Option.svg`<br>`UI-02_Registration-Form.svg`<br>`UI-03_Duplicate-Email-Error.svg`<br>`UI-04_Registration-Success.svg`<br>`UI-05_Registration-Failure.svg` |
| UC-002 — Login | `UI-01_Login-Form.svg`<br>`UI-02_Login-Lockout.svg`<br>`UI-03_Deactivated-Account.svg`<br>`UI-04_Manager-Workspace.svg`<br>`UI-05_Counselor-Workspace.svg` |
| UC-003 — Logout | `UI-01_Account-Menu-For-Logout.svg`<br>`UI-02_Session-Expired-Login.svg`<br>`UI-03_Logout-Failure.svg` |
| UC-004 — Update Personal Profile | `UI-01_Profile-Overview.svg`<br>`UI-02_Edit-Profile-Form.svg`<br>`UI-03_Profile-Validation-Errors.svg`<br>`UI-04_Profile-Save-Failure.svg` |
| UC-005 — Edit Staff Account | `UI-01_Staff-Account-List.svg`<br>`UI-02_Edit-Counselor-Account.svg`<br>`UI-03_Account-Update-Result.svg` |

These are proposed interface mockups for review. Names, values, manager contacts, and dates are illustrative. They are not implementation screenshots.


## Explicit error and exception states

**UC-001 Register:** UI-06_Registration-Field-Validation.svg.

**UC-002 Login:** UI-06_Incorrect-Credentials.svg, UI-07_Authentication-Service-Unavailable.svg.

**UC-005 Edit Staff Account:** UI-04_Staff-Account-Validation.svg, UI-05_Staff-Account-Not-Found.svg, UI-06_Staff-Account-Access-Denied.svg, UI-07_Staff-Account-Conflict.svg, UI-08_Staff-Account-Save-Failure.svg.



New state assets: UC-001 UI-06 registration validation; UC-002 UI-06 incorrect credentials and UI-07 authentication service unavailable; UC-005 UI-04 validation/restricted fields, UI-05 target not found, UI-06 permission denied, UI-07 concurrent change, UI-08 save failure.

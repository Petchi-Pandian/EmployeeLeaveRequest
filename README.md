# leave-request-solution

## Summary

Short summary on functionality and used technologies.

This project is a Leave Request Portal built using the SharePoint Framework (SPFx) with React and PnPjs. It allows employees to submit leave requests, view their requests, cancel or delete them, and integrates with Power Automate to send approval emails to managers and status updates to employees.

The solution demonstrates full CRUD operations, form validation, user-based filtering, and workflow automation.

[picture of the solution in action, if possible]

## Used SharePoint Framework Version

![version](https://img.shields.io/badge/version-1.20.0-green.svg)

## Applies to

- [SharePoint Framework](https://aka.ms/spfx)
- [Microsoft 365 tenant](https://docs.microsoft.com/en-us/sharepoint/dev/spfx/set-up-your-developer-tenant)

> Get your own free development tenant by subscribing to [Microsoft 365 developer program](http://aka.ms/o365devprogram)

## Prerequisites
Node.js (LTS version)
SPFx development environment setup
Access to a SharePoint Online site
SharePoint list named LeaveRequests
Power Automate access
> Any special pre-requisites?

## Solution

| Solution    | Author(s)                                               |
| ----------- | ------------------------------------------------------- |
| folder name | Author details (name, company, twitter alias with link) |

## Version history

| Version | Date             | Comments        |
| ------- | ---------------- | --------------- |
| 1.1     | March 10, 2021   | Update comment  |
| 1.0     | January 29, 2021 | Initial release |

## Disclaimer

**THIS CODE IS PROVIDED _AS IS_ WITHOUT WARRANTY OF ANY KIND, EITHER EXPRESS OR IMPLIED, INCLUDING ANY IMPLIED WARRANTIES OF FITNESS FOR A PARTICULAR PURPOSE, MERCHANTABILITY, OR NON-INFRINGEMENT.**

---

## Minimal Path to Awesome

- Clone this repository
- Ensure that you are at the solution folder
- in the command-line run:
  - **npm install**
  - **gulp serve**

> Include any additional steps as needed.

## Features

Description of the extension that expands upon high-level summary above.

This extension illustrates the following concepts:

- topic 1
- topic 2
- topic 3

This solution includes the following features:

Leave Request Form with validation
Create leave request using PnPjs
My Requests tab with user-based filtering
Cancel leave request (status update)
Delete leave request (soft delete using IsDeleted flag)
Integration with Power Automate for approval emails
HTML email templates for professional notifications

This extension illustrates the following concepts:

SPFx React Web Part development
PnPjs for SharePoint CRUD operations
Power Automate integration
People Picker usage
SharePoint list data handling

> Notice that better pictures and documentation will increase the sample usage and the value you are providing for others. Thanks for your submissions advance.

> Share your web part with others through Microsoft 365 Patterns and Practices program to get visibility and exposure. More details on the community, open-source projects and other activities from http://aka.ms/m365pnp.
SharePoint List Structure

The solution uses a SharePoint list named LeaveRequests with the following columns:

Column Name	Type	Notes
Title	Single line	Leave Title
StartDate	Date	Required
EndDate	Date	Required
LeaveType	Choice	Casual, Sick, Earned
Reason	Multiple lines	Required
Status	Choice	Draft, Pending, Approved, Rejected, Cancelled
EmployeeEmail	Person	Current user
ManagerEmail	Person	Selected via People Picker
IsDeleted	Yes/No	Soft delete flag
Power Automate Flow

The solution includes a Power Automate flow with:

Trigger: When an item is created
Approval: Start and wait for approval (manager)
Condition: Approve / Reject
Actions:
Update SharePoint item status
Send HTML email to employee
## References

- [Getting started with SharePoint Framework](https://docs.microsoft.com/en-us/sharepoint/dev/spfx/set-up-your-developer-tenant)
- [Building for Microsoft teams](https://docs.microsoft.com/en-us/sharepoint/dev/spfx/build-for-teams-overview)
- [Use Microsoft Graph in your solution](https://docs.microsoft.com/en-us/sharepoint/dev/spfx/web-parts/get-started/using-microsoft-graph-apis)
- [Publish SharePoint Framework applications to the Marketplace](https://docs.microsoft.com/en-us/sharepoint/dev/spfx/publish-to-marketplace-overview)
- [Microsoft 365 Patterns and Practices](https://aka.ms/m365pnp) - Guidance, tooling, samples and open-source controls for your Microsoft 365 development
SharePoint Framework documentation
Microsoft Graph usage in SPFx
Power Automate integration
Microsoft 365 development guidance
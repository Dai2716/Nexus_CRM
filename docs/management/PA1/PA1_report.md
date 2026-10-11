# PA1 Project Report

Course: CS300 - CSC13002 Introduction to Software Engineering  

Assignment: Project Assignment 1 PA1 2026  

Group ID: Group 07 

Project name: Nexus_CRM 

## Group Members

| No | Student ID | Full Name | Email |
|---:|---|---|---|
| 1 | [24120432] | [Le Duy Tai] | [dtai2716@gmail.com] |
| 2 | [24120337] | [Lam Tuan Khanh] | [ltk54264@gmail.com] | 
| 3 | [24120400] | [Phan Le Thanh Nhan] | [thanhnhan01081209@gmail.com] |
| 4 | [24120376] | [Tran Ngoc Truc Ly] | [tranngoctrucly2006@gmail.com] |
| 5 | [24120325] | [Nguyen Quang Huy] | [nqh6264@gmail.com] |

## Table of Contents

1. Project Proposal
2. Existing App Survey
3. Team Contract
4. Development Tools and Process Setup
5. Git Log and Evidence
6. Appendix AI Usage Notes

# 1 Project Proposal

Performed by: Tran Ngoc Truc Ly, Nguyen Quang Huy  
Reviewed by: Tran Ngoc Truc Ly, Nguyen Quang Huy  
Edited by: Tran Ngoc Truc Ly, Nguyen Quang Huy

## 1.1 Introduction

Performed by: Tran Ngoc Truc Ly  
Reviewed by: Nguyen Quang Huy  
Edited by: Tran Ngoc Truc Ly

Nexus CRM is a web-based application designed to help educational organizations manage their admissions processes through a centralized platform. During admissions, educational organizations need to collect and manage prospective student information from multiple sources, assign counselors, track application progress, manage communication activities, and evaluate admissions outcomes. Relying on separate tools or manual management methods can lead to fragmented information, difficulties in monitoring work progress, an increased risk of overlooking prospective students, and challenges in evaluating admissions performance.

Nexus CRM aims to centralize data and support the entire admissions process, from collecting prospective student information, classifying and assigning leads, tracking interactions, and updating admissions progress to managing course enrollment outcomes. The system provides tools for managing information, organizing tasks, searching for courses, and generating reports, while integrating an AI-powered email draft assistant to support consultation activities. Through these capabilities, Nexus CRM helps reduce the risk of overlooking prospective students, improve collaboration, and support data-driven decision-making for educational organizations.

## 1.2 Target Users and Usage Environments

Performed by: Nguyen Quang Huy  
Reviewed by: Tran Ngoc Truc Ly  
Edited by: Nguyen Quang Huy

### Target Users

| Actor | Description | Main Goals |
|---|---|---|
| Manager | The head of the admissions or consulting team at an educational organization. | Manage staff accounts and permissions, organize counseling teams, assign leads to counselors, manage course information, and monitor admissions results. |
| Counselor | A consulting staff member who works directly with prospective students. | Receive assigned leads, search for suitable courses, consult leads, update admission progress, record activities and follow-up tasks, convert enrolled leads into students, and draft emails with AI support. |

### Usage Environments

Nexus CRM is a **web application**. Users access it on desktop computers, laptops, or tablets through a modern web browser with a stable Internet connection. The application is mainly used in the workplace, at the admissions office of an educational organization. A separate mobile app is not needed. The system has no public registration: Managers create the accounts of all staff members.

## 1.3 Functional Groups

Performed by: Tran Ngoc Truc Ly  
Reviewed by: Nguyen Quang Huy  
Edited by: Tran Ngoc Truc Ly

Nexus CRM consists of eight functional groups designed to support educational organizations in managing prospective student information, organizing admissions processes, assigning and tracking tasks, managing course enrollments, and evaluating admissions performance. The application supports two main user roles: Manager and Counselor, with access permissions based on their respective responsibilities. In addition to these functional groups, the system includes an AI Email Draft Assistant for counselors, which is described in Section 1.4.

| No | Functional Group | Main Actor or Actors | Related Use Cases | User Value |
|---:|---|---|---|---|
| 1 | Authentication & Account Management | Manager, Counselor | Log in, log out, update personal profile, create/edit/deactivate/reactivate user accounts, manage role-based permissions | Secures user information and controls access based on assigned roles. |
| 2 | Team & Assignment Management | Manager, Counselor | Manage counseling teams, view counselors, assign leads, reassign leads, view assigned leads | Establishes clear responsibilities, improves workload coordination, and reduces the risk of overlooked leads. |
| 3 | Lead Management | Manager, Counselor | Enter information through a standardized form, automatically create lead records, view/edit leads, search, filter, classify leads, detect duplicates | Centralizes prospective student information, simplifies data entry, and improves information retrieval. |
| 4 | Admission Pipeline Management | Manager, Counselor | View leads by stage, update admission status, manage pipeline stages, view status history, record lost reasons | Provides clear visibility into admission progress and helps identify leads requiring attention. |
| 5 | Course Management | Manager, Counselor | Create/edit/deactivate courses, manage tuition fees, duration, class schedules, enrollment capacity, search and filter courses | Provides accurate course information and helps counselors identify suitable courses for prospective students. |
| 6 | Activity & Task Management | Manager, Counselor | Record calls and consultations, view interaction timelines, create/update tasks, set deadlines and priorities, track overdue tasks, monitor progress | Reduces missed follow-up activities and improves task management. |
| 7 | Student & Enrollment Management | Manager, Counselor | Convert leads into student records, manage student and guardian information, record course enrollments, view enrollment history | Maintains consistent student information and supports enrollment record management. |
| 8 | Admissions Dashboard & Reporting | Manager, Counselor | View lead statistics, track admission progress, calculate conversion rates, report enrollments by course, monitor counselor performance, view personal reports | Supports performance evaluation, work progress monitoring, and data-driven decision-making. |

### Detailed Feature Descriptions

#### 1.3.1 Authentication & Account Management

This functional group allows users to log in, log out, and update their personal information. Managers can create, edit, deactivate, or reactivate employee accounts and manage access permissions based on the Manager and Counselor roles within their authorized scope. The system enforces role-based access control to ensure users can only perform operations appropriate to their responsibilities.

#### 1.3.2 Team & Assignment Management

This functional group enables Managers to organize counseling teams, manage team members, and assign prospective students to Counselors. Managers can monitor workloads and reassign leads when necessary, while Counselors can view the leads assigned to them. Clear assignment of responsibilities improves collaboration and reduces the risk of overlooking prospective students during admissions.

#### 1.3.3 Lead Management

This functional group allows users to enter prospective student information through a standardized form, from which the system automatically creates and stores a lead record without requiring duplicate data entry. Users can view, edit, search, filter, and classify leads based on their sources, learning needs, or courses of interest. The system also supports duplicate detection to reduce the creation of multiple records for the same prospective student.

#### 1.3.4 Admission Pipeline Management

This functional group tracks each lead's progress through defined admission stages, such as New, Contacted, Consulting, Enrolled, and Lost. Counselors can update admission statuses, record reasons for unsuccessful enrollments, and review status change histories, while Managers can manage pipeline stages and monitor overall team progress. Organizing the admissions process into clearly defined stages helps users identify the current status of each lead and determine which cases require attention.

#### 1.3.5 Course Management

This functional group allows Managers to create, edit, and manage course information, including learning levels, duration, class schedules, tuition fees, enrollment months, and enrollment capacity. Counselors can search and filter courses based on criteria such as class schedules, tuition ranges, starting months, and learning levels to identify options that match prospective students' needs. These capabilities improve information accessibility and support more accurate course consultations.

#### 1.3.6 Activity & Task Management

This functional group allows Counselors to record communication activities, consultation details, and notes associated with each lead in a chronological interaction timeline. Users can create follow-up tasks, set deadlines and priorities, update completion statuses, and identify overdue tasks. Managers can monitor their teams' task progress to identify prospective students who have not received timely follow-up or support.

#### 1.3.7 Student & Enrollment Management

This functional group supports converting leads into official student records after successful course enrollment while preserving previously collected information. Users can update student profiles, manage contact or guardian information, and record enrolled courses. The system also provides access to enrollment histories, ensuring data consistency and reducing repetitive data entry.

#### 1.3.8 Admissions Dashboard & Reporting

This functional group provides summarized reports on prospective student numbers, admission progress, conversion rates, and course enrollment results. Managers can monitor workloads, task progress, and counselor performance, while Counselors can view statistics related to their assigned responsibilities. These reports help educational organizations evaluate admissions performance, identify operational issues, and make data-driven decisions.

## 1.4 AI Powered Feature

Performed by: Nguyen Quang Huy  
Reviewed by: Tran Ngoc Truc Ly  
Edited by: Nguyen Quang Huy

### Feature Name

AI Email Draft Assistant

### Problem Addressed

Counselors write many similar emails every day: course consultation emails, follow-up emails after a consultation, updates about course schedules, tuition, or starting months, and messages to leads who have not responded. Writing each email by hand takes a lot of time, and the quality and tone often differ between counselors. Counselors also need to look up the lead's name, courses of interest, and course details every time, which can cause mistakes and delayed follow-ups.

### User Experience

The counselor uses the feature in five steps:

1. The counselor opens a lead, for example a prospective student who is interested in an English communication course, and chooses to draft an email.
2. The counselor selects the purpose of the email (course consultation, follow-up after consultation, course information update, or re-contacting an inactive lead), the language, and the tone.
3. The system automatically collects the needed data: the lead's name, courses of interest, learning needs, related course information (tuition, class schedule, starting month), and recent notes from the lead's interaction timeline.
4. The AI generates a draft with a subject, greeting, main content, and closing.
5. The counselor reviews and edits the draft, can regenerate it if needed, and then copies it to send through their own email account.

```mermaid
flowchart LR
    A[Counselor selects lead] --> B[Choose email purpose, language, tone]
    B --> C[System collects lead, course, and timeline data]
    C --> D[AI generates subject and body]
    D --> E{Counselor reviews}
    E -->|Edit or regenerate| D
    E -->|Approve| F[Copy draft and send from personal email]
```

The counselor remains responsible for checking the information before sending. The system does not send emails automatically.

### Practical Value

This is a meaningful AI feature and not a simple keyword suggestion. The AI produces a complete, personalized email by combining structured CRM data (lead information, course details, and the interaction history) with the chosen purpose, language, and tone. It saves counselors time on repetitive writing, keeps the content and tone of messages consistent, reduces mistakes caused by copying information by hand, and helps counselors follow up on leads on time. Because the counselor reviews every draft, the feature supports the counselor and does not replace human judgment.

### Initial Technical Direction

The feature will use a Large Language Model (LLM) through an API for content generation. The backend will build a prompt from a template for each email type and fill it with the selected lead's data, such as name, courses of interest, course details, and recent timeline notes. The model returns a subject and body, which the web interface shows in an editable form. To protect privacy, the system sends only the data needed for the email. The API key is stored in server-side environment variables and is never committed to the repository.

# 2 Existing App Survey

Performed by: Phan Le Thanh Nhan, Lam Tuan Khanh, Nguyen Quang Huy, Tran Ngoc Truc Ly
Reviewed by: Le Duy Tai
Edited by: Le Duy Tai

## 2.1 Survey Scope

We surveyed OnePageCRM and HubSpot because both support contact management, follow-up activities, record ownership, and sales pipelines. These workflows are relevant to Edu CRM, where admissions counselors manage prospective students, record consultations, schedule follow-ups, and track enrollment progress. The survey draws on Part C of *Report PA1 SE7* and all nine supplied screenshots for each application (18 screenshots in total). The platform column identifies the web interfaces surveyed; mobile interfaces were not evaluated.

| No | Existing App or Website | Platform | Link | Reason for Selection |
|---:|---|---|---|---|
| 1 | OnePageCRM | Web | [Official features page](https://www.onepagecrm.com/features/) | Its Action Stream, Next Action, contact profiles, and sales pipeline provide useful references for daily counseling and lead follow-up. |
| 2 | HubSpot | Web | [Official CRM page](https://www.hubspot.com/products/crm) | Its contact records, task management, configurable properties, and pipeline tools provide references for organizing admissions data and team responsibilities. |

## 2.2 Existing App 1 OnePageCRM

Performed by:  Lam Tuan Khanh, Phan Le Thanh Nhan
Reviewed by: Le Duy Tai
Edited by:  Le Duy Tai

### Overview

OnePageCRM is a sales CRM for users and teams that manage contacts, follow-ups, and sales opportunities. Its Action Stream and Next Action emphasize what the user should do next for each contact. Part C also documents activity records, a sales pipeline, dashboards, AI contact summaries, email connection, and Autoflow configuration.

### Key Screenshots and Observations

**Screenshot 1: Login — accessing the CRM workspace**

![OnePageCRM login form](img/OnePageCRM/login.png)

The login page offers email and password fields, a Google sign-in option, password visibility, and a password-recovery link. This is the entry point for returning users. Edu CRM can adopt clearly labeled fields and a prominent login button, while keeping its planned administrator-created staff accounts.

**Screenshot 2: Users — managing staff and user groups**

![OnePageCRM users and user groups](img/OnePageCRM/user_and_team.png)

The Users tab lists the account owner and provides Add user and Add user group buttons, with Plans and Billing in separate tabs. This screen supports locating staff accounts and starting user or group management. Edu CRM can use a similarly distinct administration area for staff accounts, counseling teams, and roles.

**Screenshot 3: Catalog items — browsing products and prices**

![OnePageCRM catalog items](img/OnePageCRM/product_management.png)

The Items page displays a searchable table containing item names, descriptions, costs, and prices, alongside a Create Item button and a Bundles navigation option. This supports browsing the catalog and starting item creation. Edu CRM can adapt the table structure for courses, showing level, duration, tuition, and upcoming classes instead of general sales items.

**Screenshot 4: Contact profile — reviewing information before a consultation**

![OnePageCRM contact profile](img/OnePageCRM/Prospect_Lead_Management.png)

The profile groups contact details, organization, status, tags, and background information in one view. Sidebar options include status, tags, lead source, and filters. This supports selecting a contact and reviewing their context before an interaction. Edu CRM can use a similar layout to present a prospective student's learning needs, course interest, and contact information.

**Screenshot 5: Next Action — planning and completing follow-ups**

![OnePageCRM Next Action and follow-up tasks](img/OnePageCRM/tasks.png)

The Actions panel highlights a follow-up due today and lists later actions with dates and completion checkboxes. Note, Call, Meeting, and Deal controls appear nearby. This supports reviewing the next task, recording an interaction, and planning subsequent contact. Edu CRM should make the next follow-up and due date prominent and keep activity controls close to the lead record.

**Screenshot 6: Activity — reviewing interactions and record changes**

![OnePageCRM activity history](img/OnePageCRM/activity.png)

The Activity page combines team and date-range filters with categories such as Notes, Calls, Meetings, Deals, Actions, Emails, and Logs. Visible entries include a deal-stage change, a deleted deal, a meeting, and a call, with the acting user and relative time. Edu CRM can adopt a chronological activity view to help counselors review previous consultations and managers trace important changes.

**Screenshot 7: Sales pipeline — reviewing opportunities by stage**

![OnePageCRM sales pipeline](img/OnePageCRM/deals.png)

The pipeline arranges deal cards under stages such as Qualified, Demo scheduled, Trial started, Proposal sent, Negotiation, and Payment

**Screenshot 8: Dashboard — monitoring activity and sales outcomes**

![OnePageCRM dashboard](img/OnePageCRM/dashboard.png)

The dashboard presents totals for contacts, actions, notes, and deals, followed by new, won, and pending deal summaries. Team and date-range filters appear above charts for lost reasons and won deals versus target. Edu CRM can use the same summary-card and chart structure for new leads, enrollments, counselor outcomes, and Lost Reasons.

**Screenshot 9: Weekly report — reviewing results for a defined period**

![OnePageCRM weekly sales report](img/OnePageCRM/report.png)

The Weekly Sales Report shows its reporting period and a table of contacts, deals, and actions organized by user and weekly segment. This supports reviewing activity and outcomes within a defined time window. Edu CRM can adapt this structure to compare assigned leads and enrollment outcomes by counselor, with the selected period clearly stated.

### Strengths

- Action Stream and Next Action give follow-up work a clear visual priority.
- Contact information and nearby activity controls support continuity between interactions.
- The survey documents capabilities beyond Edu CRM's planned scope, including AI contact summaries, mailbox connection, and configurable Autoflow.

### Limitations or Opportunities

- The surveyed workflow uses general sales concepts. Edu CRM can provide dedicated course, placement-test, trial-class, and student–guardian records.
- Sales stages and deal values need interpretation for admissions work. Edu CRM can present enrollment stages and course-related outcomes directly.
- The captured email and Autoflow screens show setup options, not completed integrations or verified automation. Edu CRM's planned scope should remain explicit: counselors review AI email drafts and send them manually.

## 2.3 Existing App 2 HubSpot

Performed by:  Nguyen Quang Huy, Tran Ngoc Truc Ly
Reviewed by:  Le Duy Tai
Edited by:  Le Duy Tai

### Overview

HubSpot is a broader CRM platform for teams managing contacts, companies, tasks, and deals. Part C highlights configurable contact properties, task assignment, priorities and reminders, property history, search and filtering, pipeline setup, and calendar connection. These features provide references for managing admissions records and coordinating counselors.

### Key Screenshots and Observations

**Screenshot 1: Sign-in — starting account authentication**

![HubSpot sign-in page](img/Hubspot/auth.png)

The sign-in screen asks for an email address and provides a Continue button, along with an account-creation link. The capture shows the first authentication step only. Edu CRM can adopt the focused layout and clear primary action, while using its own staff login flow without public self-registration.

**Screenshot 2: Users and Teams — administering staff access**

![HubSpot Users and Teams settings](img/Hubspot/user_and_team.png)

The settings page separates Users, Seats, and Teams and provides views for active users, pending invitations, bounced invitations, and deactivated users. Search, filters, an Add users control, and a visible administrator role support account administration. Edu CRM can adapt these patterns to manage staff status, counseling teams, and Admin, Manager, and Counselor roles.

**Screenshot 3: Object setup — explaining an inactive feature**

![HubSpot inactive Projects object setup](img/Hubspot/product_management.png)

Although the file is named product_management.png, the selected object in the screenshot is Projects. The page explains that this object is deactivated and offers an action to activate it in the Data Model Builder; it does not show a product catalog. The useful pattern for Edu CRM is a clear explanation and next action when a setup prerequisite is missing.

**Screenshot 4: Contacts — browsing records and identifying ownership**

![HubSpot contacts and ownership](img/Hubspot/Lead_Management.png)

The Contacts page displays a table of names, email addresses, phone numbers, and contact owners. Tabs separate all, personal, and unassigned contacts, while filters include owner, creation date, last activity date, and lead status. This supports finding records and identifying ownership. Edu CRM can adapt these patterns to help counselors find assigned leads and managers review unassigned enquiries.

**Screenshot 5: Tasks — organizing follow-ups by due date**

![HubSpot task views and filters](img/Hubspot/tasks.png)

The Tasks page provides All tasks, Due today, Overdue, and Upcoming views, with filters for assignee, task type, stage, and due date. The captured view reports that no tasks match the current filters. A banner offers calendar connection, but does not demonstrate a completed connection. Edu CRM can adopt the due-date views and clear empty-state messages to help counselors manage follow-ups.

**Screenshot 6: Deals — viewing pipeline stages and starting data entry**

![HubSpot deals pipeline](img/Hubspot/deals.png)

The Deals page shows a pipeline board with named stages, owner and date filters, and options to add or import deals. The captured board contains no deals, so it illustrates the layout and onboarding flow rather than actual progress. Edu CRM can use clear admissions-stage labels and offer relevant actions when its lead or pipeline views are empty.

**Screenshot 7: Audit Log — inspecting account actions**

![HubSpot audit log and login history](img/Hubspot/auditlog.png)

The Audit Log page provides All Logs, Login History, and Security Activity tabs, together with filters for category, action, user, and date. Visible rows identify login events, the acting user, the date of change, and the source. Edu CRM can adopt a filterable audit table to make important staff actions traceable.

**Screenshot 8: Dashboard — reviewing CRM data at a glance**

![HubSpot CRM Data Overview dashboard](img/Hubspot/dashboard.png)

The CRM Data Overview dashboard arranges reports into cards, including new contacts, contacts over time, contact sources, and deals by stage. Owner and date-range filters apply context to the overview, and the contact-sources card explicitly reports no data for the selected period. Edu CRM can adapt this layout for admissions metrics and use clear messages when a reporting period has no results.

**Screenshot 9: Reports — finding and organizing analyses**

![HubSpot reports list](img/Hubspot/report.png)

The Reports page lists analyses such as total activity count, activity type breakdown, activities over time, and calls by outcome. Tabs, favorites, search, and filters for dashboard, owner, and update information help users locate reports. Edu CRM can adopt clear report names and a compact list for lead sources, pipeline progress, counselor outcomes, and Lost Reasons.

### Strengths

- Configurable contact properties and pipeline stages offer flexibility beyond Edu CRM's predefined admissions workflow.
- Task ownership, priorities, reminders, and due-date views provide useful references for coordinating follow-up work.
- Searchable records, detailed property history, and guided setup previews support navigation and traceability.

### Limitations or Opportunities

- The surveyed contacts, companies, and deals require adaptation to an education context. Edu CRM can organize its workflow around learners, courses, and admissions.
- General configuration offers flexibility but still requires decisions about fields and stages. Edu CRM can provide predefined admissions terminology and a required Lost Reason.
- Empty views and connection setup screens do not establish successful end-to-end use. The survey supports UI observations, while Edu CRM's completed lead, scheduling, and enrollment flows will require their own validation.

## 2.4 Comparison Summary

Performed by:  Lam Tuan Khanh
Reviewed by:  Phan Le Thanh Nhan 
Edited by:  Lam Tuan Khanh

### Common Features

Both applications support contact information management, follow-up activities, responsibility assignment, pipeline stages, search and filtering, and access to historical context. OnePageCRM emphasizes the next action and logged interactions, while HubSpot provides configurable records, task controls, and property-change history. Part C also documents communication-related setup in both applications; these setup screens should not be treated as evidence of successful integration.

### Differentiation of Our Proposed App

Edu CRM will focus on admissions for educational organizations. It will connect prospective-student records with courses, placement tests, trial classes, student–guardian information, and admissions reporting. Its predefined stages will be New, Contacted, Consulting, Trial, Enrolled, and Lost. A Lost Reason will be required to help staff understand unsuccessful enrollment opportunities.

The AI Email Draft Assistant will use lead, course, and relevant schedule information to draft consultation, appointment-confirmation, trial-reminder, or follow-up emails. Counselors will review, edit, and copy the text into their own email client for manual sending. Course suggestions will remain rule-based; automatic email sending and enrollment predictions are outside the proposed AI scope.

These differences define a focused education workflow. They do not establish that Edu CRM is generally superior to either surveyed application.

### UI and UX Patterns to Adopt

| Pattern | Source App | Why We Will Adopt It | How We Will Adapt It |
|---|---|---|---|
| Prioritized follow-up agenda | OnePageCRM | It makes the next task and its urgency visible immediately. | Show assigned leads with follow-up deadlines, priorities, and overdue status for each counselor. |
| Contextual lead record | OnePageCRM | Users can review relationship context before taking the next action. | Keep lead details, courses of interest, consultation notes, and task history together in a clear lead profile. |
| Stage-based pipeline | OnePageCRM | A board view makes progress and stalled work easy to scan. | Use admission stages such as New, Contacted, Consulting, Enrolled, and Lost; retain status history and lost reasons. |

# 3 Team Contract

Performed by: Lam Tuan Khanh, Phan Le Thanh Nhan  
Reviewed by: Tran Ngoc Truc Ly, Nguyen Quang Huy  
Edited by: Lam Tuan Khanh, Phan Le Thanh Nhan

## 3.1 Team Roles and Responsibilities

All members work as full-stack engineers and participate in requirements, design, implementation, testing, and documentation. The primary responsibilities for each member are as follows:

| Member | Role | Primary Responsibilities |
|---|---|---|
| Lê Duy Tài | Team Leader / Full-stack Developer | Coordinate tasks, monitor progress, support both frontend and backend development, and oversee integration and submission. |
| Trần Ngọc Trúc Ly | Frontend Developer | Lead UI layout and reusable interface components; ensure consistent presentation across screen sizes. |
| Nguyễn Quang Huy | Frontend Developer | Implement user interactions, connect interfaces to APIs, and test frontend workflows. |
| Lâm Tuấn Khanh | Backend Developer | Lead database design and implement core APIs and data validation. |
| Phan Lê Thành Nhân | Backend Developer | Implement authentication and access control, support API integration, and test backend functionality. |

These roles indicate primary responsibilities. All members work as full-stack engineers and participate in requirements, design, implementation, testing, and documentation.

## 3.2 Communication Plan

Zalo is the main communication channel. Members check messages daily and respond within 6 hours. The team meets 2–3 times per week, with times agreed according to members’ availability. Each sprint includes one Sprint Planning meeting, two Scrum meetings spread across the sprint, and one Sprint Review meeting. Decisions and action items are recorded after meetings.

| Topic | Agreement |
|---|---|
| Main communication tool | Zalo (members check messages daily and respond within 6 hours) |
| Meeting frequency | 2–3 times per week (times agreed according to members' availability) |
| Sprint meetings | 1 Sprint Planning meeting, 2 Scrum meetings, 1 Sprint Review meeting per sprint |
| Decision & action item recording | Decisions and action items are recorded after meetings |

## 3.3 Work Schedule and Deadlines

The PA1 internal deadline is 00:00 (12:00 AM, UTC+7) on Oct 9, 2026, two days before the official deadline of Oct 11, 2026 supplied by the team. The remaining time is reserved for review, corrections, and submission.

At Sprint Planning, the team sets task deadlines and milestones for drafting, peer review, and final integration. Each task is recorded in the agreed task-management tool before work begins, with one owner, creation and assignment dates, and its actual completion date when finished.

Members share their availability before meetings and report delay risks as soon as possible, preferably at least 24 hours before the task deadline. The leader arranges support or reassigns work and records a revised internal deadline without changing the official submission deadline.

## 3.4 Code and Documentation Standards

Code and documentation are version-controlled in a private Git repository. Members follow consistent naming and formatting, use separate branches and descriptive commits, and obtain at least one teammate’s review before merging. Changes must pass relevant functional and integration checks. Secrets and credentials must not be committed.

Reports are written in English using Markdown and submitted alongside with PDF versions. Each section identifies its author, reviewer, and editor. AI-assisted content must be checked and its use disclosed.

## 3.5 Accountability and Performance

Contribution is assessed through completed tasks, work quality, reviews, and meeting participation. Missed commitments lead to a discussion and an agreed recovery deadline. Repeated non-participation is documented, reflected honestly in contribution reports, and escalated to the TA or instructor when necessary.

## 3.6 Decision Making Process

The team seeks consensus; otherwise, a majority vote decides. The leader coordinates implementation within the agreed scope.

## 3.7 Conflict Resolution

Disagreements are first discussed respectfully by the members involved, then mediated by the leader. Unresolved issues are referred to the TA or instructor.

## 3.8 Review and Update Process

The contract is reviewed at each Sprint Review or when team circumstances change. Amendments require all members’ agreement and are recorded in the document history.

# 4 Development Tools and Process Setup

Performed by: Le Duy Tai  
Reviewed by: Le Duy Tai
Edited by: Le Duy Tai

## 4.1 Scrum Process

Performed by: Le Duy Tai  
Reviewed by: Le Duy Tai
Edited by: Le Duy Tai

Group 07 follows Scrum, with each project assignment treated as one Sprint. The PA1 Sprint runs from September 21 to October 10, 2026, and includes one Sprint Planning meeting, two Scrum meetings, and one Sprint Review. The team uses Zalo and Google Meet to discuss progress, coordinate tasks, and resolve issues.

All five members attended the first three meetings: Le Duy Tai, Lam Tuan Khanh, Phan Le Thanh Nhan, Tran Ngoc Truc Ly, and Nguyen Quang Huy. All five members are scheduled to attend the Sprint Review on October 10, 2026.

| Scrum Activity | Date | Platform | Discussion Focus | Participants | Status | Meeting Minutes |
|---|---|---|---|---|---|---|
| Sprint Planning | September 21, 2026 | Zalo | Agree on the initial project idea and PA1 direction. | All five members | Completed | |
| Scrum Meeting 1 | September 28, 2026 | Google Meet | Finalize the project idea and agree on the report content. | All five members | Completed | |
| Scrum Meeting 2 | September 29, 2026 | Google Meet | Finalize the tasks for surveying existing applications. | All five members | Completed | |
| Sprint Review | October 10, 2026 | Google Meet | Review the PA1 deliverables and discuss lessons learned. | All five members | Completed | |

## 4.2 Required Tools

Performed by: Le Duy Tai  
Reviewed by: Le Duy Tai
Edited by: Le Duy Tai

| Tool Type | Selected Tool | Link or Evidence | Setup Status |
|---|---|---|---|
| Moodle | Moodle | All five members can access the course Moodle page for assignment announcements and submissions. | Done |
| Class notification channel | Discord | The class Discord channel is used for general notifications, discussions, and questions. | In use |
| Communication tools | Zalo and Google Meet | The Zalo group is named "Nhom 7 SE" and includes all five members. Google Meet is used for online meetings. | Done |
| Task management | Jira | Project: SE-G07. [Jira board](https://dtai2716.atlassian.net/jira/software/projects/SCRUM/boards/1?filter=&groupBy=none). | Done |
| Git repository | GitHub | [Nexus_CRM repository](https://github.com/Dai2716/Nexus_CRM.git). The repository is private, and all five members have been invited. | Done |
| AI coding accounts | ChatGPT Plus | Four of the five members have obtained a one-month free ChatGPT Plus subscription. | Partial: 4/5 members confirmed |
| Spec Kit | Spec Kit | Le Duy Tai will set up and initialize Spec Kit starting from PA2. | Planned for PA2 |

Team members check the Zalo group every 6 hours to stay informed about task updates and discussions. Le Duy Tai manages GitHub access for instructors and teaching assistants when requested.

Tool setup evidence is stored in [evidences](evidences). Jira screenshots have been captured and will be added to this directory.

The current AI account status records access to ChatGPT Plus; registration for free educational AI coding accounts for all five members has not yet been confirmed. The team is considering a shared paid subscription after the free period, but this remains a future plan rather than a completed setup.

## 4.3 Task Management Rules

Performed by: Le Duy Tai  
Reviewed by: Le Duy Tai
Edited by: Le Duy Tai

The team uses Jira project SE-G07 to manage project work. The board contains three task statuses: To Do, In Review, and Done. Tasks move to In Review when they are ready for checking and to Done when the work is actually complete. The team records the actual creation, assignment, and completion dates for each task.

The team follows these task management rules:

- Every project task must be logged, including report writing, coding, self learning, testing, and documentation.
- Each task must be assigned to exactly one member.
- Each task must include creation date, assignment date, and completion date.
- Tasks must be created and assigned before work begins.
- Completed tasks must be marked done only when the work is actually finished.
- Weekly reports must include screenshots of all tasks.

## 4.4 Git Repository Structure

Performed by: Le Duy Tai  
Reviewed by: Le Duy Tai
Edited by: Le Duy Tai

The private GitHub repository stores both source code and Markdown documentation. Source code is organized into frontend and backend directories under `src/`. Project reports and supporting evidence are stored under `docs/management/`.

```text
/
├── src/
│   ├── frontend/
│   ├── backend/
│   └── .gitignore
├── docs/
│   ├── management/
│   │   └── PA1
│   ├── requirements/
│   ├── analysis-and-design/
│   └── test/
└── README.md
```

## 4.5 Security Rules

Performed by: Le Duy Tai  
Reviewed by:  Le Duy Tai 
Edited by: Le Duy Tai

The team must not commit API keys, passwords, access tokens, credentials, or private configuration values to the repository. Sensitive configuration is kept in local environment variables or `.env` files. The `src/.gitignore` file excludes `.env` files within the source directory from version control.

Before committing changes, team members check the files to be included and ensure that no secrets appear in source code, documentation, or screenshots. Repository access is limited to authorized collaborators, with Le Duy Tai responsible for granting access to instructors and teaching assistants when needed.

# 5 Git Log and Evidence

Performed by: [Le Duy Tai]  
Reviewed by: [Le Duy Tai]  

## 5.1 Repository Evidence

Repository link: [https://github.com/Dai2716/Nexus_CRM.git]  
Default branch: [main]  

## 5.2 Commit History

### 5.2.1 Truc Ly
![[Git log showing PA1 scope updates, AI usage evidence, and report contributions.]](img/git_log/Tran_Ngoc_Truc_Ly.png)

[The commits highlight updates to the PA1 project scope and AI usage evidence, alongside other team members' report contributions and merged pull requests.]
### 5.2.2 Thanh Nhan
![Git log showing backend development, staff authentication implementation, and worklog updates.](img/git_log/Phan_Le_Thanh_Nhan.png)

[The commits demonstrate progress in establishing the backend foundation, implementing staff authentication and session management, and documenting verified backend work.]

### 5.2.3 Quang Huy
![Git commit showing the addition of Section 1 of the PA1 project proposal.](img/git_log/Nguyen_Quang_Huy.png)

[The commit records the contribution of the PA1 project proposal, demonstrating progress in preparing the project's initial documentation.]
### 5.2.4 Duy Tai
The evidence can be found in [img/git_log/Le_Duy_Tai.txt](img/git_log/Le_Duy_Tai.txt).

[The commits demonstrate the progression from initial project setup to backend integration and PA1 report development, highlighting the coordination and merging of contributions from multiple team members.]

### 5.2.1 Tuan Khanh
![Git log showing PA1 report updates, team contract documentation, and merged pull requests.](img/git_log/Lam_Tuan_Khanh.png)

[The commits highlight contributions to the PA1 project proposal and team contract sections, demonstrating collaborative documentation development through Git branches and pull request merges.]

## 5.3 Task Board Evidence


### 5.3.1 Home

![Jira SCRUM Sprint 0 task board showing the completion status of all three main tasks.](evidences/Jira/Home.png)

[The board organizes the project into workflow columns and tracks three main tasks: Existing App Survey, PA1 Report Completion, and Report Summarization. All three tasks are marked as Done, with their subtasks completed, demonstrating task assignment, progress tracking, and completion within the sprint.]

### 5.3.2 Task 1
![Jira task details showing the completed existing application survey and its four subtasks.](evidences/Jira/Task1.png)

[Task 1 (SCRUM-1) is marked as Done with the highest priority, and all four subtasks are completed. The survey work is distributed among team members, demonstrating collaborative research and task management.]

### 5.3.3 Task 2
![Jira task details showing the completed PA1 report and its five subtasks.](evidences/Jira/Task2.png)

[Task 2 (SCRUM-9) is marked as Done, with all five subtasks completed by team members. This demonstrates collaborative task distribution and progress tracking in preparing the PA1 report.]

### 5.3.4 Task 3
![Jira task details showing the completion of Task 3: Summarize Reports.](evidences/Jira/Task3.png)

[Task 3 (SCRUM-15) is assigned to Tai Duy in SCRUM Sprint 0, marked as Done with medium priority and a due date of October 11, 2026, demonstrating the completion of the report summarization task.]


## 5.4 Communication Tool Evidence

Performed by: Le Duy Tai  
Reviewed by: Pending team review  
Edited by: Le Duy Tai

**Zalo group setup**

![Zalo group information showing Nhom 7 SE and five members](evidences/zalo.png)

The screenshot shows the team's Zalo group, "Nhom 7 SE", with five members. The group serves as the main channel for project discussions, task coordination, and sharing meeting links, as described in Section 3.2.

**Google Meet coordination**

![Message sharing a Google Meet link with the team](evidences/googlemeet.png)

The screenshot shows a Google Meet link shared through the team's communication channel to coordinate an online meeting. It documents meeting-link sharing; attendance, meeting completion, and discussion outcomes are recorded separately in meeting minutes.

# 6 Appendix AI Usage Notes

Performed by: [All of 5 members]  
Reviewed by: [All of 5 members]  
Edited by: [All of 5 members]


## 6.1 Declaration of AI Use

Our team used AI tools as support tools only. We reviewed, edited, validated, and took responsibility for all submitted content.

## 6.2 AI Usage Notes


| Name | Tool Name and Version | Platform | Access Time | Prompt or Usage Summary | Purpose of Use | AI Generated Content | Student Work and Validation | Evidence |
|---|---|---|---|---|---|---|---|---|
| Phan Le Thanh Nhan | ChatGPT (model ID: gpt-6-astra-wm) | OpenAI ChatGPT | October 4, 2026, 14:50 (GMT+7) | Recall the team's proposed software and previously discussed project direction. | Review the project context before planning backend development. | A summary of Nexus CRM, the proposed education focus, previously discussed features, and uncertainties about the confirmed scope. | The student subsequently supplied the PA1 report reference and an initialized project folder screenshot to clarify the project context. | [https://chatgpt.com/share/6acadb23-f18c-83ec-9cb4-e644eacad4f1](https://chatgpt.com/share/6acadb23-f18c-83ec-9cb4-e644eacad4f1) |
| Phan Le Thanh Nhan | ChatGPT (model ID: gpt-6-astra-wm) | OpenAI ChatGPT | October 4, 2026, 15:20–15:33 (GMT+7) | Create a Markdown backend development contract with manageable tasks, verification criteria, and a persistent worklog for AI-assisted development. | Organize backend work and define a traceable development workflow. | Drafts of BACKEND_VIBECODE_CONTRACT.md and BACKEND_WORKLOG.md, including 59 tasks, dependencies, proposed responsibilities, acceptance criteria, and logging rules. | The student supplied the project context, backend responsibilities, and workflow requirements. Repository inspection and execution of tests were deferred to implementation because the conversation did not include access to the actual source code. | [https://chatgpt.com/share/6acadb23-f18c-83ec-9cb4-e644eacad4f1](https://chatgpt.com/share/6acadb23-f18c-83ec-9cb4-e644eacad4f1) |
| Phan Le Thanh Nhan | ChatGPT (model ID: gpt-6-astra-wm) | OpenAI ChatGPT | October 4, 2026, 15:42 (GMT+7) | Assess whether repeatedly reading the contract and worklog would consume too many tokens. | Reduce unnecessary context loading during future AI-assisted development. | A proposed document organization separating rules, current state, task details, and historical logs, with selective reading by task ID. | The student questioned the efficiency of the initial workflow and used the discussion to specify a more concise revision. The conversation contains no measured token-usage results. | [https://chatgpt.com/share/6acadb23-f18c-83ec-9cb4-e644eacad4f1](https://chatgpt.com/share/6acadb23-f18c-83ec-9cb4-e644eacad4f1) |
| Le Duy Tai | ChatGPT Plus | OpenAI ChatGPT | 08/10/2026 15:39 | Requested a template for the PA1 report and translation of selected text into English. | Report structure and English translation. | A suggested PA1 report template and English translations of the supplied text. | Reviewed the report structure against the assignment requirements, checked the translations against the original text, and revised the wording to reflect my own understanding. | [https://chatgpt.com/s/cx_6acb005265788191b30a5b95865400e2] |
| Tran Ngoc Truc Ly | ChatGPT (model version not recorded) | ChatGPT | October 10, 2026 (time not recorded) | Help draft and revise Sections 1.1 and 1.3 based on the team's requirements, using English and Markdown. | Complete the introduction and functional groups of Nexus CRM. | Draft introduction, draft functionality, and detailed descriptions of the functional groups. | The student defined the requirements, reviewed the draft, requested revisions to match the project scope, and selected and adjusted the content included in the report. | [Chat history](https://chatgpt.com/share/6acaead7-3ee8-83ec-8c37-7078ff288bdf) |
| Lam Tuan Khanh | Claude (version not recorded) | Anthropic Claude | September 30, 2026 (time not recorded) | Generate captions for the selected OnePageCRM screenshots in the App 2 survey. | Draft screenshot captions. | Initial captions for the Action Stream, contact record, and pipeline screenshots. | The team selected and edited captions to match the screenshots and the report's admissions context. | N/A, September 30, 2026. |
| Lam Tuan Khanh | Claude (version not recorded) | Anthropic Claude | September 30, 2026 (time not recorded) | Generate draft report content for the OnePageCRM App 2 survey. | Prepare an initial survey draft. | Draft overview, observations, strengths, limitations, and adaptation ideas. | The team revised the draft, kept only relevant content, and checked it against the selected screenshots and Nexus CRM requirements. | N/a, September 30, 2026. |
| Lam Tuan Khanh | OpenAI Codex (GPT-5) | OpenAI Codex | October 10, 2026 (current session) | Review the report; refine the OnePageCRM App 2 survey; reduce the screenshot set; restore the project-provided image links; and draft applicable content for Section 2.4. | Edit and integrate the existing-app survey. | A concise App 2 survey using three screenshots; revised captions and observations; the Nexus CRM differentiation paragraph; and three OnePageCRM-derived UI/UX patterns. | The report content was checked against Sections 1 and 2.3. The three image links were validated against the project files; the team remains responsible for final review and approval. | [evidences/Lam_Tuan_Khanh_ChatLog.md] |
| Nguyen Quang Huy | Claude Sonnet 5.5 | Claude (claude.ai) | October 10-11, 2026 | Translate the Vietnamese draft of Sections 1.2 and 1.4 into English following the PA1 template; check the teammates' sections (1.1, 1.3, Team Contract, Development Tools) for errors and inconsistencies; translate sections into Vietnamese for reading; get guidance on the Git workflow, Git log, and the AI usage note format. | Complete the target users, usage environments, and AI feature sections of Nexus CRM, and support the review of the report. | English translation and formatting of Sections 1.2 and 1.4, the Mermaid diagram and technical direction text of the AI feature, small edits to Sections 1.1 and 1.3 (removed leftover Vietnamese text, added a reference to Section 1.4, rewrote one repeated phrase), review comments, and Vietnamese translations of other sections (for reading only, not included in the report). | The student wrote the original Vietnamese draft (project idea, functional scope, and the AI email assistant), adapted Sections 1.2 and 1.4 to the Nexus CRM scope with two actors, compared the content with the PA1-2026 requirements, edited the text manually, and submitted it through a Pull Request for team review. | https://claude.ai/share/1bece833-bfd1-4cbe-8c34-662d9d6066f3 |

# 7 Submission Checklist

Before submitting, confirm that the package includes:

- [x] Markdown report file.
- [x] PDF exported from the Markdown report.
- [x] Screenshots for at least two similar apps or websites.
- [x] Captions and explanations for all screenshots.
- [x] Team contract section.
- [x] Evidence of communication tool setup.
- [x] Evidence of task board setup with tasks assigned to exactly one member each.
- [x] Evidence of private Git repository setup.
- [x] Git log screenshot or exported log.
- [x] AI coding account evidence for each member.
- [x] Appendix with either Declaration of No AI Use or AI Usage Notes.
- [x] Zip file named `PA1-Group[GroupId].zip`.

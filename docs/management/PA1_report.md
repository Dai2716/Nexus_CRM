# PA1 Project Report Template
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
| 1 | Authentication & Account Management | Manager, Counselor | Log in, log out, update personal profile, change password, create/edit/deactivate/reactivate user accounts, manage role-based permissions | Secures user information and controls access based on assigned roles. |
| 2 | Team & Assignment Management | Manager, Counselor | Manage counseling teams, view counselors, assign leads, reassign leads, view assigned leads | Establishes clear responsibilities, improves workload coordination, and reduces the risk of overlooked leads. |
| 3 | Lead Management | Manager, Counselor | Enter information through a standardized form, automatically create lead records, view/edit leads, search, filter, classify leads, detect duplicates | Centralizes prospective student information, simplifies data entry, and improves information retrieval. |
| 4 | Admission Pipeline Management | Manager, Counselor | View leads by stage, update admission status, manage pipeline stages, view status history, record lost reasons | Provides clear visibility into admission progress and helps identify leads requiring attention. |
| 5 | Course Management | Manager, Counselor | Create/edit/deactivate courses, manage tuition fees, duration, class schedules, enrollment capacity, search and filter courses | Provides accurate course information and helps counselors identify suitable courses for prospective students. |
| 6 | Activity & Task Management | Manager, Counselor | Record calls and consultations, view interaction timelines, create/update tasks, set deadlines and priorities, track overdue tasks, monitor progress | Reduces missed follow-up activities and improves task management. |
| 7 | Student & Enrollment Management | Manager, Counselor | Convert leads into student records, manage student and guardian information, record course enrollments, view enrollment history | Maintains consistent student information and supports enrollment record management. |
| 8 | Admissions Dashboard & Reporting | Manager, Counselor | View lead statistics, track admission progress, calculate conversion rates, report enrollments by course, monitor counselor performance, view personal reports | Supports performance evaluation, work progress monitoring, and data-driven decision-making. |

### Detailed Feature Descriptions

#### 1.3.1 Authentication & Account Management

This functional group allows users to log in, log out, update their personal information, and change their passwords. Managers can create, edit, deactivate, or reactivate employee accounts and manage access permissions based on the Manager and Counselor roles within their authorized scope. The system enforces role-based access control to ensure users can only perform operations appropriate to their responsibilities.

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

Performed by: [Name or names]  
Reviewed by: [Name or names]  
Edited by: [Name or names]

## 2.1 Survey Scope

[Briefly explain which existing applications were selected and why they are relevant to the proposed project.]

| No | Existing App or Website | Platform | Link | Reason for Selection |
|---:|---|---|---|---|
| 1 | [App name] | Web Mobile Both | [URL] | [Why this app is similar or useful to survey] |
| 2 | [App name] | Web Mobile Both | [URL] | [Why this app is similar or useful to survey] |
| 3 | [Optional app name] | Web Mobile Both | [URL] | [Why this app is similar or useful to survey] |

## 2.2 Existing App 1 [App Name]

Performed by: [Name or names]  
Reviewed by: [Name or names]  
Edited by: [Name or names]

### Overview

[Write a short overview of the app, its target users, and its main purpose.]

### Key Screenshots and Observations

![Screenshot 1 caption: [screen name and purpose]](images/app1-screen1.png)

[Explain what this screen shows, what user flow it supports, and what the team learned from it.]

![Screenshot 2 caption: [screen name and purpose]](images/app1-screen2.png)

[Explain what this screen shows, what user flow it supports, and what the team learned from it.]

![Screenshot 3 caption: [screen name and purpose]](images/app1-screen3.png)

[Explain what this screen shows, what user flow it supports, and what the team learned from it.]

### Strengths

- [Strength 1]
- [Strength 2]
- [Strength 3]

### Limitations or Opportunities

- [Limitation or opportunity 1]
- [Limitation or opportunity 2]
- [Limitation or opportunity 3]

## 2.3 Existing App 2 OnePageCRM

Performed by: Lam Tuan Khanh, Phan Le Thanh Nhan  
Reviewed by: Lam Tuan Khanh, Phan Le Thanh Nhan 
Edited by: Lam Tuan Khanh, Phan Le Thanh Nhan

### Overview

OnePageCRM is a web-based CRM for small sales teams and solo sellers. Its central idea is the **Next Action**: every contact has one clearly identified follow-up with a due date. The system turns these actions into a daily agenda, while contact records retain relationship details and deal progress can be monitored in a pipeline.

The app is relevant to Nexus CRM because admissions counselors likewise need to identify the next student follow-up, preserve interaction context, and track each lead through a defined process.

### Key Screenshots and Observations

![OnePageCRM Action Stream: contacts are ordered by their next follow-up and due date.](images/app2-screen1.png)

The Action Stream is the home agenda. It lists contacts with their next task, due-date status, value, and lead status, helping users begin the day with the most urgent follow-up. Nexus CRM can apply this pattern to show counselors the leads that need attention without requiring them to search through the full activity history.

![OnePageCRM contact record: relationship details and the current action are kept in one place.](images/app2-screen2.png)

The contact record centralizes identity and organization information, status, tags, background notes, and actions. This supports a focused follow-up workflow: a user opens the person from the agenda, reviews the context, records the interaction, and schedules the next action. Nexus CRM should similarly keep prospective-student details, consultation notes, and follow-up tasks together on a lead record.

![OnePageCRM pipeline: deals are displayed as cards across weighted sales stages.](images/app2-screen18.png)

The Pipeline presents deals as movable cards across stages, with a probability and weighted value visible for each stage. It provides a quick view of progress and stalled work. Nexus CRM can adapt the same visual model for admission stages such as New, Contacted, Consulting, Enrolled, and Lost.

### Strengths

- The Action Stream makes the next follow-up and its urgency immediately visible.
- A single contact view keeps relationship context and follow-up work connected.
- The stage-based pipeline gives a clear, scannable view of progress.

### Limitations or Opportunities

- The general sales terminology and deal fields must be adapted to admissions concepts such as leads, courses, and enrollments.
- The contact page can become long when it contains many kinds of information; Nexus CRM should use clear sections and concise summaries.
- The workflow is primarily designed for individual sales follow-ups, so Nexus CRM needs explicit support for counselor assignment and team oversight.

## 2.4 Comparison Summary

Performed by: Lam Tuan Khanh
Reviewed by: [Name or names]  
Edited by: [Name or names]

### Common Features

[Summarize the features that the surveyed apps have in common.]

### Differentiation of Our Proposed App

Nexus CRM adapts the useful follow-up and pipeline ideas from OnePageCRM to the admissions domain. Instead of general sales contacts and deals, it manages prospective students, courses, counseling activities, enrollments, and the conversion of successful leads into student records. Managers can organize counseling teams, assign or reassign leads, and monitor counselor workloads, while Counselors can search course information and record consultation outcomes. The system also adds an AI Email Draft Assistant that prepares a reviewable, personalized email from the lead's information, course details, and recent interaction history; it does not send emails automatically.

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
Reviewed by:   
Edited by: Le Duy Tai

## 4.1 Scrum Process

Performed by: Le Duy Tai  
Reviewed by:   
Edited by: Le Duy Tai

Group 07 follows Scrum, with each project assignment treated as one Sprint. The PA1 Sprint runs from September 21 to October 10, 2026, and includes one Sprint Planning meeting, two Scrum meetings, and one Sprint Review. The team uses Zalo and Google Meet to discuss progress, coordinate tasks, and resolve issues.

All five members attended the first three meetings: Le Duy Tai, Lam Tuan Khanh, Phan Le Thanh Nhan, Tran Ngoc Truc Ly, and Nguyen Quang Huy. All five members are scheduled to attend the Sprint Review on October 10, 2026.

| Scrum Activity | Date | Platform | Discussion Focus | Participants | Status | Meeting Minutes |
|---|---|---|---|---|---|---|
| Sprint Planning | September 21, 2026 | Zalo | Agree on the initial project idea and PA1 direction. | All five members | Completed | |
| Scrum Meeting 1 | September 28, 2026 | Google Meet | Finalize the project idea and agree on the report content. | All five members | Completed | |
| Scrum Meeting 2 | September 29, 2026 | Google Meet | Finalize the tasks for surveying existing applications. | All five members | Completed | |
| Sprint Review | October 10, 2026 | Google Meet | Review the PA1 deliverables and discuss lessons learned. | All five members | Planned | |

## 4.2 Required Tools

Performed by: Le Duy Tai  
Reviewed by:   
Edited by: Le Duy Tai

| Tool Type | Selected Tool | Link or Evidence | Setup Status |
|---|---|---|---|
| Moodle | Moodle | All five members can access the course Moodle page for assignment announcements and submissions. | Done |
| Class notification channel | Discord | The class Discord channel is used for general notifications, discussions, and questions. | In use |
| Communication tools | Zalo and Google Meet | The Zalo group is named "nhom 7" and includes all five members. Google Meet is used for online meetings. | Done |
| Task management | Jira | Project: SE-G07. [Jira board](https://dtai2716.atlassian.net/jira/software/projects/SCRUM/boards/1?filter=&groupBy=none). | Done |
| Git repository | GitHub | [Nexus_CRM repository](https://github.com/Dai2716/Nexus_CRM). The repository is private, and all five members have been invited. | Done |
| AI coding accounts | ChatGPT Plus | Four of the five members have obtained a one-month free ChatGPT Plus subscription. | Partial: 4/5 members confirmed |
| Spec Kit | Spec Kit | Le Duy Tai will set up and initialize Spec Kit starting from PA2. | Planned for PA2 |

Team members check the Zalo group every 6 hours to stay informed about task updates and discussions. Le Duy Tai manages GitHub access for instructors and teaching assistants when requested.

Tool setup evidence is stored in [PA1_images](PA1_images/). Jira screenshots have been captured and will be added to this directory.

The current AI account status records access to ChatGPT Plus; registration for free educational AI coding accounts for all five members has not yet been confirmed. The team is considering a shared paid subscription after the free period, but this remains a future plan rather than a completed setup.

## 4.3 Task Management Rules

Performed by: Le Duy Tai  
Reviewed by:   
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
Reviewed by:   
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
│   │   ├── PA1_report.md
│   │   └── PA1_images/
│   ├── requirements/
│   ├── analysis-and-design/
│   └── test/
└── README.md
```

## 4.5 Security Rules

Performed by: Le Duy Tai  
Reviewed by:   
Edited by: Le Duy Tai

The team must not commit API keys, passwords, access tokens, credentials, or private configuration values to the repository. Sensitive configuration is kept in local environment variables or `.env` files. The `src/.gitignore` file excludes `.env` files within the source directory from version control.

Before committing changes, team members check the files to be included and ensure that no secrets appear in source code, documentation, or screenshots. Repository access is limited to authorized collaborators, with Le Duy Tai responsible for granting access to instructors and teaching assistants when needed.

# 5 Git Log and Evidence

Performed by: [Name or names]  
Reviewed by: [Name or names]  
Edited by: [Name or names]

## 5.1 Repository Evidence

Repository link: [Private repository link]  
Default branch: [main or master]  
Documentation location: [docs path]

## 5.2 Commit History

![Git log screenshot caption: repository commit history](images/git-log.png)

[Briefly explain the main commits and how they show team progress.]

## 5.3 Task Board Evidence

![Task board screenshot caption: sprint task board](images/task-board.png)

[Briefly explain how the board follows the assignment rules.]

# 6 Appendix AI Usage Notes

Performed by: [Name or names]  
Reviewed by: [Name or names]  
Edited by: [Name or names]

Choose one declaration below and delete the other one before submission.

## 6.1 Declaration of No AI Use

Throughout the entire project assignment, our team did not use any AI tools in any form.

## 6.2 AI Usage Notes

Our team used AI tools as support tools only. We reviewed, edited, validated, and took responsibility for all submitted content.

| Tool Name and Version | Platform | Access Time | Prompt or Usage Summary | Purpose of Use | AI Generated Content | Student Work and Validation | Evidence |
|---|---|---|---|---|---|---|---|
| Claude (version not recorded) | Anthropic Claude | September 30, 2026 (time not recorded) | Generate captions for the selected OnePageCRM screenshots in the App 2 survey. | Draft screenshot captions. | Initial captions for the Action Stream, contact record, and pipeline screenshots. | The team selected and edited captions to match the screenshots and the report's admissions context. | N/A, September 30, 2026. |
| Claude (version not recorded) | Anthropic Claude | September 30, 2026 (time not recorded) | Generate draft report content for the OnePageCRM App 2 survey. | Prepare an initial survey draft. | Draft overview, observations, strengths, limitations, and adaptation ideas. | The team revised the draft, kept only relevant content, and checked it against the selected screenshots and Nexus CRM requirements. | N/a, September 30, 2026. |
| OpenAI Codex (GPT-5) | OpenAI Codex | October 10, 2026 (current session) | Review the report; refine the OnePageCRM App 2 survey; reduce the screenshot set; restore the project-provided image links; and draft applicable content for Section 2.4. | Edit and integrate the existing-app survey. | A concise App 2 survey using three screenshots; revised captions and observations; the Nexus CRM differentiation paragraph; and three OnePageCRM-derived UI/UX patterns. | The report content was checked against Sections 1 and 2.3. The three image links were validated against the project files; the team remains responsible for final review and approval. | Codex chat history, October 10, 2026. |

# 7 Submission Checklist

Before submitting, confirm that the package includes:

- [ ] Markdown report file.
- [ ] PDF exported from the Markdown report.
- [ ] Screenshots for at least two similar apps or websites.
- [ ] Captions and explanations for all screenshots.
- [ ] Team contract section.
- [ ] Evidence of communication tool setup.
- [ ] Evidence of task board setup with tasks assigned to exactly one member each.
- [ ] Evidence of private Git repository setup.
- [ ] Git log screenshot or exported log.
- [ ] AI coding account evidence for each member.
- [ ] Appendix with either Declaration of No AI Use or AI Usage Notes.
- [ ] Zip file named `PA1-Group[GroupId].zip`.

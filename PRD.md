# Product Requirements Document (PRD)
## Project Name: TaskForge (TaskForge Workspace)
**Version:** 2.0.0  
**Target Platform:** Web (Desktop & Mobile Responsive)  
**Evaluator Reference:** TestSprite.com Automation Framework

---

## 1. Project Overview

### 1.1 Purpose
TaskForge (TaskForge Workspace) is a high-velocity, build-in-public collaboration platform designed for developers, designers, product managers, and founders. It bridges the gap between structured project management (Linear-style boards) and developer-focused social hubs (GitHub Projects, Notion, and Discord).

### 1.2 Target Users
* **Software Developers:** Seek lightweight, keyboard-friendly task tracking and showcases.
* **Product Designers:** Seek spaces to present prototypes, design systems, and gather feedback.
* **Founders & Creators:** Seek platforms to share updates, attract contributors, and list open roles.

### 1.3 Core Objectives
* **Increase Velocity:** Streamline project management with sub-100ms task updates and quick actions.
* **Encourage Transparency:** Build in public by sharing logs, discussions, and changelogs.
* **Optimize Operations:** Provide live workspace metrics, streaks, and reputation markers.

### 1.4 Technology Stack
* **Frontend Core:** React 19, Vite 8, React Router DOM 7, Zustand.
* **Styles & UI:** Tailwind CSS, custom glassmorphism styling tokens, Material Symbols.
* **Backend Core:** Node.js, Express.js, TypeScript.
* **Database Layer:** MongoDB (Mongoose ODM).
* **Communication Layer:** Socket.io (Real-time syncing).
* **Security Layer:** JWT (HTTPOnly Cookies), bcryptjs hashing, express-rate-limit.

### 1.5 Problems Solved & Business Value
* **Tool Fatigue:** Consolidates Jira (tasks), LinkedIn (feed), and StackOverflow (Q&A) into one UI.
* **Developer Isolation:** Promotes public-facing development timelines to attract users and recruiters.

---

## 2. Functional Requirements

### 2.1 Secure Authentication Flow
* **Endpoints:**
  * `POST /api/auth/register` (Inputs: `name`, `email`, `password`. Output: User object, HTTPOnly cookie).
  * `POST /api/auth/login` (Inputs: `email`, `password`. Output: User object, HTTPOnly cookie).
  * `POST /api/auth/logout` (Output: success status, clears cookie).
  * `POST /api/auth/forgot-password` (Input: `email`. Output: Success message, sends reset email).
  * `POST /api/auth/reset-password/:token` (Input: `password`. Output: Success status).
* **Workflows & Validations:**
  * **Registration validation:** Live password strength meter (Weak, Medium, Strong). Checks 3 criteria: minimum 8 characters, at least 1 number, and at least 1 special character.
  * **Axios interceptor (`api.ts`):** Automatically intercepts `401 Unauthorized` responses and silently requests `/api/auth/refresh`. Excludes login/register/forgot/reset endpoints to prevent loops.

### 2.2 Developer Dashboard
* **Route:** `/dashboard`
* **Workflow:** Hosts Streak tracking (🔥 27 Days), Developer Level (Expert Builder), and Reputation (12,450 XP).
* **Workspace Selector:** Fetches live workspaces via `GET /workspaces` and filters active statistics.
* **Quick Actions Integration:**
  * **Create Project Modal:** Submits Project Name, Description, and Workspace to `POST /projects`.
  * **Invite Contributor Modal:** Submits invite requests to `POST /workspaces/:id/invite`.
  * **Start Discussion Modal:** Saves discussion thread to local storage (`taskforge_custom_discussions`).
  * **Ask Question Modal:** Saves question thread to local storage (`taskforge_custom_qas`).
  * **Publish Changelog Modal:** Saves changelogs to local storage (`taskforge_custom_changelog`).

### 2.3 My Tasks Workspace
* **Route:** `/my-tasks`
* **Layout:** Tabbed panel with:
  * **Kanban Board:** Columns (Backlog, Todo, In Progress, Review, Done).
  * **List View:** Metadata database table.
  * **Calendar View:** June 2026 calendar cell grid.
  * **Analytics:** SVG graphs showing workload capacities.
* **Task Drawer:** Clicking a card slides in a drawer from the right, supporting checklist modifications, description edits, and task deletions.
* **Simulation controls:** Switch state buttons to test the Empty State, Loading skeletons, and Error connection lost pages.

### 2.7 Project Showcases & Kanban
* **Route:** `/projects`
* **Layout:** Three-column view:
  * **Left Column:** Project switcher for TaskForge, DevTrack, AI Interview Coach, and CodeSync.
  * **Center Column:** Interactive Kanban board columns where card elements feature status-change selectors.
  * **Right Column:** Workspace Analytics (Completion progress, velocity points) and Recent Activity logs.

### 2.8 Community Feed
* **Route:** `/feed`
* **Layout:** Timeline displaying posts with author name, role avatar, content, and tags. Includes a dynamic "Share an Update" compose card at the top. Synced with local storage key `taskforge_custom_posts`.

---

## 3. Non-Functional Requirements

### 3.1 Performance & Latency
* **Core Page Load:** The public landing page must render in under **500ms** on standard broadband.
* **Sub-100ms Interactions:** State updates (liking a post, moving tasks, changing tabs) must render under **100ms** on the client.

### 3.2 Security & Data Integrity
* **JWT Storage:** Session access tokens must be stored in secure memory, and refresh tokens inside HTTPOnly, SameSite cookies.
* **Database Protection:** Standard query bodies must be sanitized using `express-mongo-sanitize` to mitigate Operator Injection.
* **Rate Limiting:**
  * Standard routes: Max 1000 requests per 15 minutes.
  * Auth routes: Max 500 requests per 15 minutes.

### 3.3 Accessibility & Responsiveness
* **Tailwind Layout:** All pages must dynamically scale down to mobile viewports (390px width) using responsive headers and slide-out navigation overlays.
* **Fonts:** Use Google Fonts (Inter) with high contrast colors (light background, dark text) complying with WCAG AA guidelines.

---

## 4. Testing & Validation Requirements

### 4.1 Positive Test Scenarios
1. **Registration:** Submit valid `name`, `email` (unique), and a strong `password`. Verify that a success toast appears and the browser redirects to `/dashboard`.
2. **Dashboard Quick Actions:** Create a project named "Test Project" in the default workspace. Navigate to the Projects showcase page and verify it appears in the sidebar.
3. **Feed Composer:** Publish a post with title "Release v2.0" and tags `#React`. Verify it prepends to the Feed timeline instantly.

### 4.2 Negative & Boundary Test Scenarios
1. **Weak Password Registration:** Submit a password of less than 8 characters without numbers/special keys. Verify that the criteria checklist shows failures and the submit button triggers a validation toast.
2. **Brute Force Registration:** Trigger more than 500 registration attempts from a single IP within 15 minutes. Verify that the server responds with a `429 Too Many Requests` status.
3. **Empty Kanban State:** Clear all active tasks for a workspace. Verify that the Kanban panel displays the empty state graphic: `📁 No Tasks Yet`.

### 4.3 Automated Verification Metrics (TestSprite Evaluation)
* **API Success Rate:** 100% of standard CRUD requests must return HTTP status codes `200` or `201`.
* **State Preservation:** Page refresh must preserve local storage logs for custom posts, Q&As, and projects.

---

## 5. User Stories & Acceptance Criteria

### 5.1 User Story: Account Registration
* **User Story:** As a new user, I want to create an account with password validation so that I can securely log in to the workspace.
* **Acceptance Criteria:**
  * **Given** I am on the `/register` page:
  * **When** I enter a password:
  * **Then** the UI must update the criteria checkmarks (green for met, red/gray for unmet).
  * **And** when I click register with all requirements met, I must receive a welcome toast and be logged in.
  * **Error Condition:** Submitting a weak password must block the request and show a Toast warning.

### 5.2 User Story: Creating Showcase Projects
* **User Story:** As an authenticated developer, I want to create a new showcase project from the dashboard quick actions panel so that it instantly appears in the showcases list.
* **Acceptance Criteria:**
  * **Given** I am logged in and on `/dashboard`:
  * **When** I click "Create Project" and fill out the name:
  * **Then** the modal must show a loading spinner during submission.
  * **And** on success, the project must appear in the Projects selector sidebar on `/projects`.

### 5.3 User Story: Moving Task Cards
* **User Story:** As a project member, I want to change a task status using a dropdown selector on the card so that my team velocity is updated in real-time.
* **Acceptance Criteria:**
  * **Given** I am viewing the Projects Kanban board:
  * **When** I select "Move to Done" on a task:
  * **Then** the card must move immediately to the "Done" column.
  * **And** the Workspace Analytics Completion bar must recalculate.

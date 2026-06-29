# TaskForge — Production-Grade MERN Project Management System

TaskForge is a complete, feature-rich project management application built using the MERN stack (MongoDB, Express, React, Node.js) with TypeScript. It supports workspaces, real-time collaboration with Socket.IO, drag-and-drop workflows, secure cookie-based JWT authentication, and file attachments.

---

## 📂 Project Structure

This repository is structured as a monorepo-style layout containing two independent sub-projects:

*   **[`client`](file:///c:/Users/hp/OneDrive/Desktop/codealpha/TASK_3/client)**: Frontend application built with React 19, TypeScript, Vite, and Zustand for state management.
*   **[`server`](file:///c:/Users/hp/OneDrive/Desktop/codealpha/TASK_3/server)**: Backend API built with Express, TypeScript, Mongoose (MongoDB), Socket.IO, and Swagger for documentation.
*   **[`workspaces`](file:///c:/Users/hp/OneDrive/Desktop/codealpha/TASK_3/workspaces)**: Storage or fixtures for team workspace configurations.

---

## ⚠️ Troubleshooting: Root Directory "ENOENT" Error

If you attempt to run `npm install` or `npm run dev` in the root workspace directory, you will encounter the following error:
```
npm error enoent Could not read package.json: Error: ENOENT: no such file or directory, open '...\package.json'
```
**Why this happens:** The root directory does not contain a single `package.json` file. The frontend and backend run in separate environments inside the `client/` and `server/` folders, respectively. You need to install dependencies and run commands inside those individual folders.

---

## ⚙️ Setup & Installation

To run the project, you must set up and run both the **Backend Server** and the **Frontend Client**.

### 1. Prerequisites
Make sure you have the following installed on your system:
*   [Node.js](https://nodejs.org/) (v18.0.0 or higher recommended)
*   [MongoDB](https://www.mongodb.com/try/download/community) (either a running local instance or a MongoDB Atlas connection string)

---

### 2. Backend Server Setup (`server/`)

1.  **Navigate to the server directory:**
    ```bash
    cd server
    ```
2.  **Install the dependencies:**
    ```bash
    npm install
    ```
3.  **Configure environment variables:**
    *   Duplicate the `.env.example` file and rename it to `.env`:
        ```bash
        copy .env.example .env
        ```
    *   Open `.env` and fill in the required values:
        *   `MONGODB_URI`: Set to your local database (e.g., `mongodb://localhost:27017/taskforge`) or MongoDB Atlas string.
        *   `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET`: Secure, random strings for signing authentication tokens.
        *   `COOKIE_SECRET`: Key used for signing cookies.
        *   `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: (Optional) Credentials for image/file uploads.
        *   `EMAIL_HOST`, `EMAIL_USER`, `EMAIL_PASS`: (Optional) SMTP settings for sending system emails.
4.  **Start the development server:**
    ```bash
    npm run dev
    ```
    The server will startup and outputs details in the console:
    *   **API Root:** `http://localhost:5000/api`
    *   **Interactive Swagger Documentation:** `http://localhost:5000/api-docs`
    *   **Health Check:** `http://localhost:5000/health`

---

### 3. Frontend Client Setup (`client/`)

1.  **Open a new terminal window** (do not stop the backend server).
2.  **Navigate to the client directory:**
    ```bash
    cd client
    ```
3.  **Install the dependencies:**
    ```bash
    npm install
    ```
4.  **Start the development server:**
    ```bash
    npm run dev
    ```
    The app will start on the Vite development port (typically `http://localhost:5173/`).

---

## ⚡ Running Both (Root Shortcuts)

A root-level `package.json` has been configured to simplify dependency management and running the applications.

*   **Install all dependencies (frontend & backend)**:
    ```bash
    npm run install:all
    ```
*   **Run backend server**:
    ```bash
    npm run dev:server
    ```
*   **Run frontend client**:
    ```bash
    npm run dev:client
    ```

Alternatively, you can run them manually in separate terminals:
*   **Terminal 1 (Backend):** `cd server && npm run dev`
*   **Terminal 2 (Frontend):** `cd client && npm run dev`

---

## 🛡️ Features Included

*   **Real-time Collaboration**: Built-in support for Socket.IO that broadcasts workspace and project changes immediately to teammates.
*   **Drag-and-Drop Kanban Board**: Intuitive task management workspace utilizing `@hello-pangea/dnd`.
*   **Secure Authentication**: Dual-token strategy with short-lived JWT Access Tokens passed via headers, and Refresh Tokens stored securely in HttpOnly, SameSite cookies.
*   **Developer API Documentation**: Interactive, live testbed of endpoints using Swagger UI (available at `/api-docs`).
*   **Security hardening**: Equipped with rate-limiters, HTTP security headers (Helmet), parameter pollution prevention (HPP), cross-site scripting filter (XSS), and mongo query sanitization.

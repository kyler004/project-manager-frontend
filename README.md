# Project Manager Frontend

A modern React application for managing projects and tasks, built with Vite and Tailwind CSS.

## Features

### Authentication

- **Secure Login**: JWT-based authentication with token management.
- **Session Persistency**: Automatic token storage and retrieval from localStorage.
- **Protected Routes**: Pages that require authentication are protected and redirect to login if session expires.

### Dashboard

- **Overview**: View all tasks assigned to the current user.
- **Quick Actions**: Update task status and view details directly from the dashboard.

### Project Management

- **Project List**: View all projects you are a member of.
- **Create Project**: Create new projects with name and description.
- **Edit Project**: Update project details.
- **Project Details**: Deep dive into a project to see its tasks, members, and status.

### Task Management

- **Create Tasks**: Add new tasks to projects.
- **Edit Tasks**: Update task titles, descriptions, status, and assignees.
- **Task Drawer**: A detailed slide-over view for each task.
- **Comments**: proper threaded conversation on each task.

## Tech Stack

- **React 18**
- **Vite**
- **Tailwind CSS**
- **React Router DOM**
- **Axios**
- **Lucide React** (Icons)

## Setup & Run

1.  **Install Dependencies**

    ```bash
    npm install
    ```

2.  **Start Development Server**

    ```bash
    npm run dev
    ```

3.  **Build for Production**
    ```bash
    npm run build
    ```

## Project Structure

- `src/components`: Reusable UI components (modals, drawers, layout).
- `src/context`: React Context for global state (AuthContext).
- `src/pages`: Main application pages (Dashboard, ProjectList, ProjectDetail).
- `src/services`: API service configuration and helper functions.

# EventHub – Online Event Registration System

A full-stack Online Event Registration System developed as part of the **Arnita Infotech Web Development Internship**.

EventHub allows users to explore upcoming events, view event details, and register online. It also provides an admin dashboard to manage events and participant registrations.

---

## Project Overview

The project is divided into three major tasks:

- **Task 1 – Frontend Development:** Responsive website and event registration interface.
- **Task 2 – Backend Development:** REST APIs and MySQL database integration.
- **Task 3 – Admin Dashboard:** Admin authentication, event management, and registration management.

## Technologies Used

### Frontend
- HTML5
- CSS3
- JavaScript

### Backend
- Node.js
- Express.js

### Database
- MySQL
- MySQL Workbench

### Development Tools
- Visual Studio Code
- Git and GitHub
- Postman / Browser Developer Tools

---

## Features

### Task 1 – Frontend Development

- Responsive homepage.
- Event listing with event information.
- Event details page.
- Online event registration form.
- Form validation.
- Email and mobile number validation.
- Registration success and error messages.
- Duplicate registration prevention.

### Task 2 – Backend Development

- Node.js and Express.js backend.
- MySQL database connectivity.
- REST API development.
- Retrieve all events.
- Retrieve individual event details.
- Add new events.
- Update existing events.
- Delete events.
- Register participants.
- View participant registrations.
- Update and cancel registrations.
- Duplicate registration prevention.
- Available seat management.
- Server-side validation and error handling.

### Task 3 – Admin Dashboard

- Secure admin login.
- JWT-based authentication.
- Protected admin routes.
- Dashboard statistics.
- Total events and registrations.
- Available seats.
- Event management (Add, Edit, Delete).
- View participant registrations.
- Search and filter registrations.
- Cancel registrations.
- Authentication and access-control checks.

---

## Project Structure

```text
Online-Event-Registration/
│
├── frontend/
│   ├── admin/
│   │   ├── login.html
│   │   ├── dashboard.html
│   │   ├── events.html
│   │   └── registrations.html
│   │
│   ├── css/
│   ├── js/
│   ├── index.html
│   ├── events.html
│   ├── event-details.html
│   └── register.html
│
├── backend/
│   ├── middleware/
│   ├── server.js
│   ├── db.js
│   ├── createAdmin.js
│   └── package.json
│
├── database/
│   └── event_registration_db.sql
│
├── screenshots/
│
└── README.md
```

---

## Database Setup

The project uses MySQL.

Database name:

`event_registration_db`

The database contains three tables:

1. **events** – Stores event information and seat availability.
2. **registrations** – Stores participant registration details.
3. **admins** – Stores admin login information.

### Steps to Set Up the Database

1. Open MySQL Workbench.
2. Connect to your local MySQL server.
3. Open the file `database/event_registration_db.sql`.
4. Execute the SQL script.
5. The database and its tables will be created with 32 sample events.

**Note:** The SQL file does not contain participant records or admin credentials for privacy and security. Create an admin account separately using the backend's `createAdmin.js` script.

---

## How to Run the Project Locally

### Prerequisites

Install the following:

- Node.js
- MySQL Server
- MySQL Workbench
- Visual Studio Code

### Step 1 – Clone the Repository

```bash
git clone https://github.com/harshithGudur/ArnitaInfotech_Web_Dev_Task.git
```

Open the downloaded project folder in Visual Studio Code.

### Step 2 – Configure Backend

Open the terminal and navigate to the backend folder:

```bash
cd backend
```

Install the required dependencies:

```bash
npm install
```

Create a `.env` file inside the backend folder and configure the database connection and JWT secret.

Use your own local MySQL credentials. Never upload your `.env` file to GitHub.

### Step 3 – Start the Backend

Run:

```bash
node server.js
```

The backend server runs on:

`http://localhost:5000`

### Step 4 – Start the Frontend

Open the `frontend/index.html` file using the VS Code Live Server extension.

The website will open in your browser.

---

## Admin Dashboard

The admin dashboard provides access to event and participant management.

Admin account creation is handled separately using the backend's `createAdmin.js` script.

Admin credentials are not included in the public repository.

---

## GitHub Repository

**Project Repository:**

https://github.com/harshithGudur/ArnitaInfotech_Web_Dev_Task

---

## Project Objective

The objective of this project is to develop a complete online event registration platform by integrating frontend technologies, backend development, database management, and admin authentication.

This project demonstrates practical knowledge of full-stack web development, CRUD operations, REST APIs, MySQL database connectivity, and user authentication.

---

## Internship

**Organization:** Arnita Infotech  
**Project:** Online Event Registration System  
**Domain:** Full Stack Web Development
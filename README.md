# Hostel Management System

## Project Overview

The Hostel Management System is a web-based application developed to simplify hostel administration. It helps administrators manage student information, room details, admission dates and fee records.

The application uses Java Spring Boot for the backend, PostgreSQL for database management and HTML, CSS and JavaScript for the frontend.

## Features

- Add new student records.
- View all registered students.
- Edit student information.
- Delete student records.
- Manage room numbers.
- Store student admission dates.
- Track fees paid by students.
- Track pending fees.
- View total student count.
- View total pending fees.

## Technologies Used

| Technology | Purpose |
|---|---|
| Java | Backend programming |
| Spring Boot | Backend framework |
| Spring Data JPA | Database operations |
| PostgreSQL | Database |
| HTML | Frontend structure |
| CSS | Frontend styling |
| JavaScript | Frontend functionality |
| Gradle | Build management |
| GitHub | Source code management |
| Render | Application deployment |

## Project Structure

```text
Hostel-Management-System/
│
├── samm/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/example/demo/
│   │   │   │       ├── Student.java
│   │   │   │       ├── StudentRepository.java
│   │   │   │       ├── StudentController.java
│   │   │   │       └── SammApplication.java
│   │   │   │
│   │   │   └── resources/
│   │   │       └── static/
│   │   │           ├── index.html
│   │   │           ├── style.css
│   │   │           └── script.js
│   │
│   ├── build.gradle
│   └── Dockerfile
│
├── README.md
└── .gitignore
```

## Student Details

The system stores the following information:

| Field | Description |
|---|---|
| Student ID | Unique student identification number |
| Student Name | Name of the student |
| Room Number | Assigned hostel room |
| Admission Date | Date of admission |
| Fees Paid | Amount paid |
| Pending Fees | Remaining fee amount |

## Database Setup

The project uses PostgreSQL.

1. Install PostgreSQL.
2. Create a database named `hostel_management_db`.
3. Configure the database connection.
4. Set the following environment variables:

| Variable | Description |
|---|---|
| SPRING_DATASOURCE_URL | PostgreSQL JDBC connection URL |
| SPRING_DATASOURCE_USERNAME | Database username |
| SPRING_DATASOURCE_PASSWORD | Database password |
| SPRING_JPA_HIBERNATE_DDL_AUTO | Set to update |

**Note:** Never upload database passwords or other secret credentials to GitHub.

## How to Run the Project

1. Install Java 21 or a compatible version.
2. Install Eclipse IDE or another Java IDE.
3. Install PostgreSQL.
4. Clone this repository:

```bash
git clone https://github.com/samarthvabale-prog/Hostel-Management-System.git
```

5. Open the `samm` folder as a Gradle project.
6. Configure the PostgreSQL environment variables.
7. Run the Spring Boot application.
8. Open your browser and visit:

```text
http://localhost:8080
```

## API Endpoints

Base URL: `/api/students`

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/students | Get all students |
| POST | /api/students | Add a student |
| GET | /api/students/{id} | Get student by ID |
| PUT | /api/students/{id} | Update student |
| DELETE | /api/students/{id} | Delete student |

## Live Demo

**Hosted Application:**

hostel-management-system-production-ad71378d.up.railway.app


## Screenshots

### 1. Dashboard
<img src="https://raw.githubusercontent.com/samarthvabale-prog/Hostel-Management-System/main/samm/images/image%201.png" width="800" alt="Hostel Dashboard">

### 2. Add Student
<img src="https://raw.githubusercontent.com/samarthvabale-prog/Hostel-Management-System/main/samm/images/images%202.png" width="800" alt="Add Student">

### 3. Students
<img src="https://raw.githubusercontent.com/samarthvabale-prog/Hostel-Management-System/main/samm/images/image%203.png" width="800" alt="Student Records">

### 4. Fee Defaulters
<img src="https://raw.githubusercontent.com/samarthvabale-prog/Hostel-Management-System/main/samm/images/image%204.png" width="800" alt="Fee Defaulters">

### 5. Room Occupants
<img src="https://raw.githubusercontent.com/samarthvabale-prog/Hostel-Management-System/main/samm/images/image%205.png" width="800" alt="Room Occupants">

### 6. Admissions
<img src="https://raw.githubusercontent.com/samarthvabale-prog/Hostel-Management-System/main/samm/images/image%206.png" width="800" alt="Admissions">

## Author

**Name:** Samarth Sainath Vabale

**USN:** 4AL25CS403

**Project:** Hostel Management System

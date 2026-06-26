# Task Management Application

A production-ready task management system built with **Java 17 / Spring Boot 3.3** and **Angular 18** with Angular Material.

![Angular](https://img.shields.io/badge/Angular-18-red) ![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3-green) ![Java](https://img.shields.io/badge/Java-17-blue)

## Features

### Core
- ✅ Create, View, Edit, Delete tasks
- ✅ Mark task as Completed
- ✅ Dashboard with statistics (Total, Pending, In Progress, Completed)
- ✅ Task listing with Name, Description, Status, Created Date

### Bonus
- ✅ Search tasks (real-time)
- ✅ Filter by status (All / Pending / In Progress / Completed)
- ✅ Responsive UI (Desktop, Tablet, Mobile)
- ✅ PWA — installable, offline viewing of previously loaded tasks
- ✅ Dark Mode toggle with persistence
- ✅ CSV Export
- ✅ Undo Delete (5-second snackbar with undo action)
- ✅ Keyboard Shortcuts (`/` = focus search, `N` = new task)
- ✅ Unit Tests (JUnit + Mockito, Jasmine)

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     Angular 18 Frontend                          │
│  ┌───────────┐  ┌──────────┐  ┌─────────┐  ┌───────────────┐  │
│  │ Dashboard │  │Task List │  │Task Form│  │ Shared/Core   │  │
│  └───────────┘  └──────────┘  └─────────┘  └───────────────┘  │
│                          │ HTTP/REST                             │
└──────────────────────────┼──────────────────────────────────────┘
                           │
┌──────────────────────────┼──────────────────────────────────────┐
│               Spring Boot 3.3 Backend                           │
│  ┌────────────┐  ┌──────────────┐  ┌────────────────────────┐  │
│  │ Controller │→ │   Service    │→ │  Repository (List)     │  │
│  └────────────┘  └──────────────┘  └────────────────────────┘  │
│  ┌────────────┐  ┌──────────────┐  ┌────────────────────────┐  │
│  │  DTO/Map   │  │  Validation  │  │  Global Error Handler  │  │
│  └────────────┘  └──────────────┘  └────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

## Tech Stack

| Layer    | Technology                              |
|----------|-----------------------------------------|
| Backend  | Java 17, Spring Boot 3.3, Maven         |
| Frontend | Angular 18, TypeScript, Angular Material |
| State    | RxJS BehaviorSubject (NgRx-ready)       |
| Storage  | In-memory CopyOnWriteArrayList          |
| Testing  | JUnit 5, Mockito, Jasmine, Karma        |
| PWA      | @angular/service-worker, ngsw-config    |
| Deploy   | Docker, Docker Compose                  |

## Quick Start

### Prerequisites
- Java 17+
- Node.js 20+
- Maven 3.9+
- Angular CLI 18+

### Backend
```bash
cd backend
mvn spring-boot:run
```
Server starts at `http://localhost:8080`

### Frontend
```bash
cd frontend
npm install
ng serve
```
App available at `http://localhost:4200`

### Docker (both together)
```bash
docker-compose up --build
```

## API Endpoints

| Method | Endpoint                   | Description       |
|--------|----------------------------|-------------------|
| GET    | /api/v1/tasks              | Get all tasks     |
| GET    | /api/v1/tasks/{id}         | Get task by ID    |
| POST   | /api/v1/tasks              | Create task       |
| PUT    | /api/v1/tasks/{id}         | Update task       |
| PATCH  | /api/v1/tasks/{id}/status  | Update status     |
| DELETE | /api/v1/tasks/{id}         | Delete task       |
| GET    | /api/v1/tasks/stats        | Get statistics    |

### Response Format
```json
{
  "success": true,
  "message": "Task created successfully",
  "timestamp": "2026-06-26T06:47:03Z",
  "data": { ... },
  "errors": null,
  "status": 201
}
```

## Project Structure

```
task-manager/
├── backend/
│   └── src/main/java/com/taskmanager/
│       ├── config/          # CORS, Web config, Data seeder
│       ├── constant/        # Application constants
│       ├── controller/      # REST controllers
│       ├── dto/             # Request/Response DTOs
│       ├── exception/       # Global exception handler
│       ├── mapper/          # Entity ↔ DTO mappers
│       ├── model/           # Task entity, TaskStatus enum
│       ├── repository/      # Interface + in-memory implementation
│       ├── service/         # Business logic layer
│       └── validation/      # Custom validators
├── frontend/
│   └── src/app/
│       ├── core/            # Services, interceptors, models, constants
│       ├── shared/          # Confirm dialog, spinner, pipes, theme
│       └── features/        # Dashboard, Task List, Task Form
├── docker-compose.yml
├── APPROACH.md
└── README.md
```

## Validation

| Field       | Rules                                                |
|-------------|------------------------------------------------------|
| Task Name   | Required, 3–100 chars, no whitespace-only            |
| Description | Optional, max 500 chars                              |
| Status      | Must be TODO, IN_PROGRESS, or DONE                   |

## Edge Cases Handled

- Empty/whitespace-only task name → rejected with error message
- Network failure → error toast notification
- Delete failed → optimistic UI rollback
- Oversized payload → 1MB server limit
- Malformed JSON → 400 with clear message
- Duplicate submission → button disabled during API call
- Empty filter results → contextual empty state with "Clear Filters"

## Keyboard Shortcuts

| Key | Action              |
|-----|---------------------|
| `/` | Focus search input  |
| `N` | Create new task     |

## Screenshots

> Light mode dashboard with gradient stat cards, animated progress ring, and responsive layout.

## Design Decisions

1. **Repository Interface** — In-memory List behind an interface; swap to JPA with zero service changes
2. **DTO Pattern** — API never exposes internal model; prevents mass assignment
3. **Global Exception Handler** — Consistent error format across all endpoints
4. **BehaviorSubject State** — Lightweight, NgRx-migration-ready
5. **OnPush + Async Pipe** — Zero memory leaks, optimal change detection
6. **Standalone Components** — Tree-shakable, modern Angular pattern
7. **PWA Service Worker** — Freshness strategy with 5s timeout fallback to cache

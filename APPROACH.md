# Approach & Architecture

## State Management
- **Frontend**: Lightweight reactive state using RxJS `BehaviorSubject` in a centralized `TaskStateService`. Components subscribe via `async` pipe ensuring automatic cleanup. Optimistic UI updates for deletes with rollback on failure.
- **Backend**: In-memory `CopyOnWriteArrayList` behind a `TaskRepository` interface — swappable to JPA/PostgreSQL with zero service layer changes.

## Project Structure

### Backend (Spring Boot 3.3 / Java 17)
```
controller/   → Thin REST orchestration (no business logic)
service/      → Business logic, validation, statistics
repository/   → Data access interface + in-memory implementation
dto/          → Request/Response contracts (prevents mass assignment)
mapper/       → Entity ↔ DTO transformation
model/        → Domain entities + enums
validation/   → Custom annotations (@NotBlankTrimmed, @ValidTaskStatus)
exception/    → Global exception handler (consistent error responses)
config/       → CORS, request logging, data seeder
```

### Frontend (Angular 18 / Standalone Components)
```
core/         → Services, interceptors, models, constants (singleton)
features/     → Dashboard, Task List, Task Form (lazy-loaded)
shared/       → Reusable components (confirm dialog, spinner, pipes)
```

## Key Design Decisions
1. **Layered Architecture** — Controller → Service → Repository with interface-based DI
2. **OnPush Change Detection** — Performance by default, async pipe everywhere
3. **DTO Pattern** — Never expose internal models to API consumers
4. **Global Error Handling** — Backend: `@RestControllerAdvice`, Frontend: HTTP interceptor
5. **PWA + Service Worker** — Offline viewing of previously loaded tasks via cache-first strategy

## Features Implemented
- Full CRUD with real-time validation (both client & server)
- Dashboard with animated stats cards and progress visualization
- Search + status filter with clear filters UX
- CSV export, undo delete, keyboard shortcuts (/ = search, N = new task)
- Dark mode with CSS variables, responsive design (mobile/tablet/desktop)
- Unit tests (JUnit + Mockito backend, Jasmine frontend)

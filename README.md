# VehiServe Backend (Spring Boot)

Independent Spring Boot 3 backend for the VehiServe project. Open this
`backend/` folder as its own project in **IntelliJ IDEA** — it has nothing to
do with the React/Vite frontend beyond the REST API contract.

## Requirements
- Java 17+
- Maven 3.9+ (or use IntelliJ's bundled Maven)
- PostgreSQL 14+

## 1. Create the database

```sql
CREATE DATABASE vehiserve;
CREATE USER vehiserve WITH PASSWORD 'vehiserve';
GRANT ALL PRIVILEGES ON DATABASE vehiserve TO vehiserve;
```

## 2. Configure environment

Copy the values below into IntelliJ's *Run Configuration → Environment
variables*, or export them in your shell:

```
DB_URL=jdbc:postgresql://localhost:5432/vehiserve
DB_USER=vehiserve
DB_PASS=vehiserve
JWT_SECRET=replace-with-a-64-char-random-string
```

## 3. Run

```bash
cd backend
mvn spring-boot:run
```

The API starts on **http://localhost:8081** and CORS is open to
`http://localhost:8080` (Vite) and `http://localhost:5173`.

## 4. Bootstrap an admin

There is no signup path for `ADMIN`. Insert one manually after the tables are
created on first boot (JPA `ddl-auto=update`):

```sql
INSERT INTO users (name, email, password, role, created_at)
VALUES (
  'Super Admin',
  'admin@vehiserve.com',
  -- bcrypt for "admin123"
  '$2a$10$7EqJtq98hPqEX7fNZaFWoOaR3aFj1Y4YkFqQiK5xZ8kL9uH5xM3dW',
  'ADMIN',
  now()
);
```

Change the password immediately after login.

## Layered architecture

```
com.vehiserve
├── VehiServeApplication.java
├── config/       CORS + ModelMapper
├── security/     JWT + Spring Security
├── entity/       User, ServiceCenter, Booking, Employee, Role
├── repository/   Spring Data JPA repos
├── dto/          Request / response payloads
├── service/      Business logic
├── controller/   REST endpoints
└── exception/    ApiException + GlobalExceptionHandler
```

## Endpoints (summary)

Auth (public):
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/service-center/register`  (goes to admin-approval queue)

USER (Bearer token):
- `GET /api/users/me`, `PUT /api/users/me`
- `POST /api/bookings`, `GET /api/bookings/me`
- `PUT /api/bookings/{id}/cancel` (5-min window)
- `PUT /api/bookings/{id}/rating`, `PUT /api/bookings/{id}/payment`

SERVICE_CENTER:
- `GET /api/service-center/bookings` (only bookings for the caller's `centreId`)
- `PUT /api/service-center/bookings/{id}/status`

ADMIN:
- `GET /api/admin/users`, `DELETE /api/admin/users/{id}`
- `GET /api/admin/bookings`, `GET /api/admin/stats`
- `GET /api/admin/service-center-registrations?status=pending`
- `PUT /api/admin/service-center-registrations/{id}/approve|reject`
- `POST/PUT/DELETE /api/service-centers[/{id}]`

Public:
- `GET /api/service-centers` (approved only)

## Booking status flow

```
Pending → Accepted → Employee On The Way → Vehicle Picked Up
       → Service In Progress → Completed
                          (or) → Cancelled
```

## Frontend wiring

The React app reads `VITE_API_BASE_URL` (defaults to
`http://localhost:8081/api`). All calls flow through `src/services/api.js`
which attaches the JWT and falls back to localStorage mocks when the
backend is unreachable, so the UI keeps working during development.

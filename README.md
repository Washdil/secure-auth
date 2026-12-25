# Secure Auth Api

A production-style authentication API built with Node.js, Express, and MongoDB.
Implements registration, login, short-lived access tokens, long-lived rotating
refresh tokens, httpOnly cookie-based sessions, rate limiting, and protected routes.

## Features

- User registration with bcrypt password hashing
- Login issuing a short-lived access token (15 min) and a long-lived refresh token (7 days)
- Refresh tokens stored as SHA-256 hashes in the DB (never stored in plaintext)
- Refresh token rotation with reuse detection (stolen/replayed tokens auto-revoke the session)
- httpOnly, sameSite cookies — tokens are never exposed to client-side JS
- Rate limiting on `/register`, `/login`, and `/refresh` (10 requests / 15 min per IP)
- Centralized error handling middleware
- Protected route example (`GET /api/auth/me`)

## Tech Stack

- Node.js / Express
- MongoDB / Mongoose
- bcryptjs
- jsonwebtoken
- express-rate-limit
- cookie-parser

## Setup

```bash
git clone <repo-url>
cd secure-auth
npm install
cp .env.example .env   # then fill in your own secrets
npm run dev
```

## Environment Variables

| Variable                 | Description                                                       |
| ------------------------ | ----------------------------------------------------------------- |
| `PORT`                   | Port the server runs on                                           |
| `MONGO_URI`              | MongoDB connection string                                         |
| `JWT_SECRET`             | Secret for signing access tokens                                  |
| `JWT_ACCESS_EXPIRES_IN`  | Access token lifetime (e.g. `15m`)                                |
| `JWT_REFRESH_SECRET`     | Secret for signing refresh tokens (must differ from `JWT_SECRET`) |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token lifetime (e.g. `7d`)                                |

## API Endpoints

### `POST /api/auth/register`

Register a new user.

**Body:**

```json
{ "name": "Jane Doe", "email": "jane@example.com", "password": "secret123" }
```

**Response `201`:**

```json
{
  "message": "User registered successfully",
  "user": { "id": "...", "name": "...", "email": "..." }
}
```

### `POST /api/auth/login`

Authenticate and receive `accessToken` + `refreshToken` as httpOnly cookies.

**Body:**

```json
{ "email": "jane@example.com", "password": "secret123" }
```

**Response `200`:**

```json
{
  "message": "Login successful",
  "user": { "id": "...", "name": "...", "email": "..." }
}
```

### `POST /api/auth/refresh`

Rotates the refresh token and issues a new access token. Requires the `refreshToken`
cookie (sent automatically by the browser, scoped to this path).

**Response `200`:**

```json
{ "message": "Token refreshed" }
```

### `GET /api/auth/me`

Protected. Requires a valid `accessToken` cookie.

**Response `200`:**

```json
{ "user": { "id": "...", "name": "...", "email": "..." } }
```

### `POST /api/auth/logout`

Revokes the stored refresh token and clears both cookies.

## Architecture Notes

- Access and refresh tokens are signed with **separate secrets** so a leaked access
  token secret can't be used to forge refresh tokens.
- The refresh token's cookie is scoped with `path: /api/auth/refresh`, so it is
  never sent on other requests — reducing exposure.
- Only a **hash** of the refresh token is stored server-side (same principle as
  password hashing), so a database leak doesn't hand out usable tokens.
- Rate limiting is applied per-route rather than globally, so normal authenticated
  traffic (e.g. `/me`) isn't throttled by brute-force protection meant for
  `/login` and `/register`.

## Possible Next Steps

- Email verification on registration
- Account lockout after N failed login attempts
- Test suite with `mongodb-memory-server` for isolated CI runs
- Swagger/OpenAPI documentation

## 🚀 About Me

I'm a full stack developer...

## 🔗 Links

[![Github](https://img.shields.io/badge/my_portfolio-000?style=for-the-badge&logo=ko-fi&logoColor=white)](https://github.com/Washdil)
[![linkedin](https://img.shields.io/badge/linkedin-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/wash-dil-khan-ab20872a6/)

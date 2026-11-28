# SOA Project

This repository contains the `frontend` application and the `backend` microservices.

## Configuration

Set these environment variables before starting the backend services:

- `DB_USERNAME` and `DB_PASSWORD`: database credentials used by the services.
- `JWT_SECRET`: Base64-encoded key with at least 32 decoded bytes. Use the same key for the auth service and API gateway.
- `ADMIN_EMAIL` and `ADMIN_PASSWORD`: credentials for the initial administrator account.

The frontend reads `VITE_API_BASE_URL`; copy `frontend/.env.example` to `frontend/.env` and adjust it if the API gateway is not at `http://localhost:8080`.

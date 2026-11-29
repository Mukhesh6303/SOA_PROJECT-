# Precision Auto – Automobile Service Management System

Precision Auto is an enterprise-grade automobile service management platform built on a distributed microservices architecture using Spring Boot 4, Spring Cloud, Netflix Eureka, Spring Cloud Gateway, PostgreSQL 16, React 19, and Docker.

---

## Architecture Overview

```mermaid
flowchart TD
    Client["Client Browser"] -->|HTTP / HTTPS Port 80 / 443| Nginx["Nginx Reverse Proxy & React 19 Frontend"]
    
    subgraph Docker_Host ["Docker Network: precision-net"]
        Nginx -->|/api/* or /auth, /bookings, /records, /billing| Gateway["Spring Cloud API Gateway (Port 8080)"]
        
        Gateway -->|Route & JWT Validation| Eureka["Netflix Eureka Server (Port 8761)"]
        Gateway -->|lb://auth-service| AuthService["Auth Service (Port 2004)"]
        Gateway -->|lb://book-service| BookService["Booking Service (Port 2005)"]
        Gateway -->|lb://record-service| RecordService["Record Service (Port 2006)"]
        Gateway -->|lb://bill-service| BillService["Billing Service (Port 2007)"]
        
        BookService -->|POST /records| RecordService
        RecordService -->|PUT /bookings/{id}/status| BookService

        subgraph PostgreSQL_Databases ["PostgreSQL 16 Multi-DB Container"]
            AuthService -->|JDBC 5432| DB_Auth[("precisionauto_auth")]
            BookService -->|JDBC 5432| DB_Booking[("precisionauto_booking")]
            RecordService -->|JDBC 5432| DB_Records[("precisionauto_records")]
            BillService -->|JDBC 5432| DB_Billing[("precisionauto_billing")]
        end
    end
```

---

## Microservices Descriptions & Ports

| Service | Internal Port | External Port (Dev) | Description |
|---|---|---|---|
| **Eureka-Server** | `8761` | `8761` | Service discovery and registration registry for all microservices. |
| **API-GATEWAY** | `8080` | `8080` | Edge service router, JWT token validator, and request filter injecting `X-User-*` identity headers. |
| **auth-service** | `2004` | Internal | User registration, authentication, JWT issuing, technician approval workflow, and admin bootstrap. |
| **book-service** | `2005` | Internal | Customer vehicle management, service bay assignments, slot reservations, and booking lifecycle. |
| **record-service** | `2006` | Internal | Work orders, technician job tracking, service progress updates, and completion logging. |
| **bill-service** | `2007` | Internal | Invoice generation, billing records, payment tracking, and financial reconciliation. |
| **frontend** | `80` | `80` | Single-page application built with React 19, Vite, Tailwind CSS 4, and served via Nginx. |
| **postgres** | `5432` | Internal | PostgreSQL 16 database server hosting 4 isolated databases. |

---

## Database Architecture

Precision Auto adheres strictly to the **Database-per-Service** microservice design pattern. A single PostgreSQL 16 instance isolates each business domain into its own schema database:

1. `precisionauto_auth`: User accounts, passwords (BCrypt), roles (`CUSTOMER`, `TECHNICIAN`, `ADMIN`), and approval states.
2. `precisionauto_booking`: Vehicles, customers, service bays, slots, and bookings.
3. `precisionauto_records`: Service records, technician assignments, maintenance statuses, and technician notes.
4. `precisionauto_billing`: Invoices, line items, service charges, and payment statuses.

Initialization scripts located in `docker/postgres/01-init-databases.sql` automatically provision and grant permissions to all four databases upon container launch.

---

## Dockerfile Design

All backend microservices leverage multi-stage container builds:
1. **Build Stage (`maven:3.9.9-eclipse-temurin-21-alpine`)**:
   - Resolves Maven dependencies.
   - Compiles and packages executable fat JARs with unit tests skipped for determinism.
2. **Runtime Stage (`eclipse-temurin:21-jre-alpine`)**:
   - Runs a minimal, secure, non-root user (`precision:precision`).
   - Copies solely the packaged JAR.
   - Built-in container health check probes via `wget` / `nc`.

Frontend multi-stage build:
1. **Build Stage (`node:22-alpine`)**:
   - Compiles TypeScript/JSX with Vite and Tailwind CSS.
2. **Runtime Stage (`nginx:alpine`)**:
   - Serves optimized static assets with gzip compression and aggressive caching.
   - Reverse proxies `/api/` and microservice root paths (`/auth`, `/bookings`, `/records`, `/billing`, `/vehicles`) to API Gateway.
   - Fallback routing for React Router navigation (`try_files $uri $uri/ /index.html`).

---

## Environment Variable Configuration

Create a local `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

Key environment variables:

| Variable | Description | Default |
|---|---|---|
| `POSTGRES_USER` | PostgreSQL superuser username | `postgres` |
| `POSTGRES_PASSWORD` | PostgreSQL superuser password | `postgres_secure_pass` |
| `JWT_SECRET` | 256-bit Base64-encoded secret for HMAC-SHA256 signing | *(Preconfigured 64-char hex)* |
| `ADMIN_EMAIL` | Default administrator account email | `admin@precisionauto.com` |
| `ADMIN_PASSWORD` | Default administrator account password | `Admin@PrecisionAuto2026!` |
| `EUREKA_SERVER_URL` | Internal URL to Eureka registry | `http://eureka-server:8761/eureka/` |
| `RECORD_SERVICE_URL` | Booking to Record service URL | `http://record-service:2006/records` |
| `BOOK_SERVICE_URL` | Record to Booking status synchronization URL | `http://book-service:2005/bookings` |
| `FRONTEND_PORT` | Host exposed port for web client | `80` |

---

## Local Deployment Commands

### 1. Validate Compose Configuration
```powershell
docker compose config
```

### 2. Build All Images
```powershell
docker compose build
```

### 3. Start Application
```powershell
docker compose up -d
```

### 4. Verify Containers and Health
```powershell
docker compose ps
```

### 5. View Logs
```powershell
docker compose logs -f
```

### 6. Stop Application
```powershell
docker compose down
```

---

## Access URLs (Local Development)

- **Application Frontend**: [http://localhost](http://localhost)
- **API Gateway**: [http://localhost:8080](http://localhost:8080)
- **Eureka Dashboard**: [http://localhost:8761](http://localhost:8761)

### Default Administrator Account
- **Email**: `admin@precisionauto.com`
- **Password**: `Admin@PrecisionAuto2026!`

---

## AWS EC2 Deployment Guide

### Target Infrastructure
- AWS EC2 `t3.medium` or `t3.large`
- Ubuntu 24.04 LTS (Noble)
- Docker Engine & Docker Compose Plugin
- Port 80 (HTTP), Port 443 (HTTPS), Port 22 (SSH - Restricted IP)

### Step 1: Provision Infrastructure via Terraform (Optional)
```bash
cd terraform
terraform init
terraform plan -var="key_name=my-key-pair" -var="ssh_allowed_cidr=$(curl -s ifconfig.me)/32"
# Note: Execute apply only after explicit approval
terraform apply -var="key_name=my-key-pair" -var="ssh_allowed_cidr=$(curl -s ifconfig.me)/32"
```

### Step 2: Configure EC2 Instance
```bash
ssh -i /path/to/my-key-pair.pem ubuntu@<EC2_PUBLIC_IP>

# Clone repository
git clone <YOUR_GIT_REPO_URL> precision-auto
cd precision-auto

# Run automated Docker and firewall setup
chmod +x deploy/ec2-setup.sh deploy/deploy.sh deploy/verify-deployment.sh
./deploy/ec2-setup.sh
```

### Step 3: Configure Production Secrets and Launch
```bash
cp .env.example .env
# Edit .env with production passwords
nano .env

# Deploy production containers
./deploy/deploy.sh
```

---

## Troubleshooting

1. **Port conflicts on localhost**:
   Ensure ports 80, 8080, and 8761 are free before running `docker compose up`. If local PostgreSQL is running on port 5432 or 5433, note that the Docker PostgreSQL container runs on internal port 5432 inside `precision-net` and does not bind to host ports, preventing conflicts.

2. **Container startup timing**:
   Health checks and `depends_on: { condition: service_healthy }` ensure PostgreSQL and Eureka Server are fully ready before backend services start.

3. **Check individual container logs**:
   ```powershell
   docker compose logs -f auth-service
   docker compose logs -f api-gateway
   ```

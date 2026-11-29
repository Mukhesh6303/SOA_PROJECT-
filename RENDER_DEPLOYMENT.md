# Deploying Precision Auto to Render

This repository is configured with a native **Render Blueprint (`render.yaml`)** to deploy the complete microservices stack onto Render.

---

## 1. Prerequisites

1. A [GitHub](https://github.com) account.
2. A [Render](https://render.com) account.

---

## 2. Step 1: Push Code to Your GitHub Repository

Ensure all latest commits are pushed to your remote repository on GitHub:

```bash
git push -u origin main
```

*(If you ever need to set or change your GitHub repository URL, run:)*
```bash
git remote set-url origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO_NAME>.git
git push -u origin main
```

---

## 3. Step 2: Deploy on Render via Blueprint (1-Click Deploy)

1. Log in to the **[Render Dashboard](https://dashboard.render.com)**.
2. In the top-right corner, click **New +** and select **Blueprint**.
3. Connect your GitHub account (if not already connected) and select your **`SOA_PROJECT-`** repository.
4. Render will automatically detect the **`render.yaml`** file in the root directory.
5. Review the resources configured by the Blueprint:
   - **`precision-postgres`** (Private Service with 10 GB persistent disk for the 4 databases: `precisionauto_auth`, `precisionauto_booking`, `precisionauto_records`, `precisionauto_billing`)
   - **`precision-eureka-server`** (Private Service on port 8761)
   - **`precision-auth-service`** (Private Service on port 2004)
   - **`precision-book-service`** (Private Service on port 2005)
   - **`precision-record-service`** (Private Service on port 2006)
   - **`precision-bill-service`** (Private Service on port 2007)
   - **`precision-api-gateway`** (Private Service on port 8080)
   - **`precision-frontend`** (Web Service on port 80 with public `.onrender.com` URL)
6. Click **Apply**.
7. Render will build and deploy each container in sequence.

---

## 4. Render Architecture & Inter-Service Networking

In Render:
- Services communicate privately across the internal network using their service names:
  - Eureka: `http://precision-eureka-server:8761/eureka/`
  - Postgres: `precision-postgres:5432`
  - Auth Service: `http://precision-auth-service:2004`
  - Booking Service: `http://precision-book-service:2005`
  - Record Service: `http://precision-record-service:2006`
  - Bill Service: `http://precision-bill-service:2007`
  - API Gateway: `http://precision-api-gateway:8080`
- The **`precision-frontend`** service serves the React 19 UI through Nginx and reverse-proxies client API requests (`/api/*`, `/auth/*`, `/bookings/*`, `/records/*`, `/billing/*`, `/vehicles/*`) directly to `precision-api-gateway` over Render's private network.

---

## 5. Free Tier vs. Paid Starter Plans on Render

- **Web Services**: Available on Render's Free tier (spins down after 15 minutes of inactivity).
- **Private Services & Persistent Disks**: Require Render's **Starter** plan ($7/month per service).
- If you prefer a single low-cost virtual machine hosting the full Docker Compose stack under a single fixed price (~$5 - $10/month), you can also run `docker compose up -d` on any Linux VPS (e.g. Render Web Service with Docker, Hetzner, DigitalOcean Droplet, or AWS EC2) using the provided `docker-compose.yml`.

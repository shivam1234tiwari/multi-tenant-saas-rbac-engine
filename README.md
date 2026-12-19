# Multi-Tenant SaaS Backend – RBAC & Enterprise API

A secure and scalable multi-tenant SaaS backend built with **Node.js, Express.js, PostgreSQL, Redis, JWT Authentication, and Docker**.

The system allows multiple organizations to use a shared backend while maintaining strict tenant-level data isolation and role-based access control.

## 🚀 Features

- **Multi-Tenant Architecture** – Multiple organizations share one database with tenant-level data isolation.
- **JWT Authentication** – Secure user authentication and token verification.
- **Role-Based Access Control (RBAC)** – Supports ADMIN, MANAGER, and EMPLOYEE roles.
- **Tenant Isolation** – Prevents users from accessing another organization's data.
- **Organization Management** – Manage organization users and their roles.
- **Redis Caching** – Cache organization data and invalidate cache after updates.
- **Idempotency** – Prevent duplicate order creation using idempotency keys.
- **Payment Integration** – Razorpay test-mode order creation, payment verification, and webhook handling.
- **API Rate Limiting** – Protect APIs from excessive requests.
- **Security Headers** – Helmet integration.
- **Environment Validation** – Validate required environment variables during startup.
- **Dockerization** – Containerized backend with PostgreSQL and Redis connectivity.
- **CI/CD Pipeline** – GitLab CI/CD automatically builds and pushes Docker images to Docker Hub.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Caching | Redis |
| Authentication | JWT, bcrypt |
| Authorization | Role-Based Access Control |
| Payments | Razorpay |
| Security | Helmet, express-rate-limit |
| Containerization | Docker |
| CI/CD | GitLab CI/CD |
| Image Registry | Docker Hub |
| API Testing | Thunder Client |
| Version Control | Git, GitHub, GitLab |

## 🏗️ Architecture

```text
                 Client
                   |
                   v
             Express.js API
                   |
          JWT Authentication
                   |
          Tenant Isolation
                   |
             RBAC Middleware
                   |
          +--------+--------+
          |                 |
          v                 v
      PostgreSQL          Redis
      Database            Cache
          |
          v
    Tenant-Scoped Data


       CI/CD Workflow

       GitLab Repository
               |
               v
        GitLab CI/CD
               |
               v
        Docker Build
               |
               v
          Docker Hub
```

## 🔐 Role-Based Access Control

| Role | Access |
|---|---|
| ADMIN | Organization user management and role updates |
| MANAGER | Manager-level access |
| EMPLOYEE | Employee-level access |

### Security Implementation

- JWT verification before authorization.
- Tenant ID derived from authenticated user context.
- Tenant-scoped database queries.
- Unauthorized access returns appropriate HTTP status codes.
- Password hashing before database storage.
- Idempotency keys scoped to individual tenants.

## 🗄️ Database Design

Main database tables:

- `tenants`
- `users`
- `idempotency_keys`
- `payments`
- `webhook_events`

PostgreSQL is used for persistent storage, while Redis handles caching.

## ⚙️ Installation & Setup

### 1. Clone Repository

```bash
git clone https://github.com/shivam1234tiwari/multi-tenant-saas-rbac-engine.git
```

### 2. Navigate to Project

```bash
cd multi-tenant-saas-rbac-engine
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root.

Use your own local database credentials and Razorpay test credentials.

### 5. Start the Backend

```bash
node src/server.js
```

Backend runs on:

```text
http://localhost:5001
```

## 🐳 Docker Setup

Build the Docker image:

```bash
docker build -t multi-tenant-saas-backend:day14 .
```

Run the container with your environment variables:

```bash
docker run -d \
  --name multi-tenant-saas-api \
  -p 5002:5001 \
  --env-file .env \
  multi-tenant-saas-backend:day14
```

Check running containers:

```bash
docker ps
```

Check application logs:

```bash
docker logs multi-tenant-saas-api
```

## 📦 Docker Hub

Docker image:

```text
rahul313/multi-tenant-saas-backend:latest
```

Pull image:

```bash
docker pull rahul313/multi-tenant-saas-backend:latest
```

## 🔄 CI/CD Pipeline

GitLab CI/CD automates Docker image delivery.

Pipeline stages:

1. Build Docker image.
2. Authenticate with Docker Hub.
3. Push the `latest` image.
4. Push a commit-specific image tag.

Docker Hub credentials are stored securely as GitLab CI/CD variables.

## 🧪 API Testing

APIs are tested using Thunder Client.

Test scenarios include:

- User registration and login.
- JWT authentication.
- Role-based authorization.
- Tenant data isolation.
- Organization user management.
- Redis caching and invalidation.
- Idempotency key validation.
- Payment order creation.
- API rate limiting.

## 🎯 Learning Outcomes

- Designing multi-tenant backend architecture.
- Implementing secure authentication and authorization.
- Building tenant-isolated REST APIs.
- Integrating PostgreSQL and Redis.
- Handling duplicate requests through idempotency.
- Integrating payment workflows and webhooks.
- Containerizing Node.js applications.
- Automating Docker image delivery using GitLab CI/CD.

## 👨‍💻 Author

**Rahul Tiwari**

Backend Developer | Full Stack Developer | DevOps Enthusiast

- GitHub: [shivam1234tiwari](https://github.com/shivam1234tiwari)
- Portfolio: [My Portfolio](https://rahul-portfolio-five-gilt.vercel.app)
- LinkedIn: [Rahul Tiwari](https://linkedin.com/in/rahul-tiwari-421254255)

---

⭐ If you find this project interesting, consider giving it a star!


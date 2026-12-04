# VYBE — Event Discovery & Management Platform

**Virtualization & Cloud Computing Project**

A containerized event discovery and management platform deployed locally using Docker Compose and Kubernetes (Minikube), with a documented roadmap for cloud migration.

![Project Status](https://img.shields.io/badge/Project-In%20Progress-blue)
![Docker](https://img.shields.io/badge/Docker-Containerized-2496ED?logo=docker&logoColor=white)
![Docker Compose](https://img.shields.io/badge/Docker%20Compose-Configured-2496ED?logo=docker&logoColor=white)
![Kubernetes](https://img.shields.io/badge/Kubernetes-Deployed-326CE5?logo=kubernetes&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql&logoColor=white)

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Project Objectives](#2-project-objectives)
3. [Application Features](#3-application-features)
4. [Technology Stack](#4-technology-stack)
5. [System Architecture](#5-system-architecture)
6. [Application Components](#6-application-components)
7. [Project Structure](#7-project-structure)
8. [Prerequisites](#8-prerequisites)
9. [Running the Application Locally](#9-running-the-application-locally)
10. [Docker Containerization](#10-docker-containerization)
11. [Docker Compose Deployment](#11-docker-compose-deployment)
12. [Networking and Persistent Storage](#12-networking-and-persistent-storage)
13. [Kubernetes Deployment with Minikube](#13-kubernetes-deployment-with-minikube)
14. [Database Migration and Persistence](#14-database-migration-and-persistence)
15. [Scaling and Resilience](#15-scaling-and-resilience)
16. [Testing and Verification](#16-testing-and-verification)
17. [Environment Variables and Security](#17-environment-variables-and-security)
18. [Cloud Migration Roadmap](#18-cloud-migration-roadmap)
19. [Current Project Status](#19-current-project-status)
20. [Future Improvements](#20-future-improvements)

---

# 1. Project Overview

VYBE is a web-based event discovery and management platform developed as part of a Virtualization and Cloud Computing academic project.

The platform allows users to discover events, explore event details, authenticate, manage their accounts, and register for events.

The main technical objective is to demonstrate how an existing multi-component web application can be transformed into a containerized and orchestrated system.

The project follows a progressive infrastructure approach:

- Application development and local execution.
- Containerization using Docker.
- Multi-container management using Docker Compose.
- Local orchestration using Kubernetes and Minikube.
- Persistent database storage and recovery.
- Horizontal scaling experiments.
- Cloud migration architecture planning.

**Selected academic assignment:**

Proposition 2 — Conteneurisation et Orchestration locale vs Cloud (Docker & Kubernetes / ECS).

Additional work related to cloud migration and high availability is also included in the project roadmap.

# 2. Project Objectives

The project aims to demonstrate the practical benefits of containerization and orchestration.

The main objectives are:

- Package the frontend and backend into independent Docker images.
- Use lightweight and optimized container images.
- Manage multiple application services using Docker Compose.
- Configure communication between containers through internal networking.
- Separate application execution from database persistence.
- Deploy the application on a local Kubernetes cluster.
- Use Kubernetes Deployments, Pods and Services.
- Preserve PostgreSQL data using persistent storage.
- Demonstrate manual horizontal scaling.
- Prepare the architecture for a future cloud deployment.

# 3. Application Features

VYBE is designed around three main user-facing areas:

| Feature | Description |
|---|---|
| Event Discovery | Browse and explore available events. |
| User Authentication | Authenticate users and provide role-based access. |
| Event Management | Manage events and handle event registrations. |

The platform supports different user roles:

- Regular users / attendees.
- Organizers.
- Administrators.

The database stores information related to users, events and registrations.

# 4. Technology Stack

## Frontend

| Technology | Purpose |
|---|---|
| Next.js 16 | React application framework |
| React 19 | User interface |
| Node.js 22 Alpine | Container runtime |
| Port 3000 | Frontend HTTP port |

## Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express | Backend API framework |
| TypeScript | Backend development |
| Prisma ORM | Database access and migrations |
| OpenSSL | Runtime dependency required by Prisma in the Alpine container |
| Port 5000 | Backend API port |

## Database

| Technology | Purpose |
|---|---|
| PostgreSQL 17 | Relational database |
| Port 5432 | PostgreSQL connection port |
| Persistent Volumes | Persistent database storage |

## Infrastructure and DevOps

| Technology | Purpose |
|---|---|
| Docker | Application containerization |
| Docker Compose | Local multi-container orchestration |
| Docker Desktop | Local Docker environment |
| Kubernetes | Container orchestration |
| Minikube | Local Kubernetes cluster |
| kubectl | Kubernetes command-line management |
| Amazon Web Services | Planned cloud migration environment |

# 5. System Architecture

VYBE follows a three-tier architecture.

```mermaid
flowchart TD
    U[User / Browser]

    subgraph APP["VYBE Application"]
        F[Frontend - Next.js / React]
        B[Backend - Node.js / Express]
        P[(PostgreSQL Database)]
    end

    U --> F
    F --> B
    B --> P

    style F fill:#dbeafe,stroke:#2563eb,color:#111827
    style B fill:#dcfce7,stroke:#16a34a,color:#111827
    style P fill:#fef3c7,stroke:#d97706,color:#111827
```

### Request flow

1. A user accesses VYBE through a web browser.
2. The frontend renders the application interface.
3. The frontend communicates with the backend API.
4. The backend processes requests and business logic.
5. Prisma ORM handles database operations.
6. PostgreSQL stores and retrieves application data.
7. The backend returns the results to the frontend.

Each component runs independently and can be managed separately.

# 6. Application Components

## 6.1 Frontend

The frontend is built using Next.js 16 and React 19.

Responsibilities:

- Render the user interface.
- Display available events.
- Provide event details.
- Handle user interactions.
- Communicate with the backend API.

The frontend is exposed on port `3000`.

## 6.2 Backend

The backend uses Node.js, Express and TypeScript.

Responsibilities:

- Handle HTTP API requests.
- Manage application logic.
- Process authentication requests.
- Handle event-related operations.
- Manage user registrations.
- Communicate with PostgreSQL through Prisma.

The backend is exposed on port `5000`.

Health endpoint:

```text
/api/health
```

## 6.3 Database

The application uses PostgreSQL 17.

Main database entities:

- `users`
- `events`
- `registrations`

Prisma is used to manage the database schema and migrations.

The PostgreSQL service listens on port `5432`.

# 7. Project Structure

The main infrastructure-related files are organized as follows:

```text
VYBE/
│
├── app/                         # Next.js application routes
├── components/                  # Frontend components
├── lib/                         # Frontend utilities
├── public/                      # Static assets
│
├── backend/
│   ├── Dockerfile               # Backend Docker image definition
│   ├── .dockerignore            # Backend build exclusions
│   ├── package.json
│   ├── prisma/
│   │   ├── schema.prisma        # Database schema
│   │   ├── migrations/          # Prisma migrations
│   │   └── seed.ts              # Development demo data
│   └── src/
│       ├── app.ts
│       └── server.ts
│
├── k8s/
│   ├── postgres.yaml             # PostgreSQL resources
│   ├── backend.yaml              # Backend Deployment and Service
│   └── frontend.yaml             # Frontend Deployment and Service
│
├── docs/
│   └── AWS-MIGRATION.md          # Proposed AWS architecture
│
├── scripts/
│   └── backup.ps1                # Backup script under development
│
├── backups/
│   └── vybe_backup.dump          # Original PostgreSQL backup
│
├── Dockerfile                    # Frontend multi-stage Dockerfile
├── .dockerignore
├── docker-compose.yml             # Local orchestration
├── .env                           # Local environment configuration
├── package.json
└── README.md
```

The structure above describes the principal project files. Some optional scripts and configuration files may evolve as development continues.

# 8. Prerequisites

To run the project locally, install:

- Windows, Linux or macOS.
- Node.js and npm.
- Docker Desktop.
- Docker Engine.
- Docker Compose.
- Git.

For Kubernetes deployment, additionally install:

- Minikube.
- kubectl.
- A supported container runtime.

The documented development environment used Windows 10 IoT Enterprise LTSC 2021 and Docker Desktop.

# 9. Running the Application Locally

Before containerization, the application consists of three independently running components.

The frontend, backend and PostgreSQL database must be configured to communicate with one another.

Typical application ports:

| Component | Port |
|---|---:|
| Frontend | 3000 |
| Backend | 5000 |
| PostgreSQL | 5432 |

The backend requires a valid PostgreSQL connection string through `DATABASE_URL`.

The exact installation commands and npm scripts should follow the corresponding `package.json` files.

# 10. Docker Containerization

Docker was used to package the application components into reproducible images.

Two custom Dockerfiles were created:

```text
Dockerfile
backend/Dockerfile
```

PostgreSQL uses the official Docker image:

```text
postgres:17-alpine
```

## 10.1 Frontend Dockerfile

The frontend Dockerfile uses a multi-stage build based on Node.js 22 Alpine.

It contains three stages:

| Stage | Responsibility |
|---|---|
| deps | Install frontend dependencies |
| builder | Build the Next.js application |
| runner | Run the production application |

The multi-stage approach separates build-time dependencies from the final runtime image.

Benefits:

- Smaller production image.
- Cleaner runtime environment.
- Reduced unnecessary dependencies.
- Better separation between building and execution.

The frontend is configured to use Next.js standalone output.

## 10.2 Backend Dockerfile

The backend Dockerfile also uses Node.js 22 Alpine.

Its main operations include:

1. Install the required system dependencies.
2. Install OpenSSL.
3. Configure the working directory.
4. Install dependencies using `npm ci`.
5. Copy the Prisma schema.
6. Generate the Prisma Client.
7. Copy backend source code.
8. Compile TypeScript.
9. Expose port `5000`.
10. Apply database migrations and start the application.

The backend startup command is:

```dockerfile
CMD ["sh", "-c", "npx prisma migrate deploy && npm start"]
```

### Why was OpenSSL installed?

During the first backend container build, Prisma could not correctly detect the OpenSSL version inside the Alpine environment.

The following instruction was added:

```dockerfile
RUN apk add --no-cache openssl
```

After rebuilding the image, Prisma successfully connected to PostgreSQL and applied the database migration.

## 10.3 Building the Docker images

Build the backend image:

```bash
docker build -t vybe-backend:latest -f backend/Dockerfile backend
```

Build the frontend image:

```bash
docker build -t vybe-frontend:latest .
```

List the generated images:

```bash
docker images
```

The resulting application images are:

```text
vybe-backend:latest
vybe-frontend:latest
```

**Important:** Building an image does not automatically start a container. Containers are created and started when Docker Compose or another container execution command is used.

# 11. Docker Compose Deployment

Docker Compose was configured to manage the three VYBE services together.

Configuration file:

```text
docker-compose.yml
```

The Compose configuration defines:

| Service | Image / Build | Port |
|---|---|---:|
| frontend | Custom Next.js Dockerfile | 3000 |
| backend | Custom Express Dockerfile | 5000 |
| db | `postgres:17-alpine` | 5432 |

Additional configuration includes:

- Environment variables.
- Database connection settings.
- Internal service networking.
- Service dependencies.
- PostgreSQL health check.
- Persistent database volume.

## 11.1 Validate the Compose configuration

```bash
docker compose config
```

This checks whether the Compose configuration can be parsed and resolved.

## 11.2 Build and start the services

```bash
docker compose up --build
```

This command:

1. Builds or rebuilds images for services configured with `build`.
2. Pulls required images when necessary.
3. Creates the Compose network.
4. Creates configured volumes.
5. Creates the service containers.
6. Starts the containers.

The three main services are:

```text
frontend
backend
db
```

To run the application in the background:

```bash
docker compose up --build -d
```

## 11.3 Check running containers

```bash
docker compose ps
```

## 11.4 View logs

```bash
docker compose logs
```

For a specific service:

```bash
docker compose logs backend
docker compose logs frontend
docker compose logs db
```

## 11.5 Stop the application

```bash
docker compose down
```

This stops and removes the Compose containers and network.

Named volumes are normally retained.

**Data protection:** Do not use `docker compose down -v` when you need to preserve the PostgreSQL volume.

# 12. Networking and Persistent Storage

## 12.1 Docker networking

Docker Compose created an internal network:

```text
vybe_default
```

The three services communicate through this network.

The backend uses the PostgreSQL service name:

```text
db:5432
```

The frontend uses the backend service for internal server-side API requests:

```text
http://backend:5000/api
```

Using service names is important because `localhost` inside a container refers to that same container, not another service.

Docker Compose provides internal DNS resolution for service names.

## 12.2 PostgreSQL persistent volume

The Compose configuration uses a named PostgreSQL volume:

```yaml
volumes:
  postgres_data:
```

The database data directory is mounted inside PostgreSQL:

```yaml
volumes:
  - postgres_data:/var/lib/postgresql/data
```

This separates database persistence from the lifecycle of the PostgreSQL container.

If the container is removed and recreated, the database files can remain in the named volume.

# 13. Kubernetes Deployment with Minikube

After successfully containerizing VYBE, the next step was to deploy the application using Kubernetes.

Minikube was used to create a local Kubernetes cluster.

## 13.1 Environment

| Component | Version / Configuration |
|---|---|
| Operating System | Windows 10 IoT Enterprise LTSC 2021 |
| Docker Desktop | 4.34.3 |
| Docker Engine | 27.2.0 |
| Minikube | 1.39.0 |
| Kubernetes | 1.37.0 |
| kubectl | 1.30.2 |
| Driver | Docker |

## 13.2 Create the Kubernetes namespace

A dedicated namespace was created for VYBE:

```bash
minikube kubectl -- create namespace vybe
```

The namespace isolates the resources associated with the application.

## 13.3 Load the Docker images into Minikube

Minikube has its own container runtime environment. Local Docker images therefore need to be made available to it.

Load the backend image:

```bash
minikube image load vybe-backend:latest
```

Load the frontend image:

```bash
minikube image load vybe-frontend:latest
```

Verify the images:

```bash
minikube image ls
```

Expected application images:

```text
docker.io/library/vybe-backend:latest
docker.io/library/vybe-frontend:latest
```

## 13.4 Kubernetes manifests

Three main manifest files were created:

```text
k8s/
├── postgres.yaml
├── backend.yaml
└── frontend.yaml
```

Each file describes the Kubernetes resources required by its component.

### PostgreSQL

The PostgreSQL manifest contains:

- Kubernetes Secret: `vybe-db-secret`.
- PersistentVolumeClaim: `vybe-postgres-pvc`.
- Deployment: `postgres`.
- Service: `postgres`.

Database configuration:

| Parameter | Value |
|---|---|
| Image | `postgres:17-alpine` |
| Database | `vybe_db` |
| User | `vybe` |
| Port | 5432 |
| Persistent storage | 2 GiB |
| Storage class | `standard` |

Deploy PostgreSQL:

```bash
minikube kubectl -- apply -f k8s/postgres.yaml
```

### Backend

The backend manifest contains:

- Deployment: `backend`.
- Service: `backend`.
- Image: `vybe-backend:latest`.
- Container port: `5000`.
- PostgreSQL connection through the Kubernetes Service named `postgres`.
- `DATABASE_URL` configuration.
- HTTP readiness and liveness checks using `/api/health`.

Deploy the backend:

```bash
minikube kubectl -- apply -f k8s/backend.yaml
```

### Frontend

The frontend manifest contains:

- Deployment: `frontend`.
- Service: `frontend`.
- Image: `vybe-frontend:latest`.
- Container port: `3000`.
- Internal API URL:

```text
http://backend:5000/api
```

- NodePort access configuration.

Deploy the frontend:

```bash
minikube kubectl -- apply -f k8s/frontend.yaml
```

## 13.5 Verify the Kubernetes resources

Check the Pods:

```bash
minikube kubectl -- get pods -n vybe
```

Check the Deployments:

```bash
minikube kubectl -- get deployments -n vybe
```

Check the Services:

```bash
minikube kubectl -- get services -n vybe
```

Check persistent volume claims:

```bash
minikube kubectl -- get pvc -n vybe
```

## 13.6 Access the application

Open the frontend service:

```bash
minikube service frontend -n vybe
```

Minikube provides access to the frontend through the local environment.

This is a local Kubernetes deployment, not a public production deployment.

# 14. Database Migration and Persistence

Database persistence was an important part of the Kubernetes deployment.

The original PostgreSQL database was backed up and restored into the PostgreSQL instance running inside Kubernetes.

## 14.1 Original database backup

The original backup file was:

```text
backups/vybe_backup.dump
```

The original backup was preserved.

The original Docker volume was also retained.

## 14.2 PersistentVolumeClaim

The PostgreSQL deployment uses:

```text
vybe-postgres-pvc
```

The claim requests 2 GiB of persistent storage.

The PVC reached the following status:

```text
Bound
```

This indicates that Kubernetes successfully associated the claim with persistent storage.

## 14.3 Restore the database

The backup was copied into the PostgreSQL Pod:

```bash
minikube kubectl -- cp backups/vybe_backup.dump vybe/<postgres-pod-name>:/tmp/vybe_backup.dump
```

The database was restored using:

```bash
minikube kubectl -- exec -n vybe <postgres-pod-name> -- pg_restore --clean --if-exists --no-owner --no-privileges --exit-on-error -U vybe -d vybe_db /tmp/vybe_backup.dump
```

Replace `<postgres-pod-name>` with the actual PostgreSQL Pod name.

**Warning:** The restore command uses `--clean`, which removes existing database objects before restoring them. Use it only when intentionally restoring into the intended target database and after verifying that a backup is available.

## 14.4 Verify restored data

The database was queried directly to verify the restored records.

```sql
SELECT 'users' AS table_name, COUNT(*) FROM users
UNION ALL
SELECT 'events', COUNT(*) FROM events
UNION ALL
SELECT 'registrations', COUNT(*) FROM registrations;
```

Verified result:

| Table | Records |
|---|---:|
| Users | 42 |
| Events | 20 |
| Registrations | 338 |
| **Total** | **400** |

## 14.5 Persistence test

The PostgreSQL Pod was intentionally deleted.

Kubernetes recreated the Pod because it was managed by a Deployment.

The database records remained available because the database files were stored using persistent storage rather than only inside the Pod's writable container layer.

**Result: Persistent data survived PostgreSQL Pod recreation.**

This confirms the importance of separating database storage from container lifecycle.

# 15. Scaling and Resilience

Kubernetes provides mechanisms for managing replicas and recovering application workloads.

## 15.1 Manual horizontal scaling

A manual scaling test was performed on the backend Deployment.

Scale the backend to two replicas:

```bash
minikube kubectl -- scale deployment/backend --replicas=2 -n vybe
```

Check the result:

```bash
minikube kubectl -- get pods -n vybe
```

Return to one replica:

```bash
minikube kubectl -- scale deployment/backend --replicas=1 -n vybe
```

This demonstrated Kubernetes horizontal scaling by manually changing the desired replica count.

## 15.2 Automatic scaling

Horizontal Pod Autoscaling (HPA) is planned but has not yet been validated.

The planned implementation includes:

- Enabling Metrics Server.
- Defining CPU requests and limits.
- Creating an HPA resource.
- Configuring minimum and maximum replicas.
- Generating load.
- Observing automatic replica changes.

## 15.3 Recovery

The PostgreSQL Pod recreation test demonstrated that Kubernetes can replace a failed or deleted Pod managed by a Deployment.

Further recovery tests, including full Minikube restart validation, remain part of the testing roadmap.

# 16. Testing and Verification

The project has been tested at different infrastructure levels.

## 16.1 Docker verification

The Docker Compose deployment was verified through:

- Compose configuration validation.
- Successful image builds.
- Container startup.
- Service logs.
- PostgreSQL connectivity.
- Prisma migration execution.
- Database access.

The backend logs confirmed:

```text
All migrations have been successfully applied.
PostgreSQL database connected successfully via Prisma
VYBE Backend API is running
```

## 16.2 Docker application data

The development seed dataset was verified against the Docker database.

| Entity | Count |
|---|---:|
| Users | 42 |
| Events | 20 |
| Registrations | 338 |

The seed script uses idempotent operations and avoids deleting existing records during its normal execution.

The dataset contains:

- 30 regular users.
- 10 organizers.
- 2 administrators.
- 20 events.
- 338 registrations.

These are development/demo records, not production data.

## 16.3 Application tests in Docker

The Docker testing work included:

- API access through the backend.
- Event retrieval through the frontend API proxy.
- Event category filters.
- Event search.
- Event images.
- Authentication API tests.
- Organizer roster and attendee dashboard checks.

The verified event API returned 16 published events with valid event image URLs.

## 16.4 Kubernetes infrastructure verification

The Kubernetes deployment reached the following verified state:

| Resource | Result |
|---|---|
| Frontend Pod | Running |
| Backend Pod | Running |
| PostgreSQL Pod | Running |
| PostgreSQL PVC | Bound |
| PostgreSQL restore | Successful |
| Backend Prisma migration | Successful |
| Manual backend scaling | Tested |

The database counts after restoration were:

```text
Users:         42
Events:        20
Registrations: 338
```

## 16.5 Remaining functional tests

The following tests should be completed and recorded separately for the Kubernetes deployment:

- Verify `/api/health`.
- Confirm frontend-to-backend API requests.
- Test user login through the deployed application.
- Test event registration.
- Verify database writes after user actions.
- Verify behavior after a full Minikube restart.

A running Pod confirms infrastructure readiness; it does not automatically prove that every application feature works end to end.

# 17. Environment Variables and Security

The application uses environment variables for configuration.

The backend requires a PostgreSQL connection string:

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE
```

Example service endpoints differ depending on the execution environment.

Docker Compose:

```text
db:5432
```

Kubernetes:

```text
postgres:5432
```

The application should use environment-specific configuration rather than hardcoded host addresses.

### Security recommendations

- Never commit `.env` files containing real credentials.
- Never publish database passwords or private keys.
- Use strong database passwords.
- Use Kubernetes Secrets for sensitive Kubernetes configuration.
- Restrict database network access.
- Review CORS configuration.
- Review authentication and cookie settings.
- Use HTTPS for public deployments.
- Rotate credentials if they have been exposed.

Before public deployment, replace any example credentials used during development.

# 18. Cloud Migration Roadmap

A cloud migration architecture has been documented in:

```text
docs/AWS-MIGRATION.md
```

The purpose is to prepare VYBE for deployment on Amazon Web Services.

The documented architecture considers:

| AWS Service | Purpose |
|---|---|
| Amazon VPC | Isolated cloud network |
| Amazon EC2 | Application compute environment |
| Amazon RDS | Managed PostgreSQL database |
| Application Load Balancer | HTTP traffic distribution |
| Security Groups | Network access control |

The migration plan includes:

1. Prepare the AWS account and permissions.
2. Configure the cloud network.
3. Prepare application images for cloud deployment.
4. Provision the PostgreSQL database.
5. Configure application connectivity.
6. Deploy the application.
7. Configure public access.
8. Test the deployed application.

**Current limitation:** The AWS architecture is documented, but VYBE has not yet been deployed to AWS. No AWS resources should be considered active or production-ready based solely on this documentation.

# 19. Current Project Status

The following table distinguishes completed work from tasks still planned.

| Area | Status |
|---|---|
| Existing VYBE application | Available |
| Frontend Dockerfile | Completed |
| Backend Dockerfile | Completed |
| Multi-stage frontend build | Implemented |
| Docker images | Built |
| Docker Compose | Configured and tested |
| Docker networking | Configured |
| PostgreSQL Docker volume | Configured |
| Prisma/OpenSSL issue | Resolved |
| Minikube installation | Completed |
| Kubernetes namespace | Created |
| PostgreSQL Kubernetes deployment | Completed |
| Backend Kubernetes deployment | Completed |
| Frontend Kubernetes deployment | Completed |
| Kubernetes Services | Created |
| PersistentVolumeClaim | Bound |
| Database restoration | Completed |
| PostgreSQL Pod recreation | Persistence verified |
| Manual backend scaling | Tested |
| AWS architecture documentation | Completed |
| AWS deployment | Not yet completed |
| Automated backup and recovery | Not yet validated |
| Kubernetes HPA | Planned |
| Performance testing | Planned |
| Full Kubernetes end-to-end tests | Remaining |

# 20. Future Improvements

The next development steps are:

### 1. Complete functional Kubernetes testing

Validate the complete frontend → backend → PostgreSQL request flow, including authentication and event registration.

### 2. Automate database backup and recovery

Complete and validate the PowerShell backup script.

Test restoration using a separate test database and preserve the original backup.

### 3. Implement Kubernetes HPA

Configure Metrics Server and a HorizontalPodAutoscaler for the backend.

### 4. Perform performance testing

Use Apache Bench or another suitable load-testing tool to compare backend behavior with different replica counts.

Record:

- Number of requests.
- Requests per second.
- Response times.
- Failed requests.
- Replica counts.

### 5. Complete cloud migration

Deploy VYBE to AWS, configure the database and networking, and verify public application access.

### 6. Improve production security

Review credentials, environment variables, HTTPS, network access and database permissions.

---

## Conclusion

VYBE demonstrates the transition from a traditional multi-component web application to a containerized and orchestrated architecture.

Docker provides reproducible application images, while Docker Compose simplifies local multi-container management.

Kubernetes introduces orchestration through Deployments, Pods, Services and persistent storage.

The successful local deployment, PostgreSQL restoration, persistence verification and manual scaling test demonstrate the practical application of containerization and orchestration concepts.

The next stage is to complete the remaining functional and performance tests and carry out the planned AWS migration.

---

**Project:** VYBE  
**Domain:** Virtualization & Cloud Computing  
**Selected Assignment:** Proposition 2 — Docker and Kubernetes / ECS  
**Current Deployment:** Docker Compose and Kubernetes (Minikube)  
**Cloud Deployment:** Planned  

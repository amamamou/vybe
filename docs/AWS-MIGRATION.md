# VYBE — AWS Cloud Migration Architecture

## 1. Objective

The objective is to propose a migration of the VYBE web application from its local containerized infrastructure to an AWS Cloud environment.

## 2. Existing Architecture

The current application is composed of three main components:

- Frontend: Next.js, port 3000.
- Backend: Node.js / Express, port 5000.
- Database: PostgreSQL, port 5432.

The application is currently containerized with Docker and orchestrated locally using Kubernetes (Minikube).

## 3. Proposed AWS Architecture

The target architecture uses the following AWS services:

- Amazon VPC: isolated network environment.
- Internet Gateway: Internet connectivity.
- Application Load Balancer: incoming traffic distribution.
- Amazon EC2: application hosting.
- Amazon RDS for PostgreSQL: managed database service.
- Security Groups: network access control.

## 4. Security Strategy

The proposed architecture separates public and private resources.

- Public access is handled by the Application Load Balancer.
- Application components are placed in private subnets where appropriate.
- PostgreSQL is not exposed directly to the Internet.
- Security Groups restrict communication between components.

## 5. Migration Strategy

1. Prepare the AWS network (VPC and subnets).
2. Configure the required Security Groups.
3. Prepare the EC2 application environment.
4. Deploy the VYBE frontend and backend.
5. Create the PostgreSQL RDS instance.
6. Migrate the database using a PostgreSQL backup and restore procedure.
7. Configure the Application Load Balancer.
8. Test connectivity and application availability.

## 6. Scope and Limitations

This work presents a proposed AWS migration architecture. The AWS infrastructure has not been deployed as part of this task. The existing VYBE implementation remains hosted locally using Docker and Kubernetes.
## 7. Infrastructure Mapping

| Current Component | Current Technology | Proposed AWS Service |
|---|---|---|
| Frontend | Next.js | Amazon EC2 |
| Backend | Node.js / Express | Amazon EC2 |
| Database | PostgreSQL | Amazon RDS |
| Application Entry | Kubernetes Service | Application Load Balancer |
| Network | Kubernetes Networking | Amazon VPC |
| Configuration | Kubernetes Secrets | AWS Secrets Manager |

## 8. Expected Benefits

- Improved infrastructure scalability.
- Managed database services.
- Centralized network security.
- Better separation between application and database layers.
- Easier infrastructure evolution.
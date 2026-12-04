# AgriConnect - Service-Oriented Computing (SOC) Platform

**Module:** CSE5203 - Service Oriented Computing (ICBT Campus / Cardiff Metropolitan University)

AgriConnect is a .NET microservices web application built for small-scale farmers, agricultural suppliers, government agriculture officers, and system administrators. Each stakeholder role runs as its own independent ASP.NET Core service with its own database, accessed through a single API Gateway and web portal (`ClientApp`).

## How This Project Applies CSE5203 Concepts

1. **Microservices Architecture (Evolution from Monolith & Traditional SOA):**
   Instead of one tightly coupled monolith or a heavy Enterprise Service Bus (ESB), AgriConnect splits the platform into four small, independently deployable REST services behind an API Gateway (`ClientApp` on port 5000).
2. **Six Core SOC Principles:**
   - **Reusability:** Shared DTO models, HMAC session authentication (`TokenHelper`), HTTP client helper (`ServiceClientHelper`), and JSON storage (`JsonFileStore`) live in a reusable class library (`AgriConnect.Shared.dll`), and `AdminService` acts as a shared authentication service for all portals.
   - **Interoperability:** All services communicate over standard HTTP REST (`GET`, `POST`, `PUT`, `DELETE`) using lightweight JSON payloads.
   - **Autonomy:** Each service controls its own business logic and owns its own isolated database (Database-per-Service pattern).
   - **Loose Coupling:** Services never access another service's database directly; they interact strictly through REST contracts.
   - **Discoverability:** `ClientApp` exposes `/api/registry` (Service Registry of all 4 providers) and `/api/endpoints` (full API contract list), also visible inside the Admin Dashboard.
   - **Composability:** End-to-end workflows (Farmer request -> Supplier quotation -> Officer verification -> Farmer order confirmation -> Supplier delivery) compose multiple independent services seamlessly.
3. **Three-Layer Architecture (Tier vs. Layer):**
   - **Presentation Layer:** Static HTML, CSS, and JavaScript portals in `ClientApp/wwwroot/`
   - **Business Logic Layer (BLL):** `Services/*Service/Services/*BusinessService.cs`
   - **Data Access Layer (DAL):** `Services/*Service/Data/*Repository.cs` + SQL Server scripts in `Database/01_FarmerDB.sql` to `04_AdminDB.sql`

## Folder Structure

```text
AgriConnect/
├── AgriConnect.sln
├── Directory.Build.props
├── start-all.bat
├── start-all.sh
├── Shared/
│   └── AgriConnect.Shared/      # Reusable class library (.dll): Models, Security, Clients, Storage
├── Services/
│   ├── FarmerService/           # Port 5001 - Farmer profiles, supply requests, crop listings
│   ├── SupplierService/         # Port 5002 - Inventory, quotations, delivery tracking
│   ├── OfficerService/          # Port 5003 - Request verification, compliance, advisories
│   └── AdminService/            # Port 5004 - Auth, user accounts, role analytics, audit logs
├── ClientApp/                   # Port 5000 - API Gateway, Service Registry & Web UI
├── Database/                    # SQL Server database-per-service schemas (01 to 04)
└── Docs/                        # Assignment report & viva preparation notes
```

## Prerequisites

- .NET 10 SDK (if your machine has .NET 8 or .NET 9 installed, update `<TargetFramework>` in `Directory.Build.props` to `net8.0` or `net9.0`).
- No external NuGet packages or SQL Server setup required to run the working prototype.

## How to Run

### Windows
Double-click `start-all.bat` or run it from Command Prompt:
```bat
start-all.bat
```

### macOS / Linux / Git Bash
```bash
chmod +x start-all.sh
./start-all.sh
```

Open `http://localhost:5000` in your browser once all services start.

## Demo Login Accounts

| Role | Username | Password |
|---|---|---|
| Admin | `admin` | `admin123` |
| Farmer | `farmer1` | `farmer123` |
| Supplier | `supplier1` | `supplier123` |
| Officer | `officer1` | `officer123` |

## End-to-End Demo Walkthrough

1. Sign in as `farmer1` to browse supplier stock, submit a supply request, or publish a harvested crop.
2. Sign in as `supplier1` to view open requests fetched from `FarmerService` and submit a quotation.
3. Sign in as `officer1` to inspect quotations, approve or reject the request, and post a crop advisory.
4. Return to `farmer1` to compare quotations on the approved request and confirm an order (automatically creates a delivery in `SupplierService`).
5. Return to `supplier1` to advance delivery status (`Preparing` -> `Dispatched` -> `InTransit` -> `Delivered`).
6. Sign in as `admin` to view live service health, the Service Registry, role analytics, user accounts, and audit logs.

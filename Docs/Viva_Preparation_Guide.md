# AgriConnect - CSE5203 Viva Preparation Guide

## 1. Why Microservices Instead of Monolith, Traditional SOA, or Serverless?

- **vs. Monolithic Architecture:** In a monolith, all 4 roles share one codebase and one database. A bug in one module can crash the whole app, and scaling one busy feature forces scaling everything. Splitting AgriConnect into 4 services allows independent development by each team member and fault isolation.
- **vs. Traditional SOA (ESB + SOAP/WSDL):** Traditional SOA relies on a heavy Enterprise Service Bus (ESB) and XML/SOAP, which can become a single point of failure and add infrastructure cost. Microservices with REST/JSON and a lightweight API Gateway (`ClientApp`) are simpler, faster, and better suited for web portals.
- **vs. Serverless (FaaS):** Serverless (like AWS Lambda / Azure Functions) is great for short event-driven tasks, but suffers from cold starts and vendor lock-in. Always-on ASP.NET Core microservices give predictable response times and full local control for this platform.

## 2. Mapping AgriConnect to the 6 Core SOC Principles

1. **Reusability:** `AgriConnect.Shared` is compiled as a reusable class library (`.dll`) shared by all 5 projects (DTOs, HMAC token helper, HTTP client helper, JSON store). `AdminService` also provides a single reusable Authentication service for all roles.
2. **Interoperability:** Every service exposes standard HTTP REST endpoints (`GET`, `POST`, `PUT`, `DELETE`) returning JSON, so any client (web, mobile, or another language) can consume them.
3. **Autonomy:** Each service owns its own logic and data (`farmer_db.json`, `supplier_db.json`, `officer_db.json`, `admin_db.json` + matching SQL scripts `01_FarmerDB.sql` to `04_AdminDB.sql`).
4. **Loose Coupling:** Services communicate only via REST endpoints through `ServiceClientHelper`. Internal repository or UI changes in one service do not break the others.
5. **Discoverability:** `ClientApp` provides `/api/registry` (Service Registry showing all 4 Service Providers, URLs, protocols, and databases) and `/api/endpoints` (Service Contract list).
6. **Composability:** The order workflow composes `FarmerService`, `SupplierService`, and `OfficerService` together without merging their databases.

## 3. Three-Layer Architecture (Tier vs. Layer)

- **Physical Tiers:** Client browser -> `ClientApp` Gateway (:5000) -> 4 Backend Microservice Processes (:5001 to :5004) -> Isolated Data Stores.
- **Logical Layers inside each service:**
  - **Presentation / Interface Layer:** `ClientApp/wwwroot/` HTML/CSS/JS + `Controllers/*.cs`
  - **Business Logic Layer (BLL):** `Services/*BusinessService.cs`
  - **Data Access Layer (DAL):** `Data/*Repository.cs` (and `Database/01-04*.sql` for SQL Server)

## 4. Security, Validation & Fault Isolation

- **Stateless Auth:** `AdminService` issues an `HttpOnly` cookie signed with HMAC-SHA256 (`TokenHelper`). Every microservice validates the signature and checks the user role independently.
- **Input Validation:** Forms enforce required fields, positive numeric quantities/prices, and valid email formats on the client, and controllers validate required parameters on the server before saving.
- **Fault Isolation:** If `OfficerService` is stopped during the demo, `FarmerService` and `SupplierService` continue working normally because `ServiceClientHelper` handles failed HTTP calls safely.

## 5. Role Ownership Summary (for Group Presentation)

- **Farmer (`FarmerService` :5001):** Farmer profiles, supply requests, comparing quotations, order confirmation, crop marketplace listings.
- **Supplier (`SupplierService` :5002):** Warehouse inventory CRUD, viewing open farmer requests, submitting quotations, delivery status updates.
- **Agriculture Officer (`OfficerService` :5003):** Reviewing supply requests and quotations, compliance approve/reject decisions, publishing crop advisories.
- **Administrator (`AdminService` :5004):** Live service health monitoring, Service Registry view, role analytics, user account management, system audit logs.

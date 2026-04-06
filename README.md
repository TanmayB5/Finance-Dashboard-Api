# Finance Dashboard API

A RESTful backend API for a Finance Dashboard system that supports financial record management, user roles, access control, and summary analytics. Built as part of a backend engineering assessment.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MySQL
- **ORM:** Prisma
- **Authentication:** JWT (jsonwebtoken)
- **Password Hashing:** bcryptjs
- **Validation:** Zod
- **Testing:** Jest + Supertest
- **API Docs:** Swagger UI

## Project Structure
```
src/
├── controllers/      # Handle request and response only
├── services/         # All business logic lives here
├── routes/           # API route definitions
├── middlewares/      # Auth guard and role guard
├── validations/      # Zod validation schemas
└── utils/            # Prisma client singleton
prisma/
└── schema.prisma     # Database models and enums
seed.js               # Script to populate sample data
.env.example          # Environment variable template
```

## Setup Instructions

### Prerequisites
- Node.js v20+
- MySQL installed and running

### Steps

**1. Clone the repository**
```bash
git clone <your-repo-url>
cd finance-dashboard-api
```

**2. Install dependencies**
```bash
npm install
```

**3. Create .env file**
```bash
cp .env.example .env
```

Update .env with your values:
```bash
PORT=3000
DATABASE_URL="mysql://root:yourpassword@localhost:3306/finance_dashboard"
JWT_SECRET="your_secure_secret_key"
JWT_EXPIRES_IN="7d"
```

**4. Create the database**

Open MySQL and run:
```sql
CREATE DATABASE finance_dashboard;
```

**5. Run database migrations**
```bash
npx prisma migrate dev --name init
```

**6. Generate Prisma client**
```bash
npx prisma generate
```

**7. Seed sample data**
```bash
node seed.js
```

**8. Start the server**
```bash
npm run dev
```

**9. Open API docs**
```
http://localhost:3000/api-docs
```

---

## Sample Login Credentials

After running the seed script use these to test:

| Role | Email | Password |
|---|---|---|
| Admin | admin@test.com | password123 |
| Analyst | analyst@test.com | password123 |
| Viewer | viewer@test.com | password123 |

---

## API Endpoints

### Auth

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| POST | /api/auth/register | No | Register a new user |
| POST | /api/auth/login | No | Login and receive JWT token |

### Users

| Method | Endpoint | Auth Required | Role Required | Description |
|---|---|---|---|---|
| GET | /api/users | Yes | ADMIN | Get all users |
| GET | /api/users/:id | Yes | ADMIN | Get user by ID |
| PATCH | /api/users/:id/role | Yes | ADMIN | Update user role |
| PATCH | /api/users/:id/status | Yes | ADMIN | Activate or deactivate user |

### Financial Records

| Method | Endpoint | Auth Required | Role Required | Description |
|---|---|---|---|---|
| POST | /api/records | Yes | ADMIN | Create a new record |
| GET | /api/records | Yes | ALL | Get all records with filters |
| GET | /api/records/:id | Yes | ALL | Get single record by ID |
| PATCH | /api/records/:id | Yes | ADMIN | Update a record |
| DELETE | /api/records/:id | Yes | ADMIN | Soft delete a record |

### Dashboard

| Method | Endpoint | Auth Required | Role Required | Description |
|---|---|---|---|---|
| GET | /api/dashboard/summary | Yes | ADMIN, ANALYST | Get summary analytics |

---

## Record Filters

The GET /api/records endpoint supports these optional query parameters:

| Parameter | Type | Description | Example |
|---|---|---|---|
| type | string | Filter by record type | ?type=INCOME |
| category | string | Filter by category | ?category=Salary |
| from | date | Records from this date | ?from=2026-01-01 |
| to | date | Records until this date | ?to=2026-04-01 |
| page | number | Page number default 1 | ?page=2 |
| limit | number | Results per page default 10 | ?limit=5 |

Example combined filter:
```
GET /api/records?type=EXPENSE&category=Food&from=2026-01-01&to=2026-04-01&page=1&limit=10
```

---

## Role Based Access Control

| Action | VIEWER | ANALYST | ADMIN |
|---|---|---|---|
| View financial records | Yes | Yes | Yes |
| Create financial records | No | No | Yes |
| Update financial records | No | No | Yes |
| Delete financial records | No | No | Yes |
| View dashboard summary | No | Yes | Yes |
| Manage users | No | No | Yes |

---

## Dashboard Summary Response

**Request:**
```
GET /api/dashboard/summary
Authorization: Bearer your-jwt-token
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalIncome": 2585,
    "totalExpenses": 5856,
    "netBalance": -3271,
    "categoryWiseTotals": [
      { "category": "Medical", "total": 2536 },
      { "category": "Freelance", "total": 339 },
      { "category": "Entertainment", "total": 661 },
      { "category": "Salary", "total": 974 },
      { "category": "Rent", "total": 1741 },
      { "category": "Shopping", "total": 1135 },
      { "category": "Food", "total": 456 },
      { "category": "Transport", "total": 599 }
    ],
    "monthlyTrends": [
      { "month": "2025-10", "income": 1008, "expense": 0 },
      { "month": "2026-01", "income": 0, "expense": 661 },
      { "month": "2026-02", "income": 0, "expense": 343 },
      { "month": "2026-03", "income": 0, "expense": 1342 },
      { "month": "2026-04", "income": 127, "expense": 0 }
    ],
    "recentTransactions": [
      {
        "id": "19882625-9be7-43b4-b40c-5211098d848d",
        "amount": 743,
        "type": "EXPENSE",
        "category": "Medical",
        "date": "2026-03-23T10:22:07.819Z",
        "notes": null
      }
    ]
  }
}
```

---

## Running Tests
```bash
npm test
```

---

## Assumptions

- Only ADMIN can create, update, and delete financial records
- VIEWER can read records but cannot access dashboard summary
- ANALYST can read records and access dashboard summary but cannot modify data
- Roles are assigned at registration and can only be changed by an ADMIN
- Deleting a record performs a soft delete and data is never permanently removed
- Soft deleted records are excluded from all listing queries and dashboard calculations
- JWT tokens expire in 7 days
- All dates are stored and returned in UTC format
- Financial amounts are stored as decimal numbers
- Pagination starts from page 1

## Tradeoffs and Design Decisions

- **MySQL over MongoDB** — financial data is naturally relational. Users own records, records have categories. SQL is the right tool for structured and consistent financial data.
- **Prisma over raw SQL** — Prisma gives readable and maintainable queries that are easy to follow without losing the power of a relational database.
- **Soft delete over hard delete** — financial records should never be permanently deleted. Soft delete preserves audit history which is critical in any finance system.
- **Thin controllers, fat services** — controllers only handle HTTP request and response. All business logic and database queries live in the service layer. This makes the code easier to test and maintain.
- **JWT over sessions** — stateless authentication suits REST APIs. No server side session storage needed and scales easily.
- **Zod for validation** — Zod gives clear and readable validation schemas and produces helpful error messages out of the box.

---

## Author

Tanmay Baviskar
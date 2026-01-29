# Loan Application Backend

A complete CRUD API with Authentication built using **Node.js**, **Express**, **TypeScript**, and **MongoDB**. This project demonstrates production-ready backend development practices aligned with primemash's engineering standards.

##  Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Testing with Postman](#testing-with-postman)
- [Docker Deployment](#docker-deployment)
- [Design Decisions](#design-decisions)
- [Security Features](#security-features)

##  Features

### Core Features
- **Complete CRUD Operations** for Loan Applications
- **JWT-based Authentication** with secure password hashing
- **Role-based Authorization** (User & Admin roles)
- **MongoDB Integration** with Mongoose ODM
- **Input Validation** using express-validator
- **Error Handling** with consistent API responses
- **Rate Limiting** to prevent abuse
- **Security Middleware** (Helmet, CORS)
- **Request Logging** with Morgan
- **Pagination & Filtering** for list endpoints
- **Statistics Dashboard** for users

### Business Logic
- **Loan Application Management**: Create, read, update, and delete loan applications
- **Automatic Calculations**: Monthly payment calculation based on amount, duration, and interest rate
- **Status Tracking**: pending → approved/rejected → disbursed
- **Authorization**: Users can only manage their own loans; admins can review all
- **Audit Trail**: Track who reviewed applications and when

## 🛠 Tech Stack

- **Runtime**: Node.js (v20+)
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (jsonwebtoken) + bcryptjs
- **Validation**: express-validator
- **Security**: Helmet, CORS, express-rate-limit
- **Development**: ts-node-dev, Prettier, ESLint
- **Containerization**: Docker & Docker Compose

##  Project Structure

```
loan-application-backend/
├── src/
│   ├── config/
│   │   └── database.ts           # MongoDB connection configuration
│   ├── controllers/
│   │   ├── authController.ts     # Authentication logic
│   │   └── loanController.ts     # Loan CRUD operations
│   ├── middlewares/
│   │   ├── auth.ts                # JWT authentication & authorization
│   │   ├── validation.ts          # Request validation handler
│   │   └── errorHandler.ts       # Global error handling
│   ├── models/
│   │   ├── User.ts                # User schema with password hashing
│   │   └── LoanApplication.ts    # Loan application schema
│   ├── routes/
│   │   ├── authRoutes.ts          # Authentication endpoints
│   │   └── loanRoutes.ts          # Loan endpoints
│   ├── types/
│   │   └── index.ts               # TypeScript type definitions
│   ├── utils/
│   │   ├── jwt.ts                 # JWT token utilities
│   │   └── responseHandler.ts    # Consistent API responses
│   ├── app.ts                     # Express app configuration
│   └── server.ts                  # Server entry point
├── postman_collection.json        # Complete Postman collection
├── Dockerfile                     # Docker configuration
├── docker-compose.yml             # Docker Compose setup
├── package.json                   # Dependencies & scripts
├── tsconfig.json                  # TypeScript configuration
├── .env.example                   # Environment variables template
├── .gitignore                     # Git ignore rules
└── README.md                      # This file
```

##  Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18+ recommended, v20+ for Docker)
- **npm** or **yarn**
- **MongoDB** (v6.0+) - Local installation or MongoDB Atlas
- **Git**
- **Docker & Docker Compose** (optional, for containerized deployment)
- **Postman** (for API testing)

##  Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd loan-application-backend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables


Edit `.env` with your configuration:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/loan-application-backend
# For MongoDB Atlas: mongodb+srv://<username>:<password>@cluster.mongodb.net/loan-application-backend

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=indicate time like 7d or 6h

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

##  Configuration

### MongoDB Setup

#### Option 1: Local MongoDB
1. Install MongoDB: https://www.mongodb.com/docs/manual/installation/
2. Start MongoDB service:
   ```bash
   # macOS
   brew services start mongodb-community
   
   # Linux
   sudo systemctl start mongod
   
   # Windows
   net start MongoDB
   ```

#### Option 2: MongoDB Atlas (Recommended)
1. Create free account at https://www.mongodb.com/cloud/atlas
2. Create a cluster
3. Get connection string and update `MONGODB_URI` in `.env`
4. Whitelist your IP address

##  Running the Application

### Development Mode (with hot reload)

```bash
npm run dev
```

### Build for Production

```bash
npm run build
npm start
```

### Using npm scripts

```bash
# Development with auto-reload
npm run dev

# Build TypeScript
npm run build

# Start production server
npm start

# Run tests
npm test

# Lint code
npm run lint

# Format code
npm run format
```

The server will start on `http://localhost:5000`

##  API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### 1. Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "john.doe@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "65f8a9b2c3d4e5f6a7b8c9d0",
      "email": "john.doe@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "user"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### 2. Login User
```http
POST /api/auth/login
Content-Type: application/json

 ***Regular User***

{
  "email": "john.doe@example.com",
  "password": "password123"
}

 ***Admin User***
{
  "email": "system.admin@example.com",
  "password": "password123"
}
```

#### 3. Get User Profile
```http
GET /api/auth/profile
Authorization: Bearer <token>
```

#### 4. Update User Profile
```http
PUT /api/auth/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "firstName": "Jonathan",
  "lastName": "Doe"
}
```

### Loan Application Endpoints

#### 1. Create Loan Application
```http
POST /api/loans
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 150000,
  "purpose": "Starting a small business selling fashion accessories",
  "duration": 12,
  "interestRate": 5.5
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Loan application created successfully",
  "data": {
    "_id": "65f8a9b2c3d4e5f6a7b8c9d1",
    "userId": "65f8a9b2c3d4e5f6a7b8c9d0",
    "amount": 150000,
    "purpose": "Starting a small business selling fashion accessories",
    "duration": 12,
    "status": "pending",
    "interestRate": 5.5,
    "monthlyPayment": 13188,
    "applicationDate": "2024-01-15T10:30:00.000Z",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

#### 2. Get All Loan Applications
```http
GET /api/loans?page=1&limit=10&status=pending
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, max: 100)
- `status` (optional): Filter by status (pending/approved/rejected/disbursed)

#### 3. Get Loan by ID
```http
GET /api/loans/:id
Authorization: Bearer <token>
```

#### 4. Update Loan Application
```http
PUT /api/loans/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 200000,
  "purpose": "Expanding my business with more inventory",
  "duration": 18
}
```

**Note:** Only pending loans can be updated by users.

#### 5. Delete Loan Application
```http
DELETE /api/loans/:id
Authorization: Bearer <token>
```

**Note:** Only pending loans can be deleted by users.

#### 6. Get User Statistics
```http
GET /api/loans/stats
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "User statistics retrieved successfully",
  "data": {
    "pending": 2,
    "approved": 5,
    "rejected": 1,
    "disbursed": 3,
    "totalApplications": 11,
    "totalAmountRequested": 1500000
  }
}
```

#### 7. Review Loan (Admin Only)
```http
PATCH /api/loans/:id/review
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "status": "approved",
  "remarks": "Application meets all requirements. Good credit history."
}
```

### Health Check
```http
GET /api/health
```

##  Testing with Postman

### Import the Collection

1. Open Postman
2. Click **Import** button
3. Select `postman_collection.json` from the project root
4. The collection will be imported with all endpoints

### Using the Collection

1. **Set Base URL**: The collection uses `{{baseUrl}}` variable set to `http://localhost:5000/api`

2. **Authentication Flow**:
   - Run "Register User" or "Login User"
   - The token is automatically saved to collection variables
   - All subsequent requests use this token

3. **Test Sequence**:
   ```
   1. Register User → Token saved automatically
   2. Create Loan Application → Loan ID saved automatically
   3. Get All Loans
   4. Get Loan by ID (uses saved loanId)
   5. Update Loan
   6. Get User Statistics
   7. Delete Loan
   ```

4. **Admin Testing**:
   - Register/login as admin (manually set role in database)
   - Test "Review Loan Application" endpoint

### Environment Variables

The collection uses these variables (auto-populated):
- `baseUrl`: API base URL
- `token`: JWT authentication token
- `userId`: Current user ID
- `loanId`: Last created loan ID

##  Docker Deployment

### Using Docker Compose (Recommended)

This will start both MongoDB and the API:

```bash
# Build and start services
docker-compose up -d

# View logs
docker-compose logs -f api

# Stop services
docker-compose down

# Stop and remove volumes (cleans database)
docker-compose down -v
```

### Using Docker Only

```bash
# Start MongoDB container
docker run -d --name mongodb -p 27017:27017 mongo:7.0

# Build API image
docker build -t loan-application-backend .

# Run API container
docker run -d \
  --name loan-application-backend \
  -p 5000:5000 \
  -e MONGODB_URI=mongodb://mongodb:27017/loan-application-backend \
  -e JWT_SECRET=your_secret_key \
  --link mongodb:mongodb \
  loan-application-backend
```

##  Design Decisions

### 1. **TypeScript**
- Strong typing for better code quality and developer experience
- Catches errors at compile time
- Better IDE support and autocomplete

### 2. **Modular Architecture**
- Separation of concerns (controllers, models, routes, middleware)
- Easy to test and maintain
- Follows SOLID principles

### 3. **Middleware Pipeline**
- Security first (Helmet, CORS)
- Rate limiting to prevent abuse
- Authentication & authorization guards
- Comprehensive error handling

### 4. **MongoDB with Mongoose**
- Schema validation at database level
- Middleware hooks for business logic (password hashing, calculations)
- Indexes for query optimization
- Flexible document structure

### 5. **JWT Authentication**
- Stateless authentication
- Scalable for microservices
- Token-based authorization

### 6. **Consistent API Responses**
- Standardized response format
- Clear success/error messages
- Proper HTTP status codes

### 7. **Business Logic**
- Automatic monthly payment calculation
- Role-based access control
- Status workflow (pending → approved/rejected)
- Audit trail for reviews

### 8. **Production-Ready Features**
- Environment-based configuration
- Comprehensive logging
- Health check endpoints
- Docker support
- Graceful shutdown handling

##  Security Features

- **Password Hashing**: bcryptjs with salt rounds
- **JWT Tokens**: Secure, signed, and expiring tokens
- **Input Validation**: Server-side validation with express-validator
- **SQL Injection Protection**: Mongoose parameterized queries
- **XSS Protection**: Helmet middleware
- **CORS**: Configurable cross-origin policies
- **Rate Limiting**: Prevent brute force attacks
- **Environment Variables**: Sensitive data not in code
- **Error Handling**: No stack traces in production

## 🚦 HTTP Status Codes

- `200`: Success
- `201`: Created
- `400`: Bad Request (validation errors)
- `401`: Unauthorized (authentication required)
- `403`: Forbidden (insufficient permissions)
- `404`: Not Found
- `409`: Conflict (duplicate resource)
- `500`: Internal Server Error

##  Sample Test Flows

### Flow 1: User Registration & Loan Application
```
1. POST /api/auth/register
2. POST /api/loans (create loan)
3. GET /api/loans (view my loans)
4. PUT /api/loans/:id (update loan)
5. GET /api/loans/stats (view statistics)
```

### Flow 2: Admin Review Process
```
1. POST /api/auth/login (admin credentials)
2. GET /api/loans?status=pending (view pending loans)
3. PATCH /api/loans/:id/review (approve/reject)
4. GET /api/loans/:id (verify status)
```

##  Project Alignment

This project demonstrates key competencies for a Loan application backend:

### Technical Skills 
- Strong TypeScript implementation
- Production-ready Express.js API
- MongoDB integration with proper schema design
- RESTful API design principles
- Docker containerization

### Architecture & Design 
- Microservices-ready modular structure
- Clear separation of concerns
- Proper error handling and logging
- Security best practices

### Backend Engineering Standards 
- Clean, maintainable code
- Comprehensive documentation
- Production-ready features
- Focus on reliability and correctness

### Fintech Domain Knowledge 
- Loan application management 
- Transaction-like data handling
- Authorization and audit trails
- Interest calculation logic

##  Support

For questions or issues, please refer to:
- API Documentation in this README
- Postman Collection for request examples
- Source code comments for implementation details

## License

MIT License - Feel free to use this project as a reference.

---

**Built with ❤️ for Primemash Technologies**

*Demonstrating production-ready backend development with Express, TypeScript, and MongoDB*
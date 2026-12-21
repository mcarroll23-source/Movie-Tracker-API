# Movie Tracker API

## Project Overview

The Movie Tracker API is a RESTful backend application designed to help users discover movies, manage personal watchlists, track viewing progress, rate watched movies, and identify associated streaming services.

The application implements secure user authentication, role-based authorization, resource ownership, relational database management, advanced querying, automated testing, and cloud deployment.

This project was developed for Application Development I at Arizona Christian University as a final backend development project.

**Developer:** Micah Carroll

**Version:** 1.0.0

**GitHub Repository:**  
https://github.com/mcarroll23-source/Movie-Tracker-API

**Live API:**  
https://movie-tracker-api-k8eb.onrender.com

**Health Check:**  
https://movie-tracker-api-k8eb.onrender.com/health

## Technologies Used

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | RESTful API framework |
| Sequelize | Object-relational mapping |
| SQLite | Relational database |
| bcryptjs | Secure password hashing |
| JSON Web Tokens | Authentication and session management |
| dotenv | Environment variable configuration |
| Jest | Automated testing |
| Supertest | HTTP endpoint testing |
| Postman | Manual API testing and documentation |
| Git and GitHub | Version control |
| Render | Cloud deployment |

## Features

### Core Functionality

- Complete CRUD operations for users.
- Complete CRUD operations for movies.
- Complete CRUD operations for watchlist entries.
- Complete CRUD operations for streaming services.
- Complete CRUD operations for movie-streaming relationships.
- Track planned, watching, and watched movies.
- Rate watched movies on a scale of 1 to 10.
- Associate movies with multiple streaming services.
- Maintain relational database integrity.

### Authentication and Security

- Secure user registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Configurable token expiration.
- Logout and token revocation.
- Administrator and regular user roles.
- Role-based access control.
- Resource ownership enforcement.
- Protection against unauthorized privilege escalation.
- Password exclusion from API responses.
- Production session invalidation after server restarts.
- Environment-based credential management.

### Advanced Functionality

- Movie search by title.
- Movie filtering by genre.
- Pagination.
- Ascending and descending sorting.
- Combined search and filtering.
- Relationship-based resource retrieval.
- Centralized error handling.
- HTTP request logging.
- Input validation.

## Installation and Setup

### 1. Prerequisites

- Node.js
- npm
- Git
- Postman (recommended)

The application was developed and tested using Node.js version 26.13.0.

### 2. Clone the Repository

```bash
git clone https://github.com/mcarroll23-source/Movie-Tracker-API.git
cd Movie-Tracker-API
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory using `.env.example` as a template.

```env
NODE_ENV=development
PORT=3000
DB_NAME=movies.db
JWT_SECRET=replace-with-a-secure-random-secret
JWT_EXPIRES_IN=1h
SEED_PASSWORD=replace-with-a-secure-local-password
```

Generate a secure JWT secret using:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Replace the JWT_SECRET placeholder with the generated value.

The JWT secret must contain at least 32 characters. User and seed passwords must contain at least 12 characters. Authentication passwords cannot exceed 72 UTF-8 bytes.

Never commit actual passwords, JWT secrets, or `.env` files to GitHub.

### Environment Variables

| Variable | Description |
|---|---|
| NODE_ENV | Application environment |
| PORT | Server port |
| DB_NAME | SQLite database filename |
| DB_PATH | Optional custom database storage path |
| JWT_SECRET | Secret used for JWT signing |
| JWT_EXPIRES_IN | Token expiration duration |
| SEED_PASSWORD | Password for local demonstration accounts |
| ADMIN_NAME | Production administrator name |
| ADMIN_EMAIL | Production administrator email |
| ADMIN_PASSWORD | Production administrator initialization password |

Production administrator variables are required for production startup. Changing the administrator initialization password does not automatically change an existing administrator account's password.

### 5. Initialize the Database

```bash
npm run setup
```

This command establishes the database connection and creates the required tables.

### 6. Seed the Database

```bash
npm run seed
```

WARNING: The seed command resets the local database and replaces existing records with demonstration data.

Database seeding is disabled in production.

### 7. Start the Server

```bash
npm start
```

The local API is available at:

http://localhost:3000

Windows PowerShell users may use `npm.cmd` instead of `npm` if PowerShell script execution is restricted.

## Project Structure

```text
Movie-Tracker-API/
├── config/
│   └── jwt.js
├── database/
│   ├── models/
│   │   ├── User.js
│   │   ├── Movie.js
│   │   ├── Watchlist.js
│   │   ├── StreamingService.js
│   │   ├── MovieStreamingService.js
│   │   └── RevokedToken.js
│   ├── initializeAdmin.js
│   ├── seed.js
│   └── setup.js
├── middleware/
│   ├── auth.js
│   ├── errorHandler.js
│   └── logger.js
├── routes/
│   ├── auth.js
│   ├── users.js
│   ├── movies.js
│   ├── watchlist.js
│   ├── streamingServices.js
│   └── movieStreamingServices.js
├── tests/
│   └── api.test.js
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── server.js
```

## Database Design

The application uses six relational database tables, including five resource tables and one security-related table.

| Table | Primary Key | Purpose |
|---|---|---|
| Users | id | Stores account information, hashed passwords, and roles |
| Movies | id | Stores movie information |
| Watchlists | id | Tracks viewing status and ratings |
| StreamingServices | id | Stores streaming service information |
| MovieStreamingServices | movieId, streamingServiceId | Connects movies and streaming services |
| RevokedTokens | id | Stores revoked JWT identifiers and expiration dates |

### Database Relationships

- Users have a one-to-many relationship with watchlist entries.
- Movies have a one-to-many relationship with watchlist entries.
- Movies and streaming services have a many-to-many relationship through MovieStreamingServices.
- Foreign keys maintain relationships between database records.
- Unique constraints prevent duplicate watchlist entries and movie-streaming relationships.
- Cascading deletion supports relational integrity when associated resources are removed.

### Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ WATCHLISTS : owns
    MOVIES ||--o{ WATCHLISTS : contains
    MOVIES ||--o{ MOVIE_STREAMING_SERVICES : associated_with
    STREAMING_SERVICES ||--o{ MOVIE_STREAMING_SERVICES : provides

    USERS {
        int id PK
        string name
        string email
        string password
        string role
    }

    MOVIES {
        int id PK
        string title
        date releaseDate
        string genre
        int duration
    }

    WATCHLISTS {
        int id PK
        int userId FK
        int movieId FK
        string status
        int rating
    }

    STREAMING_SERVICES {
        int id PK
        string name
        string website
    }

    MOVIE_STREAMING_SERVICES {
        int movieId PK,FK
        int streamingServiceId PK,FK
    }

    REVOKED_TOKENS {
        int id PK
        string tokenId
        date expiresAt
    }
```

## Sample Data

The local database seed script creates:

| Resource | Records |
|---|---:|
| Users | 3 |
| Movies | 10 |
| Streaming services | 5 |
| Watchlist entries | 9 |
| Movie streaming relationships | 14 |
| Total | 41 |

### Local Demonstration Accounts

| Name | Email | Role |
|---|---|---|
| John Smith | john@example.com | user |
| Sarah Johnson | sarah@example.com | user |
| Mike Williams | mike@example.com | admin |

The demonstration accounts use the password configured in the local SEED_PASSWORD environment variable.

Streaming availability is demonstration data and does not represent verified current streaming availability.

Production does not automatically load the local demonstration dataset. The production administrator is initialized separately using environment variables.

## Authentication

The API uses JSON Web Tokens for authentication.

Users register or log in to obtain access to protected resources.

### Register a User

POST `/api/auth/register`

```json
{
  "name": "Example User",
  "email": "example@example.com",
  "password": "ExamplePassword2026!"
}
```

Successful registration returns HTTP 201 and the newly created user.

Public registration always assigns the regular user role.

### Log In

POST `/api/auth/login`

```json
{
  "email": "example@example.com",
  "password": "ExamplePassword2026!"
}
```

Example response:

```json
{
  "message": "Login successful",
  "token": "<JWT_TOKEN>",
  "user": {
    "id": 1,
    "name": "Example User",
    "email": "example@example.com",
    "role": "user"
  }
}
```

### Access Protected Endpoints

Include the JWT in the Authorization header:

```http
Authorization: Bearer <JWT_TOKEN>
```

In Postman, select Bearer Token under the Authorization tab and enter the token returned by the login endpoint.

### Retrieve Authenticated Profile

GET `/api/auth/me`

Returns the authenticated user's profile without exposing the password.

### Logout

POST `/api/auth/logout`

Include the current JWT in the Authorization header.

Example response:

```json
{
  "message": "Logout successful"
}
```

The token identifier is recorded in the revocation table. Subsequent requests using that token are rejected.

Tokens expire after one hour by default.

Production signing keys are derived separately for each server process. This invalidates previously issued tokens after a production restart and protects against stale tokens accessing reassigned SQLite user IDs.

## Role-Based Access Control

The application supports two roles: administrator and regular user.

| Permission | Regular User | Administrator |
|---|---|---|
| Register and log in | Yes | Yes |
| View own profile | Yes | Yes |
| Update own name and email | Yes | Yes |
| List all users | No | Yes |
| Create users through administrative endpoint | No | Yes |
| Manage other user accounts | No | Yes |
| Change user roles | No | Yes |
| View movies | Yes | Yes |
| Create, update, and delete movies | No | Yes |
| View streaming services | Yes | Yes |
| Manage streaming services | No | Yes |
| View movie-streaming relationships | Yes | Yes |
| Manage movie-streaming relationships | No | Yes |
| Manage own watchlist | Yes | Yes |
| Manage other users' watchlists | No | Yes |

Administrators cannot delete their own accounts through the administrative deletion endpoint.

Watchlist ownership cannot be transferred through an update request.

Unauthorized requests return HTTP 401. Authenticated requests without sufficient permissions return HTTP 403.

## Resource Ownership

Regular users can only access and manage their own account and watchlist resources.

Watchlist ownership is determined using the authenticated user's identity.

Regular users cannot:

- Access another user's private account.
- Create watchlist entries for another user.
- View another user's watchlist entries.
- Update or delete another user's watchlist entries.
- Promote themselves to administrator.
- Transfer watchlist ownership.

Administrators have broader resource management permissions.

## API Endpoints

### General

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | / | Public | API welcome message |
| GET | /health | Public | Server health check |

### Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | /api/auth/register | Public | Register a regular user |
| POST | /api/auth/login | Public | Authenticate and receive JWT |
| GET | /api/auth/me | Authenticated | Retrieve current user |
| POST | /api/auth/logout | Authenticated | Revoke current JWT |

### Users

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | /api/users | Admin | Retrieve all users |
| GET | /api/users/:id | Owner/Admin | Retrieve a specific user |
| POST | /api/users | Admin | Create a user |
| PUT | /api/users/:id | Owner/Admin | Update a user |
| DELETE | /api/users/:id | Admin | Delete a user |

Example administrator POST request:

```json
{
  "name": "Example User",
  "email": "newuser@example.com",
  "password": "ExamplePassword2026!",
  "role": "user"
}
```

### Movies

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | /api/movies | Authenticated | Retrieve movies with pagination |
| GET | /api/movies/:id | Authenticated | Retrieve a specific movie |
| POST | /api/movies | Admin | Create a movie |
| PUT | /api/movies/:id | Admin | Update a movie |
| DELETE | /api/movies/:id | Admin | Delete a movie |

Example POST request:

```json
{
  "title": "Interstellar",
  "releaseDate": "2014-11-07",
  "genre": "Science Fiction",
  "duration": 169
}
```

Movie duration is measured in minutes.

### Watchlist

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | /api/watchlist | Authenticated | Retrieve permitted watchlist entries |
| GET | /api/watchlist/:id | Owner/Admin | Retrieve a specific entry |
| GET | /api/watchlist/user/:userId | Owner/Admin | Retrieve a user's watchlist |
| POST | /api/watchlist | Authenticated | Create a permitted watchlist entry |
| PUT | /api/watchlist/:id | Owner/Admin | Update an entry |
| DELETE | /api/watchlist/:id | Owner/Admin | Delete an entry |

Example POST request:

```json
{
  "movieId": 1,
  "status": "planned"
}
```

The user ID defaults to the authenticated user's ID.

Example PUT request:

```json
{
  "status": "watched",
  "rating": 9
}
```

Valid statuses:

- planned
- watching
- watched

Ratings are optional integers between 1 and 10. Only watched movies can be rated.

### Streaming Services

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | /api/streaming-services | Authenticated | Retrieve all services |
| GET | /api/streaming-services/:id | Authenticated | Retrieve a specific service |
| POST | /api/streaming-services | Admin | Create a service |
| PUT | /api/streaming-services/:id | Admin | Update a service |
| DELETE | /api/streaming-services/:id | Admin | Delete a service |

Example POST request:

```json
{
  "name": "Netflix",
  "website": "https://www.netflix.com"
}
```

### Movie Streaming Relationships

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | /api/movie-streaming-services | Authenticated | Retrieve all relationships |
| GET | /api/movie-streaming-services/:movieId/:streamingServiceId | Authenticated | Retrieve a relationship |
| POST | /api/movie-streaming-services | Admin | Create a relationship |
| PUT | /api/movie-streaming-services/:movieId/:streamingServiceId | Admin | Update a relationship |
| DELETE | /api/movie-streaming-services/:movieId/:streamingServiceId | Admin | Delete a relationship |

Example POST request:

```json
{
  "movieId": 1,
  "streamingServiceId": 2
}
```

Resource IDs must correspond to existing database records.

## Advanced Movie Functionality

The movie retrieval endpoint supports search, filtering, sorting, and pagination.

### Query Parameters

| Parameter | Description | Default |
|---|---|---|
| search | Search movie titles | None |
| genre | Filter by genre | None |
| page | Page number | 1 |
| limit | Results per page | 10 |
| sortBy | Field used for sorting | id |
| order | ASC or DESC | ASC |

The maximum page limit is 100.

Supported sorting fields:

- id
- title
- releaseDate
- genre
- duration

### Search by Title

```http
GET /api/movies?search=Interstellar
```

### Filter by Genre

```http
GET /api/movies?genre=Action
```

### Pagination

```http
GET /api/movies?page=2&limit=3
```

### Alphabetical Sorting

```http
GET /api/movies?sortBy=title&order=ASC
```

### Sort by Duration

```http
GET /api/movies?sortBy=duration&order=DESC
```

### Combined Query

```http
GET /api/movies?search=The&genre=Action&page=1&limit=5&sortBy=title&order=ASC
```

### Example Paginated Response

```json
{
  "totalMovies": 1,
  "totalPages": 1,
  "currentPage": 1,
  "limit": 10,
  "movies": [
    {
      "id": 1,
      "title": "Interstellar",
      "releaseDate": "2014-11-07",
      "genre": "Science Fiction",
      "duration": 169,
      "StreamingServices": []
    }
  ]
}
```

Invalid pagination parameters and unsupported sorting fields return HTTP 400.

## Input Validation and Error Handling

The application uses model validation, authentication middleware, authorization middleware, and centralized error handling.

Validation includes:

- Required account information.
- Valid email addresses.
- Minimum password length.
- Valid user roles.
- Valid movie information.
- Positive movie duration.
- Valid streaming service websites.
- Existing foreign key references.
- Valid watchlist statuses.
- Ratings between 1 and 10.
- Duplicate resource prevention.
- Valid pagination and sorting parameters.

Example error response:

```json
{
  "error": "Insufficient permissions"
}
```

## HTTP Status Codes

| Status Code | Description |
|---|---|
| 200 | Successful request |
| 201 | Resource created successfully |
| 400 | Invalid request or validation failure |
| 401 | Missing, invalid, expired, or revoked authentication token |
| 403 | Insufficient permissions |
| 404 | Resource not found |
| 409 | Duplicate record |
| 500 | Internal server error |

## Automated Testing

The application uses Jest and Supertest to verify API functionality.

Run all automated tests:

```bash
npm test
```

Tests use an isolated in-memory SQLite database to prevent changes to the development database.

### Final Testing Results

| Test Category | Passed | Failed |
|---|---:|---:|
| Authentication | 12 | 0 |
| Users | 9 | 0 |
| Movies | 7 | 0 |
| Streaming Services | 5 | 0 |
| Watchlist | 11 | 0 |
| Movie Streaming Relationships | 4 | 0 |
| Advanced Movie Functionality | 10 | 0 |
| Total | 58 | 0 |

**Automated test pass rate: 100%.**

Final recorded test execution time: 9.2 seconds.

The test pass rate represents the percentage of passing tests, not overall source code coverage.

### Security Testing

Security tests verify:

- Secure password hashing.
- Duplicate registration prevention.
- Weak password rejection.
- Prevention of administrator registration.
- Successful JWT authentication.
- Invalid and expired token rejection.
- Logout and token revocation.
- Role-based authorization.
- Resource ownership enforcement.
- Prevention of unauthorized privilege escalation.

### Production Verification

Manual Postman testing of the deployed application demonstrated:

- Successful administrator authentication.
- Successful regular user registration and login.
- Successful administrator movie creation.
- Successful movie retrieval and pagination.
- Rejection of unauthorized movie creation.
- Successful personal watchlist creation.
- Successful logout and revoked-token rejection.

The final security update also passed all 58 automated tests and a separate production signing-key isolation check.

## Deployment

The application is deployed on Render as a web service.

### Production URL

https://movie-tracker-api-k8eb.onrender.com

### Deployment Configuration

| Setting | Value |
|---|---|
| Hosting Provider | Render |
| Service Type | Web Service |
| Instance Type | Free |
| Branch | main |
| Runtime | Node.js |
| Node Version | 26.13.0 |
| Build Command | npm ci --omit=dev && npm rebuild sqlite3 --build-from-source |
| Start Command | npm start |
| Health Check Path | /health |
| Environment | production |

Production environment variables are configured securely through the Render dashboard.

The application initializes its database and production administrator during startup.

The SQLite dependency is rebuilt from source during deployment to address native binary compatibility issues.

The latest security deployment was successfully completed using GitHub commit `b5d82c9`.

### Health Check

```http
GET /health
```

Expected response:

```json
{
  "status": "OK"
}
```

## API Documentation

API documentation was originally published from Postman using Fern during MVP development.

https://movie-tracker-api.docs.buildwithfern.com/movie-tracker-api/introduction

The published documentation may reflect the earlier MVP version. This README documents the current authenticated API.

Postman can be used to execute endpoint requests, configure Bearer Token authentication, and verify response status codes.

For local testing, use:

```text
http://localhost:3000
```

For production testing, use:

```text
https://movie-tracker-api-k8eb.onrender.com
```

## Development Improvements

The final project extends the original MVP through the following improvements:

| Original MVP | Final Implementation |
|---|---|
| Unauthenticated endpoints | JWT authentication |
| Basic user information | Secure password hashing and user roles |
| Unrestricted resource access | Role-based authorization |
| Shared watchlist access | Resource ownership enforcement |
| Basic movie retrieval | Search, filtering, sorting, and pagination |
| 13 automated tests | 58 automated tests |
| Local execution | Render cloud deployment |
| No token management | Expiration, logout, and revocation |
| Basic environment configuration | Secure production configuration |

## Security Considerations and Known Limitations

### Database Persistence

The application uses SQLite on Render's free hosting tier.

The hosting filesystem is ephemeral. Database records may be lost during server restarts or redeployments.

Production signing keys change when the server process restarts to prevent previously issued tokens from accessing reassigned user IDs.

This deployment is intended for educational demonstration rather than long-term storage of production user data.

### Dependency Security

The latest production dependency audit reported three unresolved vulnerabilities:

- Two moderate vulnerabilities.
- One high vulnerability.

These involve transitive dependencies. Some proposed remediation options require breaking dependency changes.

The application retains its tested dependency configuration for this educational project. Dependency remediation and compatibility testing remain necessary before real-world production use.

### Additional Limitations

- Free hosting may introduce cold-start delays.
- Streaming availability is demonstration data.
- Production sessions are invalidated after server restarts.
- The application is designed for a single production server instance.
- Additional security hardening is required before handling real customer information.

## Future Improvements

- Migrate production storage to PostgreSQL.
- Implement persistent production database storage.
- Resolve remaining dependency vulnerabilities.
- Add refresh-token functionality.
- Implement authentication rate limiting.
- Add password reset and account recovery.
- Integrate verified streaming availability data.
- Implement additional automated security tests.
- Expand API monitoring and operational logging.
- Support scalable multi-instance deployment.
- Maintain synchronized API documentation.

## Project Status

The Movie Tracker API has progressed from its original minimum viable product to an authenticated, role-based, cloud-deployed RESTful backend application.

Completed implementation milestones include:

- Relational database architecture.
- Complete resource CRUD functionality.
- Secure authentication.
- Password hashing.
- JWT session management.
- Role-based access control.
- Resource ownership.
- Advanced search and pagination.
- Centralized error handling.
- Automated testing.
- GitHub version control.
- Render deployment.

The application successfully passed all 58 automated tests and demonstrated its primary functionality in the deployed environment.

## Author

Micah Carroll

Arizona Christian University

Application Development I

Final Backend Development Project

## Final Postman Collection

The completed Postman collection is available in the repository:

[Download Postman Collection](postman/Movie-Tracker-API.postman_collection.json)

The collection contains 48 requests organized into 10 folders, covering CRUD operations, authentication, authorization, ownership controls, advanced movie queries, database relationships, and error handling.

### Postman Setup Instructions

1. Download and import the Postman collection.
2. Set the `baseUrl` collection variable to the deployed API URL.
3. Register a regular test user and log in.
4. For administrator operations, use authorized administrator credentials.
5. The login scripts automatically populate the appropriate JWT token variables.
6. Create the required test records and populate resource ID variables using the returned IDs.
7. For relationship testing, populate `netflixId` and `huluId` using existing or newly created streaming service records.
8. Run the CRUD requests in their listed order.
9. Perform logout and token revocation tests after completing authenticated operations.

Passwords, JWT tokens, and private secrets are intentionally excluded from the exported collection.

The deployed API uses SQLite on Render's free hosting service. Database records may reset following a restart or redeployment, requiring test accounts and demonstration records to be recreated.

### Final Testing Results

- Automated test suites: 1 passed
- Automated tests: 58 passed out of 58
- Automated test pass rate: 100%
- Final test execution time: 12.761 seconds
- Postman requests: 48
- Postman folders: 10

The automated tests were executed using Jest and Supertest.

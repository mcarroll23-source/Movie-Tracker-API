# Movie-Tracker-API

## Project Overview

The Movie Tracker API is a RESTful backend application designed to help users track movies they want to watch, manage their watchlists, rate movies they have watched, and identify streaming services associated with movies.

This project was created for Application Development I as the Final Project Part 1 Minimum Viable Product (MVP).

**Developer:** Micah Carroll

## Technologies Used

- Node.js
- Express.js
- Sequelize
- SQLite
- dotenv
- Jest
- Supertest
- Postman
- Git and GitHub

## Features

- Create, retrieve, update, and delete users.
- Manage movie information.
- Create and manage personal watchlists.
- Track planned, watching, and watched movies.
- Rate watched movies on a scale of 1 to 10.
- Manage streaming services.
- Associate movies with multiple streaming services.
- Validate incoming data.
- Return appropriate HTTP status codes.
- Log incoming API requests.
- Perform automated API testing.

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/mcarroll23-source/Movie-Tracker-API.git
cd Movie-Tracker-API
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the root directory using `.env.example` as a template.

```env
PORT=3000
DB_NAME=movies.db
```

### 4. Initialize the database

```bash
npm run setup
```

### 5. Seed the database

```bash
npm run seed
```

The seed command resets the database and populates it with sample data.

### 6. Start the server

```bash
npm start
```

The API will be available at:

http://localhost:3000

Windows PowerShell users may use `npm.cmd` instead of `npm` if script execution is restricted.

## Database Design

The application uses five relational database tables.

| Table | Primary Key | Purpose |
|---|---|---|
| Users | id | Stores user information |
| Movies | id | Stores movie information |
| Watchlists | id | Tracks movie status and ratings |
| StreamingServices | id | Stores streaming service information |
| MovieStreamingServices | movieId, streamingServiceId | Connects movies and streaming services |

### Database Relationships

- Users have a one-to-many relationship with watchlist entries.
- Movies have a one-to-many relationship with watchlist entries.
- Movies and streaming services have a many-to-many relationship through the MovieStreamingServices table.
- Foreign keys maintain relationships between database records.
- Unique constraints prevent duplicate watchlist entries and streaming relationships.

## Sample Data

The database seed script creates:

| Resource | Records |
|---|---:|
| Users | 3 |
| Movies | 10 |
| Streaming services | 5 |
| Watchlist entries | 9 |
| Movie streaming relationships | 14 |
| Total | 41 |

Streaming availability is demonstration data and does not represent verified current streaming availability.

## API Endpoints

### General

| Method | Endpoint | Description |
|---|---|---|
| GET | / | API welcome message |
| GET | /health | Server health check |

### Users

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/users | Retrieve all users |
| GET | /api/users/:id | Retrieve a specific user |
| POST | /api/users | Create a user |
| PUT | /api/users/:id | Update a user |
| DELETE | /api/users/:id | Delete a user |

Example POST request:

```json
{
  "name": "John Smith",
  "email": "john@example.com"
}
```

### Movies

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/movies | Retrieve all movies |
| GET | /api/movies/:id | Retrieve a specific movie |
| POST | /api/movies | Create a movie |
| PUT | /api/movies/:id | Update a movie |
| DELETE | /api/movies/:id | Delete a movie |

Example POST request:

```json
{
  "title": "Interstellar",
  "releaseDate": "2014-11-07",
  "genre": "Science Fiction",
  "duration": 169
}
```

Duration is measured in minutes.

### Watchlist

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/watchlist | Retrieve all watchlist entries |
| GET | /api/watchlist/:id | Retrieve a specific entry |
| GET | /api/watchlist/user/:userId | Retrieve a user's watchlist |
| POST | /api/watchlist | Create a watchlist entry |
| PUT | /api/watchlist/:id | Update a watchlist entry |
| DELETE | /api/watchlist/:id | Delete a watchlist entry |

Example POST request:

```json
{
  "userId": 1,
  "movieId": 5,
  "status": "watched",
  "rating": 9
}
```

Valid statuses are planned, watching, and watched. Ratings are optional and must be between 1 and 10. Only watched movies can be rated.

### Streaming Services

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/streaming-services | Retrieve all streaming services |
| GET | /api/streaming-services/:id | Retrieve a specific service |
| POST | /api/streaming-services | Create a streaming service |
| PUT | /api/streaming-services/:id | Update a streaming service |
| DELETE | /api/streaming-services/:id | Delete a streaming service |

Example POST request:

```json
{
  "name": "Netflix",
  "website": "https://www.netflix.com"
}
```

### Movie Streaming Relationships

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/movie-streaming-services | Retrieve all relationships |
| GET | /api/movie-streaming-services/:movieId/:streamingServiceId | Retrieve a specific relationship |
| POST | /api/movie-streaming-services | Create a relationship |
| PUT | /api/movie-streaming-services/:movieId/:streamingServiceId | Update a relationship |
| DELETE | /api/movie-streaming-services/:movieId/:streamingServiceId | Delete a relationship |

Example POST request:

```json
{
  "movieId": 1,
  "streamingServiceId": 2
}
```

### Request Parameters and Responses

POST requests use the fields shown in the examples above. PUT requests accept fields to update. Resource IDs are supplied through URL parameters where indicated.

All API responses use JSON.

Successful GET requests return an object or an array of objects. Successful POST requests return the created record. Successful PUT requests return the updated record or relationship details. DELETE requests return a confirmation message.

Example error response:

```json
{
  "error": "Movie not found"
}
```

## HTTP Status Codes

| Status Code | Description |
|---|---|
| 200 | Successful request |
| 201 | Resource created successfully |
| 400 | Invalid request or validation failure |
| 404 | Resource not found |
| 409 | Duplicate record |
| 500 | Internal server error |

## Automated Testing

Run the automated tests using:

```bash
npm test
```

Jest and Supertest are used to test successful API operations and error conditions.

Tests use a separate in-memory SQLite database to prevent changes to the development database.

### Testing Results

| Testing Method | Passed | Failed |
|---|---:|---:|
| Jest and Supertest | 13 | 0 |
| Postman Collection Runner | 31 | 0 |
| Total | 44 | 0 |

All automated tests and Postman status checks passed during MVP testing.

## API Documentation

The complete API documentation was published from Postman using Fern.

[Movie Tracker API Documentation](https://movie-tracker-api.docs.buildwithfern.com/movie-tracker-api/introduction)

The documentation includes API endpoints, example requests, and illustrative responses.

The API currently runs locally. Public documentation does not mean the API itself is publicly deployed.

## Future Improvements

- User authentication and authorization.
- JWT-based authentication.
- User-specific access controls.
- Search and filtering functionality.
- Live streaming availability integration.
- Production deployment.

## Project Status

Final Project Part 1: Minimum Viable Product completed.

Authentication, authorization, and production deployment are planned for future development.

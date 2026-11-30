# Sweety – Blood Glucose Tracker

A full-stack blood glucose tracking application that helps users record, manage, and monitor their daily blood glucose readings. Users can view daily and monthly reports with glucose statistics.

## Project Overview

Sweety is a web application designed to help users maintain their blood glucose records in one place. Each user can securely register, log in, add glucose readings, update or delete records, and view reports based on their readings.

## Features

### Authentication
- User registration and login
- Password hashing using bcrypt
- JWT-based authentication
- Protected API routes
- User-specific data access

### Glucose Reading Management
- Add daily blood glucose readings
- Edit existing readings
- Delete readings
- View today's glucose readings
- Four reading slots per day:
  - Morning fasting
  - After breakfast
  - After lunch
  - After dinner

### Validation
- Glucose value must be between 40 and 600 mg/dL
- Only whole-number glucose values are accepted
- One reading per time slot per day
- Maximum of four readings per day
- Future dates are not allowed
- Required field validation and clear error messages

### Reports
- Daily glucose report
- Month-to-date report
- Previous month report
- Highest glucose value
- Lowest glucose value
- Average glucose value
- Total number of readings
- Reading history with time slots
- Pagination for report reading lists

### Dashboard
- Today's glucose summary
- Highest, lowest, and average readings
- Total readings count
- Today's glucose reading table

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | JWT, bcrypt |
| API Communication | Axios |
| Icons | Lucide React |
| Development Tools | VS Code, npm, Git, pgAdmin |

## Project Structure

```text
sweety-glucose-tracker/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── seed.js
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── styles/
│   └── package.json
│
├── .env.example
├── .gitignore
└── README.md
```

## Prerequisites

Install the following before running the application:

- Node.js
- npm
- PostgreSQL
- pgAdmin (optional)
- Git

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/nithyashri-m414/sweety-glucose-tracker.git
```

Navigate into the project folder:

```bash
cd sweety-glucose-tracker/sweety-glucose-tracker
```

### 2. Database Setup

Create a PostgreSQL database:

```sql
CREATE DATABASE sweety_db;
```

Connect to `sweety_db` and create the tables:

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE readings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    reading_date DATE NOT NULL,
    time_slot VARCHAR(30) NOT NULL,
    glucose_value INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT unique_reading_slot
        UNIQUE (user_id, reading_date, time_slot),

    CONSTRAINT valid_time_slot
        CHECK (time_slot IN (
            'Morning fasting',
            'After breakfast',
            'After lunch',
            'After dinner'
        )),

    CONSTRAINT valid_glucose_value
        CHECK (glucose_value BETWEEN 40 AND 600)
);
```

### 3. Backend Setup

Navigate to the backend folder:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file using `.env.example` as a reference.

Configure the following environment variables:

```env
DB_USER=your_postgres_username
DB_HOST=localhost
DB_NAME=sweety_db
DB_PASSWORD=your_postgres_password
DB_PORT=5432

JWT_SECRET=your_secret_key
PORT=5000
```

Start the backend:

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

### 4. Seed Sample Data

Run the seed script from the backend folder:

```bash
npm run seed
```

This creates a demo user and sample glucose readings.

**Demo Login Credentials**

- Email: `demo@sweety.com`
- Password: `SweetyDemo@123`

### 5. Frontend Setup

Open another terminal and navigate to the frontend folder:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

Open the Vite URL displayed in the terminal, usually:

`http://localhost:5173`

## API Endpoints

All endpoints use the `/api` base path.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Log in a user |

### Glucose Readings

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/readings` | Add a glucose reading |
| GET | `/api/readings` | Get user's readings |
| PUT | `/api/readings/:id` | Update a reading |
| DELETE | `/api/readings/:id` | Delete a reading |

Reading list pagination:

`GET /api/readings?page=1&limit=20`

### Reports

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/reports/daily?date=YYYY-MM-DD` | Daily report |
| GET | `/api/reports/monthly` | Month-to-date report |
| GET | `/api/reports/previous-month` | Previous month report |

Protected endpoints require a valid JWT token in the Authorization header:

```text
Authorization: Bearer <token>
```

## Testing Checklist

The following scenarios can be tested manually:

- Register a new user.
- Log in with valid credentials.
- Verify login failure with invalid credentials.
- Add a glucose reading.
- Try adding a duplicate time slot for the same date.
- Try entering a value below 40 or above 600.
- Try entering a future date.
- Edit an existing reading.
- Delete a reading.
- Verify that one user cannot access another user's readings.
- Check daily, monthly, and previous month reports.
- Verify report statistics and empty states.
- Verify pagination in reading and report APIs.

## Security

- Passwords are hashed using bcrypt.
- JWT is used for authentication.
- Protected routes validate user authentication.
- Reading records are associated with individual users.
- Environment variables are used for database credentials and JWT secrets.
- Actual `.env` files are excluded from version control.

## Notes

- PostgreSQL must be running before starting the backend.
- Update the `.env` file with your local database credentials.
- Run the seed script to create demo data.
- Start the backend and frontend in separate terminals.
- The demo account is intended for evaluation and demonstration.

## Future Improvements

- Glucose trend charts and visual analytics.
- Automated backend and frontend tests.
- Docker-based deployment.
- Additional healthcare reporting features.

## Author

**Nithyashri M**

GitHub: https://github.com/nithyashri-m414

Portfolio: https://nithyashri-portfolio.vercel.app

---

**Sweety – Your Health Matters!**

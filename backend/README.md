# Zolo Packing Backend Services

A production-ready e-commerce backend built with **Node.js, Express, MongoDB Mongoose, JWT, and bcrypt**. This API service handles user authentication, profile/address management, products catalog, shopping cart persistence, user wishlists, order workflow, status tracking, and admin dashboard statistics.

## Tech Stack

*   **Runtime Environment**: Node.js
*   **Web Framework**: Express.js
*   **Database**: MongoDB (via Mongoose ODM)
*   **Authentication**: JSON Web Tokens (JWT)
*   **Password Hashing**: bcryptjs
*   **Security**: Helmet, CORS, Express Rate Limit
*   **Request Validation**: Joi
*   **File Uploads**: Multer

---

## Folder Structure

```
backend/
├── config/             # Database connection logic
├── controllers/        # Route controllers (business logic)
├── middleware/         # Auth verification, rate limiting, file upload & error handler
├── models/             # Mongoose schemas
├── routes/             # Express API routes
├── services/           # External utility stubs (e.g. Email reset stubs)
├── uploads/            # Multer upload directory for product images
├── utils/              # Unified response structure and token utilities
├── validations/        # Joi schema validations
├── .env                # Local environment configuration file
├── .env.example        # Environment configuration template
├── api_documentation.md# Endpoint API documentation
├── postman_collection.json # Exported Postman collection for testing
├── seed.js             # Database seeder script
├── app.js              # Express app initialization
└── server.js           # Server entry point
```

---

## Installation & Setup

### 1. Prerequisites
Ensure you have the following installed on your system:
*   [Node.js](https://nodejs.org/) (v16+ recommended)
*   [MongoDB](https://www.mongodb.com/) (Local installation or MongoDB Atlas account)

### 2. Install Dependencies
Navigate to the `backend` directory and run:
```bash
cd backend
npm install
```

### 3. Environment Configuration
The project is configured using environment variables. An `.env` file has been automatically initialized from `.env.example`. Open the `.env` file and configure it:
```ini
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/zolopacking?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
```
*(Replace `MONGODB_URI` with your actual MongoDB Atlas connection string or local MongoDB path `mongodb://localhost:27017/zolopacking`)*.

### 4. Database Seeding
To populate the database with default categories and mock products matching the frontend layout, run the database seeder script:
```bash
npm run seed
```

### 5. Running the Server
*   **Development Mode** (with automatic hot reloading on changes):
    ```bash
    npm run dev
    ```
*   **Production Mode**:
    ```bash
    npm start
    ```
The server will start running at `http://localhost:5000/`.

---

## Testing APIs
*   **API Documentation**: Comprehensive documentation listing all requests, payloads, headers, and responses is available in [api_documentation.md](file:///c:/Users/Admin/OneDrive/Desktop/package.web/backend/api_documentation.md).
*   **Postman Collection**: Import [postman_collection.json](file:///c:/Users/Admin/OneDrive/Desktop/package.web/backend/postman_collection.json) directly into Postman to instantly test all endpoints.

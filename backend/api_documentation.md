# Zolo Packing REST API Documentation

Base URL: `http://localhost:5000/api`

---

## Table of Contents
1. [Authentication](#1-authentication)
2. [User Profile & Addresses](#2-user-profile--addresses)
3. [Products & Categories](#3-products--categories)
4. [Shopping Cart](#4-shopping-cart)
5. [Wishlist](#5-wishlist)
6. [Orders & Tracking](#6-orders--tracking)
7. [Admin Panel Services](#7-admin-panel-services)

---

## 1. Authentication

### Register User
* **URL:** `/auth/register`
* **Method:** `POST`
* **Headers:** `Content-Type: application/json`
* **Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123",
  "role": "user"
}
```
* **Success Response (201 Created):**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "_id": "667a...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "token": "eyJhbG..."
  }
}
```

### Login User
* **URL:** `/auth/login`
* **Method:** `POST`
* **Body:**
```json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
```
* **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "_id": "667a...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "token": "eyJhbG..."
  }
}
```

### Logout User
* **URL:** `/auth/logout`
* **Method:** `POST`
* **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

### Forgot Password
* **URL:** `/auth/forgot-password`
* **Method:** `POST`
* **Body:**
```json
{
  "email": "john@example.com"
}
```
* **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Password reset link sent (simulated via backend logs)",
  "data": {
    "resetUrl": "http://localhost:5000/api/auth/reset-password/a78b..."
  }
}
```

### Reset Password
* **URL:** `/auth/reset-password/:resetToken`
* **Method:** `POST`
* **Body:**
```json
{
  "password": "newsecurepassword123"
}
```
* **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Password reset successfully"
}
```

---

## 2. User Profile & Addresses

### Get Profile
* **URL:** `/users/profile`
* **Method:** `GET`
* **Headers:** `Authorization: Bearer <token>`
* **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "User profile fetched successfully",
  "data": {
    "_id": "667a...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "addresses": []
  }
}
```

### Update Profile
* **URL:** `/users/profile`
* **Method:** `PUT`
* **Headers:** `Authorization: Bearer <token>`
* **Body:**
```json
{
  "name": "Johnathan Doe",
  "password": "newsecretpassword"
}
```
* **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "_id": "667a...",
    "name": "Johnathan Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

### Get Addresses
* **URL:** `/users/addresses`
* **Method:** `GET`
* **Headers:** `Authorization: Bearer <token>`
* **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Addresses fetched successfully",
  "data": [
    {
      "_id": "667b...",
      "name": "John Doe",
      "phone": "9582712626",
      "street": "123 Main St",
      "city": "Delhi",
      "state": "Delhi",
      "zipCode": "110001",
      "country": "India",
      "isDefault": true
    }
  ]
}
```

### Add Address
* **URL:** `/users/addresses`
* **Method:** `POST`
* **Headers:** `Authorization: Bearer <token>`
* **Body:**
```json
{
  "name": "John Doe Office",
  "phone": "9582712626",
  "street": "456 Corporate Towers",
  "city": "Mumbai",
  "state": "Maharashtra",
  "zipCode": "400001",
  "isDefault": false
}
```
* **Success Response (201 Created):**
```json
{
  "success": true,
  "message": "Address added successfully",
  "data": [ ...list of all addresses... ]
}
```

### Delete Address
* **URL:** `/users/addresses/:addressId`
* **Method:** `DELETE`
* **Headers:** `Authorization: Bearer <token>`
* **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Address deleted successfully",
  "data": [ ...remaining addresses... ]
}
```

---

## 3. Products & Categories

### Get All Products
* **URL:** `/products`
* **Method:** `GET`
* **Query Params:**
  - `search`: Search query string
  - `category`: Category slug
  - `subcategory`: Subcategory slug
  - `minPrice` / `maxPrice`: Price bounds
  - `sort`: `price-asc`, `price-desc`, `rating`, `bestseller`
  - `page`: Page number (default: 1)
  - `limit`: Items per page (default: 12)
* **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Products fetched successfully",
  "data": {
    "products": [ ... ],
    "pagination": {
      "totalItems": 24,
      "totalPages": 2,
      "currentPage": 1,
      "limit": 12
    }
  }
}
```

### Get Single Product
* **URL:** `/products/:id` or `/products/slug/:slug`
* **Method:** `GET`
* **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Product fetched successfully",
  "data": { ...product schema... }
}
```

---

## 4. Shopping Cart

### Get Cart
* **URL:** `/cart`
* **Method:** `GET`
* **Headers:** `Authorization: Bearer <token>`

### Add to Cart
* **URL:** `/cart`
* **Method:** `POST`
* **Headers:** `Authorization: Bearer <token>`
* **Body:**
```json
{
  "productId": "667c...",
  "color": "Natural Kraft",
  "size": "8×6×4\"",
  "material": "Corrugated E-flute",
  "quantity": 10
}
```

### Remove from Cart
* **URL:** `/cart/remove`
* **Method:** `POST`
* **Body:**
```json
{
  "productId": "667c...",
  "color": "Natural Kraft",
  "size": "8×6×4\"",
  "material": "Corrugated E-flute"
}
```

---

## 5. Wishlist

### Add to Wishlist
* **URL:** `/wishlist`
* **Method:** `POST`
* **Body:**
```json
{
  "productId": "667c..."
}
```

---

## 6. Orders & Tracking

### Create Order
* **URL:** `/orders`
* **Method:** `POST`
* **Headers:** `Authorization: Bearer <token>`
* **Body:**
```json
{
  "items": [
    {
      "productId": "667c...",
      "name": "Kraft Mailer Box",
      "image": "/images/kraft mailer box.png",
      "price": 105,
      "color": "Natural Kraft",
      "size": "8×6×4\"",
      "material": "Corrugated E-flute",
      "quantity": 100
    }
  ],
  "shippingAddress": {
    "name": "John Doe",
    "phone": "9582712626",
    "street": "123 Main St",
    "city": "Delhi",
    "state": "Delhi",
    "zipCode": "110001"
  },
  "totalAmount": 10500
}
```

### View Order Details & Tracking
* **URL:** `/orders/:id`
* **Method:** `GET`
* **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Order details fetched successfully",
  "data": {
    "_id": "667e...",
    "orderStatus": "Pending",
    "trackingHistory": [
      {
        "status": "Pending",
        "timestamp": "2026-06-24T10:00:00.000Z",
        "comment": "Order placed successfully and is pending confirmation."
      }
    ],
    "totalAmount": 10500,
    "paymentStatus": "Pending"
  }
}
```

---

## 7. Admin Panel Services

### Dashboard Statistics
* **URL:** `/admin/dashboard`
* **Method:** `GET`
* **Headers:** `Authorization: Bearer <admin_token>`
* **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Dashboard statistics fetched successfully",
  "data": {
    "totalUsers": 12,
    "totalOrders": 34,
    "totalProducts": 7,
    "totalRevenue": 245000,
    "monthlyStats": [ ... ],
    "latestOrders": [ ... ]
  }
}
```

### Update Order Status
* **URL:** `/admin/orders/:id/status`
* **Method:** `PUT`
* **Body:**
```json
{
  "status": "Confirmed",
  "comment": "Order verified by admin team."
}
```

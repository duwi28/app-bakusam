# API Endpoints Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication
All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## Authentication Endpoints

### POST /auth/register
Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "phone": "081234567890",
  "password": "password123",
  "full_name": "John Doe",
  "date_of_birth": "1990-01-01",
  "gender": "male"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "phone": "+6281234567890",
      "full_name": "John Doe",
      "role": "passenger",
      "is_verified": false
    }
  }
}
```

### POST /auth/login
Login with email and password.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "phone": "+6281234567890",
      "full_name": "John Doe",
      "role": "passenger",
      "is_verified": true
    },
    "token": "jwt_token_here"
  }
}
```

### POST /auth/verify-phone
Verify phone number with OTP.

**Request Body:**
```json
{
  "phone": "081234567890",
  "verification_code": "123456"
}
```

### POST /auth/forgot-password
Request password reset.

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

### POST /auth/reset-password
Reset password with token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "reset_token": "reset_token_here",
  "new_password": "newpassword123"
}
```

---

## Driver Endpoints

### POST /drivers/register
Register as a driver (requires authentication).

**Request Body:**
```json
{
  "license_number": "SIM123456789",
  "vehicle_type": "motorcycle",
  "vehicle_brand": "Honda",
  "vehicle_model": "Beat",
  "vehicle_year": 2020,
  "vehicle_color": "Red",
  "vehicle_plate": "B1234ABC",
  "bank_account": "1234567890",
  "bank_name": "BCA"
}
```

### POST /drivers/go-online
Set driver status to online.

**Response:**
```json
{
  "success": true,
  "message": "Driver is now online",
  "data": {
    "driver": {
      "id": "uuid",
      "is_online": true,
      "is_available": true
    }
  }
}
```

### POST /drivers/go-offline
Set driver status to offline.

### POST /drivers/update-location
Update driver's current location.

**Request Body:**
```json
{
  "location": {
    "lat": -6.200000,
    "lng": 106.816666
  }
}
```

### GET /drivers/orders
Get driver's orders with pagination.

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `status` (optional): Filter by status

### POST /drivers/orders/:id/accept
Accept an order.

### POST /drivers/orders/:id/start-ride
Start the ride (mark as picked up).

### POST /drivers/orders/:id/complete-ride
Complete the ride.

### POST /drivers/orders/:id/cancel
Cancel an order.

**Request Body:**
```json
{
  "reason": "Emergency situation"
}
```

### GET /drivers/earnings
Get driver earnings.

**Query Parameters:**
- `period` (optional): week, month, year (default: week)

**Response:**
```json
{
  "success": true,
  "message": "Earnings retrieved successfully",
  "data": {
    "earnings": {
      "total": 500000,
      "total_formatted": "Rp 500.000",
      "total_rides": 25,
      "period": "week",
      "orders": [...]
    }
  }
}
```

---

## Passenger Endpoints

### POST /passengers/orders
Create a new order.

**Request Body:**
```json
{
  "pickup_location": {
    "lat": -6.200000,
    "lng": 106.816666
  },
  "pickup_address": "Jl. Sudirman No. 1, Jakarta",
  "destination_location": {
    "lat": -6.175110,
    "lng": 106.865039
  },
  "destination_address": "Monas, Jakarta",
  "payment_method": "gopay",
  "notes": "Please be careful"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Order created successfully. Looking for nearby drivers...",
  "data": {
    "order": {
      "id": "uuid",
      "pickup_location": {...},
      "pickup_address": "Jl. Sudirman No. 1, Jakarta",
      "destination_location": {...},
      "destination_address": "Monas, Jakarta",
      "distance_km": 5.2,
      "estimated_duration_minutes": 15,
      "total_fare": 15000,
      "total_fare_formatted": "Rp 15.000",
      "payment_method": "gopay",
      "status": "pending",
      "created_at": "2023-12-01T10:00:00Z"
    },
    "nearby_drivers": 3
  }
}
```

### GET /passengers/orders
Get passenger's orders.

### GET /passengers/orders/:id
Get order details.

### POST /passengers/orders/:id/cancel
Cancel an order.

### POST /passengers/orders/:id/rate
Rate driver after completed ride.

**Request Body:**
```json
{
  "rating": 5,
  "comment": "Great driver, very professional"
}
```

### GET /passengers/nearby-drivers
Get nearby available drivers.

**Query Parameters:**
- `lat`: Latitude
- `lng`: Longitude
- `radius` (optional): Search radius in km (default: 5)

### GET /passengers/history
Get ride history.

---

## Order Endpoints

### GET /orders
Get all orders (admin) or user's orders.

### GET /orders/:id
Get order details.

### GET /orders/:id/tracking
Track order in real-time.

**Response:**
```json
{
  "success": true,
  "message": "Order tracking data retrieved successfully",
  "data": {
    "order": {
      "id": "uuid",
      "status": "accepted",
      "pickup_location": {...},
      "destination_location": {...},
      "estimated_time_remaining": 8,
      "passenger": {...},
      "driver": {...}
    },
    "location_updates": [...]
  }
}
```

---

## Payment Endpoints

### POST /payments/create
Create a payment for an order.

**Request Body:**
```json
{
  "order_id": "uuid",
  "amount": 15000,
  "payment_method": "gopay"
}
```

### GET /payments/:id
Get payment details.

### POST /payments/:id/verify
Verify payment status.

### POST /payments/:id/refund
Request payment refund.

**Request Body:**
```json
{
  "reason": "Driver cancelled the ride"
}
```

### GET /payments/history
Get payment history.

---

## Admin Endpoints

### GET /admin/dashboard
Get dashboard statistics.

**Response:**
```json
{
  "success": true,
  "message": "Dashboard statistics retrieved successfully",
  "data": {
    "stats": {
      "totals": {
        "users": 1500,
        "drivers": 200,
        "passengers": 1300,
        "orders": 5000,
        "earnings": 50000000,
        "earnings_formatted": "Rp 50.000.000"
      },
      "today": {
        "orders": 25,
        "earnings": 500000,
        "earnings_formatted": "Rp 500.000"
      },
      "pending": {
        "driver_verifications": 5,
        "support_tickets": 3
      }
    },
    "recent_orders": [...]
  }
}
```

### GET /admin/users
Get all users with pagination.

### GET /admin/drivers
Get all drivers.

### PUT /admin/drivers/:id/verify
Verify driver account.

**Request Body:**
```json
{
  "verification_status": "approved",
  "notes": "All documents verified"
}
```

### GET /admin/orders
Get all orders.

### GET /admin/payments
Get all payments.

### GET /admin/pricing-zones
Get pricing zones.

### POST /admin/pricing-zones
Create new pricing zone.

**Request Body:**
```json
{
  "name": "Jakarta Central",
  "base_fare": 5000,
  "per_km_rate": 2000,
  "per_minute_rate": 500,
  "minimum_fare": 8000
}
```

### GET /admin/support-tickets
Get support tickets.

### POST /admin/support-tickets/:id/reply
Reply to support ticket.

**Request Body:**
```json
{
  "message": "Thank you for contacting us. We will resolve this issue soon."
}
```

---

## Notification Endpoints

### GET /notifications
Get user notifications.

### GET /notifications/unread-count
Get unread notification count.

### PUT /notifications/:id/read
Mark notification as read.

### PUT /notifications/mark-all-read
Mark all notifications as read.

### DELETE /notifications/:id
Delete notification.

---

## WebSocket Events

### Connection
Connect to Socket.IO server:
```javascript
const socket = io('http://localhost:3000');
```

### Events

#### Join Room
```javascript
socket.emit('join', userId);
```

#### Location Updates
```javascript
socket.emit('location_update', {
  userId: 'user_id',
  location: { lat: -6.200000, lng: 106.816666 },
  userType: 'driver' // or 'passenger'
});
```

#### Order Status Updates
```javascript
socket.emit('order_status_update', {
  orderId: 'order_id',
  status: 'accepted',
  driverId: 'driver_id',
  passengerId: 'passenger_id'
});
```

#### Chat Messages
```javascript
socket.emit('chat_message', {
  orderId: 'order_id',
  message: 'I\'m on my way',
  senderId: 'sender_id',
  receiverId: 'receiver_id'
});
```

### Listeners

#### New Order (for drivers)
```javascript
socket.on('new_order', (data) => {
  console.log('New order:', data);
});
```

#### Order Status Update
```javascript
socket.on('order_status_update', (data) => {
  console.log('Order status updated:', data);
});
```

#### Driver Location Update
```javascript
socket.on('driver_location_update', (data) => {
  console.log('Driver location:', data);
});
```

#### Chat Message
```javascript
socket.on('chat_message', (data) => {
  console.log('New message:', data);
});
```

---

## Error Responses

All endpoints return errors in this format:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```

## Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## Rate Limiting

API endpoints are rate limited to 100 requests per 15 minutes per IP address.




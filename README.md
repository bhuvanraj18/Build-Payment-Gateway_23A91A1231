# Payment Gateway System

A robust, multi-method payment gateway solution featuring a RESTful API, a Merchant Dashboard, and a Hosted Checkout Page. This system supports both UPI and Card payments, complete with merchant authentication and order management.

## 🚀 Features

-   **Multi-Method Processing**: Support for UPI (VPA) and Credit/Debit Cards.
-   **Merchant Authentication**: Secure API access using API Keys and Secrets.
-   **Order Management**: Create and track orders with unique IDs.
-   **Hosted Checkout**: A ready-to-use checkout page for seamless integration.
-   **Merchant Dashboard**: React-based dashboard to view transaction history and analytics.
-   **Dockerized**: Fully containerized setup for easy deployment.
-   **PostgreSQL Persistence**: Reliable data storage with strict schema enforcement.

## 🏗 System Architecture

```mermaid
graph TD
    User[End User] -->|Browses| Checkout[Hosted Checkout Page\n(Port 3001)]
    Merchant[Merchant Admin] -->|Views| Dashboard[Merchant Dashboard\n(Port 3000)]
    
    Checkout -->|API Calls| API[Backend API\n(Port 8000)]
    Dashboard -->|API Calls| API
    
    API -->|Read/Write| DB[(PostgreSQL DB\n(Port 5432))]
    
    subgraph "Docker Network"
        Checkout
        Dashboard
        API
        DB
    end
```

## 🛠 Tech Stack

-   **Backend**: Node.js, Express.js
-   **Database**: PostgreSQL
-   **Frontend (Dashboard)**: React, Vite, TailwindCSS
-   **Checkout Page**: React, Vite
-   **Containerization**: Docker, Docker Compose

## 🏁 Quick Start

### Prerequisites

-   Docker and Docker Compose installed on your machine.

### Installation & Running

1.  **Clone the repository** (if you haven't already).
2.  **Start the services**:
    ```bash
    docker-compose up -d --build
    ```
3.  **Verify services are running**:
    ```bash
    docker ps
    ```

### Access Points

| Service | URL | Description |
| :--- | :--- | :--- |
| **Backend API** | `http://localhost:8000` | Core API for processing payments. |
| **Merchant Dashboard** | `http://localhost:3000` | Dashboard to view transactions. |
| **Checkout Page** | `http://localhost:3001` | Public checkout interface. |

## 🧪 Test Credentials

Use the following seeded credentials to test the system:

| Type | Value |
| :--- | :--- |
| **Merchant Name** | Test Merchant |
| **API Key** | `key_test_abc123` |
| **API Secret** | `secret_test_xyz789` |
| **Email** | `test@example.com` |

## 📚 API Reference

### Headers
All authenticated endpoints require the following headers:
-   `x-api-key`: `key_test_abc123`
-   `x-api-secret`: `secret_test_xyz789`

### Endpoints

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| **GET** | `/health` | Check API health status. | No |
| **POST** | `/api/v1/orders` | Create a new payment order. | Yes |
| **GET** | `/api/v1/orders/:orderId` | Get details of a specific order. | Yes |
| **POST** | `/api/v1/payments` | Process a payment (S2S). | Yes |
| **GET** | `/api/v1/payments/:paymentId` | Get payment status/details. | Yes |
| **GET** | `/api/v1/merchant/payments` | List all payments for the merchant. | Yes |

#### Example: Create Order
```bash
curl -X POST http://localhost:8000/api/v1/orders \
  -H "Content-Type: application/json" \
  -H "x-api-key: key_test_abc123" \
  -H "x-api-secret: secret_test_xyz789" \
  -d '{
    "amount": 50000,
    "currency": "INR",
    "receipt": "receipt_123"
  }'
```

## 💾 Database Schema

The system uses a relational database design for data integrity.

```mermaid
erDiagram
    MERCHANTS ||--o{ ORDERS : "creates"
    MERCHANTS ||--o{ PAYMENTS : "receives"
    ORDERS ||--o{ PAYMENTS : "contains"

    MERCHANTS {
        uuid id PK
        string name
        string api_key
        string api_secret
    }

    ORDERS {
        string id PK "order_..."
        uuid merchant_id FK
        integer amount
        string status
    }

    PAYMENTS {
        string id PK "pay_..."
        string order_id FK
        uuid merchant_id FK
        integer amount
        string method "upi/card"
        string status
    }
```

## 📂 Project Structure

```
├── backend/                # Node.js/Express API
│   ├── src/
│   │   ├── controllers/    # Request handlers
│   │   ├── middleware/     # Auth & validation
│   │   ├── routes/         # API route definitions
│   │   └── utils/          # Helper functions
│   ├── schema.sql          # Database schema & seed data
│   └── Dockerfile
├── frontend/               # Merchant Dashboard (React)
│   └── Dockerfile
├── checkout-page/          # Hosted Checkout Page (React)
│   └── Dockerfile
└── docker-compose.yml      # Container orchestration
```

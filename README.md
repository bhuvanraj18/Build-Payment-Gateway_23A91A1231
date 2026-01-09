# Payment Gateway

A multi-method payment gateway simulation supporting UPI and Card payments.

## Architecture

- **Backend**: Node.js/Express REST API (Port 8000)
- **Database**: PostgreSQL (Port 5432)
- **Dashboard**: React (Port 3000)
- **Checkout**: React (Port 3001)

## Setup

1. Ensure Docker and Docker Compose are installed.
2. Run the application:
   ```bash
   docker-compose up -d --build
   ```
3. Access the services:
   - **Dashboard**: [http://localhost:3000](http://localhost:3000)
   - **Checkout**: [http://localhost:3001/checkout](http://localhost:3001/checkout) (requires `?order_id=...`)
   - **API**: [http://localhost:8000](http://localhost:8000)

## API Documentation

- `POST /api/v1/orders`: Create order (Auth required).
- `POST /api/v1/payments`: Create payment (Auth required).
- `GET /health`: Health check.
- `GET /api/v1/test/merchant`: Get test merchant keys.

## Testing

Use the test merchant credentials:
- Email: `test@example.com`
- API Key: `key_test_abc123`
- API Secret: `secret_test_xyz789`

Login to the dashboard with the email above.

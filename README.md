# Stride — E-commerce Application Using Monolithic and Microservices Architectures

## Overview

Stride is a shoe e-commerce application developed to demonstrate two software architecture approaches: monolithic architecture and microservices architecture.

The application displays products and supports a checkout workflow using Cash on Delivery (COD).

## Technologies Used

- **Frontend:** React, Vite
- **Backend:** Node.js, Express.js
- **Database:** MySQL
- **API communication:** REST APIs
- **Microservices routing:** API Gateway with HTTP proxy middleware

## 1. Monolithic Architecture

The frontend communicates with a single Express backend. The backend handles product listing, order validation, inventory updates, and order creation using MySQL.

**Components:** React frontend, Express backend, MySQL database.

## 2. Microservices Architecture

The application separates responsibilities into independent Node.js services.

- **Frontend:** React application.
- **API Gateway:** Routes requests to the appropriate backend service.
- **Product Service:** Retrieves available products.
- **Order Service:** Validates and creates orders and updates stock.
- **Database:** MySQL database used by the services in this student prototype.

### Service Ports

| Component | Port |
|---|---:|
| Frontend | 5173 |
| API Gateway | 5000 |
| Product Service | 5001 |
| Order Service | 5002 |


## Running the Project

Install dependencies inside each component directory using `npm install`.

Start each backend component using `npm run dev`, and start the relevant React frontend using `npm run dev`.

Configure environment variables using the supplied `.env.example` files. Set the MySQL credentials to match your local database and ensure the required database schema is available before starting the application.

For the microservices version, start the Product Service, Order Service, API Gateway, and frontend in separate terminals.

## Notes

This is an academic demonstration of monolithic and microservices architecture. The microservices version separates application responsibilities into distinct services, while the services currently share the same MySQL database for simplicity.

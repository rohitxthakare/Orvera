# Orvera

## An AI-powered e-commerce platform for browsing and purchasing products, managing shopping carts, placing and tracking orders, and handling user accounts, along with AI-powered product summaries, automated product generation, and admin tools for managing products, users, orders, and user messages.

## View Live with Demo Accounts

* [View Live](https://orvera1-c.vercel.app/)

* Email: `user1@email.com`, `admin1@email.com`
* Password: `Pass@123`

## Table of Contents

* [Features](#features)
* [Tech Stack](#tech-stack)
* [Project Structure](#project-structure)
* [Installation](#installation)
* [Platform Workflow](#platform-workflow)
* [API Endpoints](#api-endpoints)
* [Screenshots](#screenshots)
* [Author](#author)

## Features

* Register and log in securely using JWT authentication and role-based access control.
* Browse, search, filter, and sort products by relevance or price. Explore latest collections, best sellers, and related products, rate products, and generate AI-powered product summaries.
* Add or remove products from the cart, proceed to checkout, and place orders.
* Track orders and view order history, payment status, and order status updates.
* Send messages to the admin through the contact form.
* View dashboard statistics, including total users, products, and orders, along with user messages.
* Add, view, edit, and delete products, or generate product details using AI.
* Manage users and orders, including updating order and payment statuses.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, TypeScript, Vite |
| State Management | Redux Toolkit |
| UI Styling | Tailwind CSS |
| Backend | Node.js, Express.js, TypeScript |
| Database | MongoDB |
| Authentication | JWT, bcryptjs |
| AI Features | AI API |
| API Communication | REST APIs, Axios |
| Routing | React Router |
| Image Management | Cloudinary |
| Deployment | Vercel |

## Project Structure

```text
Orvera/
│
├── client/
│   ├── public/
│   │   └── favicon.ico
│   │
│   ├── src/
│   │   ├── assets/
│   │   │   ├── dropdown_icon.png
│   │   │   ├── exchange_icon.png
│   │   │   ├── hero_img.jpg
│   │   │   ├── menu_icon.png
│   │   │   ├── quality_icon.png
│   │   │   ├── search_icon.png
│   │   │   └── support_img.png
│   │   │
│   │   ├── components/
│   │   │   ├── CartTotal.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── Hero.tsx
│   │   │   ├── Navbar.tsx
│   │   │   ├── OurPolicy.tsx
│   │   │   └── ProductItem.tsx
│   │   │
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   │   ├── Dashboard.tsx
│   │   │   │   ├── Orders.tsx
│   │   │   │   ├── Products.tsx
│   │   │   │   └── Users.tsx
│   │   │   │
│   │   │   ├── auth/
│   │   │   │   ├── Login.tsx
│   │   │   │   ├── ProfilePage.tsx
│   │   │   │   └── Register.tsx
│   │   │   │
│   │   │   ├── cart/
│   │   │   │   ├── Cart.tsx
│   │   │   │   └── PlaceOrder.tsx
│   │   │   │
│   │   │   ├── collection/
│   │   │   │   └── Collection.tsx
│   │   │   │
│   │   │   ├── home/
│   │   │   │   ├── BestSeller.tsx
│   │   │   │   ├── Contact.tsx
│   │   │   │   ├── Home.tsx
│   │   │   │   └── LatestCollection.tsx
│   │   │   │
│   │   │   ├── orders/
│   │   │   │   └── Orders.tsx
│   │   │   │
│   │   │   └── product/
│   │   │       ├── Product.tsx
│   │   │       └── RelatedProducts.tsx
│   │   │
│   │   ├── redux/
│   │   │   ├── authSlice.ts
│   │   │   ├── cartSlice.ts
│   │   │   ├── hooks.ts
│   │   │   ├── orderSlice.ts
│   │   │   ├── productSlice.ts
│   │   │   ├── searchSlice.ts
│   │   │   └── store.ts
│   │   │
│   │   ├── App.tsx
│   │   ├── index.css
│   │   ├── main.tsx
│   │   └── vite-env.d.ts
│   │
│   ├── .env
│   ├── .gitignore
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── tsconfig.app.json
│   ├── tsconfig.json
│   ├── tsconfig.node.json
│   └── vite.config.ts
│
├── screenshots/
│
├── server/
│   ├── config/
│   │   ├── cloudinary.ts
│   │   └── mongodb.ts
│   │
│   ├── controllers/
│   │   ├── assistantController.ts
│   │   ├── cartController.ts
│   │   ├── contactController.ts
│   │   ├── orderController.ts
│   │   ├── productController.ts
│   │   └── userController.ts
│   │
│   ├── middleware/
│   │   ├── adminAuth.ts
│   │   ├── auth.ts
│   │   └── multer.ts
│   │
│   ├── models/
│   │   ├── AiLimit.ts
│   │   ├── contactModel.ts
│   │   ├── orderModel.ts
│   │   ├── productModel.ts
│   │   └── userModel.ts
│   │
│   ├── routes/
│   │   ├── assistantRoute.ts
│   │   ├── cartRoute.ts
│   │   ├── contactRoute.ts
│   │   ├── orderRoute.ts
│   │   ├── productRoute.ts
│   │   └── userRoute.ts
│   │
│   ├── types/
│   │   └── express.d.ts
│   │
│   ├── .env
│   ├── .gitignore
│   ├── nodemon.json
│   ├── package.json
│   ├── package-lock.json
│   ├── server.ts
│   └── tsconfig.json
│
└── README.md
```

## Installation

### Prerequisites

Make sure Node.js 18+, Git, MongoDB, and Cloudinary are available. A Groq API key is required for AI-powered features.

### Clone the Project

```bash
git clone https://github.com/rohitxthakare/Orvera.git
cd Orvera
```

### Server Setup

```bash
cd server
npm install
```

Create a `.env`:

```env
PORT=5000
MONGODB_URI=your_mongodb_uri_with_db_name_and_options
CLIENT_URL=http://localhost:5173
NODE_ENV=development
JWT_SECRET=your_jwt_secret
CLOUDINARY_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_SECRET_KEY=your_cloudinary_api_secret
GROQ_API_KEY=your_groq_api_key
```

Run the server:

```bash
npm run dev
```

### Client Setup

```bash
cd client
npm install
```

Create a `.env`:

```env
VITE_BACKEND_URL=http://localhost:5000
```

Run the client:

```bash
npm run dev
```

## Platform Workflow

```text
    Login
      ├── User
      │    ├── Home and Contact Admin
      │    ├── Collection
      │    ├── Cart and Checkout
      │    ├── Orders
      │    └── Profile
      │
      └── Admin
           ├── Dashboard
           ├── Manage Products
           ├── Manage Orders
           └── Manage Users
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/user/register | Register a new user. |
| POST | /api/user/login | Log in a user. |
| PUT | /api/user/address | Update the authenticated user's delivery address. |
| GET | /api/user/admin/summary | Get dashboard statistics, including total users, products, and orders. |
| GET | /api/user/all | Get all registered users (Admin). |
| PUT | /api/user/block | Block or unblock a user (Admin). |
| GET | /api/product/list | Get all available products. |
| POST | /api/product/single | Get details of a single product. |
| POST | /api/product/add | Add a new product (Admin). |
| POST | /api/product/update | Update an existing product (Admin). |
| POST | /api/product/remove | Remove a product (Admin). |
| POST | /api/product/rate | Submit a product rating. |
| POST | /api/cart/get | Get the authenticated user's cart. |
| POST | /api/cart/add | Add a product to the cart. |
| POST | /api/cart/update | Update the cart quantity. |
| POST | /api/order/place | Place a new order. |
| POST | /api/order/userorders | Get the authenticated user's orders. |
| POST | /api/order/list | Get all orders (Admin). |
| POST | /api/order/status | Update an order's status (Admin). |
| POST | /api/order/payment-status | Update an order's payment status (Admin). |
| POST | /api/contact | Send a message to the admin. |
| GET | /api/contact/admin | Get all user messages (Admin). |
| POST | /api/assistant/summarize | Generate an AI-powered product summary. |
| POST | /api/assistant/generate | Generate product details using AI (Admin). |

## Screenshots

### Login
![loginPage1](screenshots/loginPage1.png)

### Home
![homePage1](screenshots/homePage1.png)
![homePage2](screenshots/homePage2.png)
![homePage3](screenshots/homePage3.png)
![homePage4](screenshots/homePage4.png)

### Collection
![collectionPage1](screenshots/collectionPage1.png)
![collectionPage2](screenshots/collectionPage2.png)

### Dashboard
![dashboardPage1.png](screenshots/dashboardPage1.png)
![dashboardPage2.png](screenshots/dashboardPage2.png)

### Products
![productsPage1.png](screenshots/productsPage1.png)
![productsPage2.png](screenshots/productsPage2.png)

## Author

**Rohit Thakare**
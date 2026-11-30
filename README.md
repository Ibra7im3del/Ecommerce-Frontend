# 🛒 E-Store — Frontend

A responsive e-commerce web app built with **React**. It consumes the [E-Store REST API](https://github.com/Ibra7im3del/Ecommerce-Backend) (ASP.NET Core) and supports authentication, a shopping cart, and online payment.

🔗 **Live demo:** https://e-store-psi-five.vercel.app
🔗 **Backend repo:** https://github.com/Ibra7im3del/Ecommerce-Backend

## 📸 Screenshots

| Home | Cart | Checkout |
|------|------|----------|
| ![Home](screenshots/home.png) | ![Cart](screenshots/cart.png) | ![Checkout](screenshots/checkout.png) |

## ✨ Features

- Browse and view products
- User registration and login (JWT authentication)
- Shopping cart
- Checkout with cash on delivery or online card payment (Paymob)
- Admin features protected by role-based authorization
- Responsive design

## 🛠️ Tech Stack

- React + Vite
- JavaScript
- REST API integration
- Deployed on Vercel

## 🚀 Getting Started

```bash
# 1. Clone the repo
git clone https://github.com/Ibra7im3del/Ecommerce-Frontend.git
cd Ecommerce-Frontend

# 2. Install dependencies
npm install

# 3. Create a .env file in the project root
VITE_API_URL=https://estoree.runasp.net

# 4. Run the dev server
npm run dev
```

To use a local backend, set `VITE_API_URL` to your local API address (for example `https://localhost:7000`).

## 📁 Project Structure

```
src/
├── components/
├── pages/
├── services/   # API calls
└── ...
```

## 👤 Author

**Ibrahim Adel** — Full-Stack .NET Developer
[GitHub](https://github.com/Ibra7im3del) · [LinkedIn](https://linkedin.com/in/ibra7imadel)

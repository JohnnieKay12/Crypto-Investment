# Crypto Investment Platform

A complete, production-ready crypto investment platform built with the MERN stack (MongoDB, Express, React, Node.js).

![Platform Preview](https://via.placeholder.com/800x400/1e3a8a/ffffff?text=Crypto+Investment+Platform)

## Features

### Core Features
- **User Authentication**: JWT-based auth with role-based access control
- **Investment Plans**: Multiple plans with different ROI and durations
- **Daily Profit Calculation**: Automated profit distribution via cron jobs
- **Deposit System**: Crypto deposit requests with admin approval
- **Withdrawal System**: Secure withdrawal requests with fee calculation
- **Referral System**: Multi-level referral commissions
- **Admin Dashboard**: Complete platform management

### Security Features
- Password hashing with bcrypt
- JWT token authentication
- Rate limiting
- Input validation
- Role-based access control
- Account lockout protection

## Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT
- **Security**: Helmet, CORS, Rate Limiting
- **Cron Jobs**: node-cron for profit calculation

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State Management**: React Context API
- **HTTP Client**: Axios
- **Notifications**: React Hot Toast

## Quick Start

### Prerequisites
- Node.js (v16+)
- MongoDB (local or Atlas)

### 1. Clone and Setup

```bash
cd crypto-investment-platform
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your MongoDB URI and settings

# Seed database
npm run seed

# Start server
npm run dev
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your API URL

# Start development server
npm run dev
```

### 4. Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000/api
- **Admin Panel**: Login with admin credentials

## Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@cryptoplatform.com | admin123 |
| User | john@example.com | user123 |

## Project Structure

```
crypto-investment-platform/
├── backend/                 # Node.js + Express API
│   ├── config/             # Database config
│   ├── controllers/        # Route controllers
│   ├── middleware/         # Auth, validation, error handling
│   ├── models/             # MongoDB schemas
│   ├── routes/             # API routes
│   ├── utils/              # Utilities (profit calculator, seed)
│   ├── server.js           # Entry point
│   └── package.json
│
└── frontend/               # React + Vite SPA
    ├── src/
    │   ├── components/     # Reusable components
    │   ├── context/        # React context
    │   ├── pages/          # Page components
    │   ├── services/       # API services
    │   └── styles/         # Global styles
    ├── index.html
    └── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/password` - Update password

### Users
- `GET /api/users/dashboard` - Get dashboard data
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `GET /api/users/investments` - Get user investments

### Investments
- `GET /api/investments/plans` - Get all plans
- `POST /api/investments` - Create investment
- `GET /api/investments` - Get user investments

### Transactions
- `POST /api/transactions/deposit` - Create deposit
- `POST /api/transactions/withdrawal` - Create withdrawal
- `GET /api/transactions` - Get transactions

### Admin
- `GET /api/admin/dashboard` - Admin dashboard stats
- `GET /api/admin/users` - Get all users
- `POST /api/admin/plans` - Create plan
- `GET /api/admin/transactions` - Get all transactions
- `PUT /api/admin/transactions/:id/status` - Update transaction status

## Environment Variables

### Backend (.env)
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/crypto_investment_platform
JWT_SECRET=your_jwt_secret
ADMIN_EMAIL=admin@cryptoplatform.com
ADMIN_PASSWORD=admin123
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
```

## Investment Plans

| Plan | Min Amount | Max Amount | Daily Profit | Duration |
|------|------------|------------|--------------|----------|
| Starter | $50 | $999 | 1.5% | 30 days |
| Basic | $1,000 | $4,999 | 2.0% | 45 days |
| Premium | $5,000 | $19,999 | 2.5% | 60 days |
| Enterprise | $20,000 | $100,000 | 3.5% | 90 days |

## Screenshots

### User Dashboard
![Dashboard](https://via.placeholder.com/600x300/0f172a/3b82f6?text=User+Dashboard)

### Investment Plans
![Plans](https://via.placeholder.com/600x300/0f172a/8b5cf6?text=Investment+Plans)

### Admin Panel
![Admin](https://via.placeholder.com/600x300/0f172a/22c55e?text=Admin+Panel)

## Deployment

### Backend Deployment (e.g., Railway, Render, Heroku)

1. Set environment variables in hosting platform
2. Connect MongoDB Atlas
3. Deploy from GitHub repository

### Frontend Deployment (e.g., Vercel, Netlify)

1. Build the project: `npm run build`
2. Deploy `dist` folder
3. Set environment variables

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License - feel free to use for personal or commercial projects.

## Support

For support, email support@cryptoplatform.com or create an issue.

---

**Disclaimer**: This is a demo project for educational purposes. Use at your own risk.
# Crypto-Investment

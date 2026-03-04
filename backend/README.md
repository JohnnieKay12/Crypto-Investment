# Crypto Investment Platform - Backend

A production-ready Node.js/Express backend for a crypto investment platform with MongoDB database.

## Features

- **Authentication & Authorization**
  - JWT-based authentication
  - Role-based access control (User, Admin, Superadmin)
  - Password hashing with bcrypt
  - Email verification
  - Password reset functionality

- **User Management**
  - User registration and login
  - Profile management
  - Wallet address management
  - Referral system with commission tracking
  - Notification system

- **Investment System**
  - Multiple investment plans
  - Daily profit calculation
  - Investment tracking and progress
  - Early withdrawal with penalties
  - Profit reinvestment

- **Transaction Management**
  - Deposit requests with crypto support
  - Withdrawal requests with fee calculation
  - Transaction history
  - Pending transaction approval workflow

- **Admin Dashboard**
  - User management
  - Investment plan management
  - Transaction approval/rejection
  - Platform statistics and analytics
  - Settings management

- **Security Features**
  - Rate limiting
  - Helmet security headers
  - CORS configuration
  - Account lockout after failed attempts
  - Input validation

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT (JSON Web Tokens)
- **Security:** bcryptjs, helmet, express-rate-limit
- **Validation:** express-validator
- **Cron Jobs:** node-cron (for profit calculation)

## Installation

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or cloud instance like MongoDB Atlas)

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Environment Configuration

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit the `.env` file with your configuration:

```env
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:5173

# Database
MONGODB_URI=mongodb://localhost:27017/crypto_investment_platform

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=30d
JWT_COOKIE_EXPIRE=30

# Admin Credentials
ADMIN_EMAIL=admin@cryptoplatform.com
ADMIN_PASSWORD=your_secure_admin_password

# Crypto Wallet Addresses
BTC_WALLET=your_bitcoin_wallet_address
ETH_WALLET=your_ethereum_wallet_address
USDT_WALLET=your_usdt_wallet_address

# Profit Calculation (hours)
PROFIT_CALCULATION_INTERVAL=24
```

### Step 3: Seed Database

```bash
npm run seed
```

This will create:
- Default admin user
- Sample investment plans
- Platform settings
- Demo users (optional)

### Step 4: Start the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:5000`

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/logout` | Logout user |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/password` | Update password |
| POST | `/api/auth/forgot-password` | Request password reset |
| PUT | `/api/auth/reset-password/:token` | Reset password |
| GET | `/api/auth/verify-email/:token` | Verify email |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/profile` | Get user profile |
| PUT | `/api/users/profile` | Update profile |
| PUT | `/api/users/wallet` | Update wallet addresses |
| GET | `/api/users/dashboard` | Get dashboard data |
| GET | `/api/users/notifications` | Get notifications |
| GET | `/api/users/referrals` | Get referral info |
| GET | `/api/users/statistics` | Get user statistics |

### Investments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/investments/plans` | Get all investment plans |
| GET | `/api/investments/plans/:id` | Get single plan |
| POST | `/api/investments` | Create investment |
| GET | `/api/investments` | Get user's investments |
| GET | `/api/investments/:id` | Get single investment |
| POST | `/api/investments/:id/withdraw` | Withdraw investment |
| POST | `/api/investments/:id/reinvest` | Reinvest profits |

### Transactions
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/transactions/deposit` | Create deposit |
| POST | `/api/transactions/withdrawal` | Create withdrawal |
| GET | `/api/transactions` | Get transactions |
| GET | `/api/transactions/:id` | Get single transaction |
| PUT | `/api/transactions/:id/cancel` | Cancel transaction |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/dashboard` | Get admin dashboard |
| GET | `/api/admin/users` | Get all users |
| GET | `/api/admin/users/:id` | Get single user |
| PUT | `/api/admin/users/:id` | Update user |
| DELETE | `/api/admin/users/:id` | Delete user |
| POST | `/api/admin/plans` | Create plan |
| GET | `/api/admin/plans` | Get all plans |
| PUT | `/api/admin/plans/:id` | Update plan |
| DELETE | `/api/admin/plans/:id` | Delete plan |
| GET | `/api/admin/transactions` | Get all transactions |
| PUT | `/api/admin/transactions/:id/status` | Update transaction status |
| GET | `/api/admin/investments` | Get all investments |
| GET | `/api/admin/settings` | Get settings |
| PUT | `/api/admin/settings` | Update settings |

## Default Credentials

After running `npm run seed`:

**Admin User:**
- Email: `admin@cryptoplatform.com`
- Password: `admin123` (or your ADMIN_PASSWORD from .env)

**Demo Users:**
- Email: `john@example.com` / Password: `user123`
- Email: `jane@example.com` / Password: `user123`
- Email: `mike@example.com` / Password: `user123`

## Folder Structure

```
backend/
├── config/
│   └── database.js          # MongoDB connection
├── controllers/
│   ├── authController.js    # Authentication logic
│   ├── userController.js    # User management
│   ├── investmentController.js  # Investment logic
│   ├── transactionController.js # Transaction logic
│   └── adminController.js   # Admin operations
├── middleware/
│   ├── authMiddleware.js    # JWT & role verification
│   ├── errorMiddleware.js   # Error handling
│   └── validationMiddleware.js  # Input validation
├── models/
│   ├── User.js              # User schema
│   ├── Investment.js        # Investment schema
│   ├── Transaction.js       # Transaction schema
│   ├── InvestmentPlan.js    # Investment plan schema
│   └── Settings.js          # Platform settings schema
├── routes/
│   ├── authRoutes.js        # Auth routes
│   ├── userRoutes.js        # User routes
│   ├── investmentRoutes.js  # Investment routes
│   ├── transactionRoutes.js # Transaction routes
│   └── adminRoutes.js       # Admin routes
├── utils/
│   ├── profitCalculator.js  # Profit calculation logic
│   └── seedData.js          # Database seeding
├── .env.example             # Environment variables template
├── package.json             # Dependencies
├── server.js                # Main entry point
└── README.md                # This file
```

## Profit Calculation

The system automatically calculates daily profits for all active investments using a cron job. By default, it runs every 24 hours at midnight.

To manually trigger profit calculation, you can:
1. Restart the server
2. Create an admin endpoint to trigger it
3. Modify the cron schedule in `utils/profitCalculator.js`

## Security Considerations

1. **Change default credentials** in production
2. **Use strong JWT_SECRET** (at least 32 characters)
3. **Enable HTTPS** in production
4. **Set up proper CORS** for your frontend domain
5. **Use environment variables** for sensitive data
6. **Regularly update dependencies**

## License

MIT

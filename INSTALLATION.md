# Installation Guide

Complete step-by-step installation guide for the Crypto Investment Platform.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Backend Installation](#backend-installation)
3. [Frontend Installation](#frontend-installation)
4. [Database Setup](#database-setup)
5. [Running the Application](#running-the-application)
6. [Production Deployment](#production-deployment)

---

## Prerequisites

### Required Software
- **Node.js** (v16.0.0 or higher) - [Download](https://nodejs.org/)
- **MongoDB** (v5.0 or higher) - [Download](https://www.mongodb.com/try/download/community)
- **Git** - [Download](https://git-scm.com/)

### Optional (Recommended)
- **MongoDB Compass** - GUI for MongoDB
- **VS Code** - Code editor
- **Postman** - API testing

Verify installations:
```bash
node --version    # Should show v16+ 
npm --version     # Should show 8+
mongod --version  # Should show 5.0+
```

---

## Backend Installation

### Step 1: Navigate to Backend Directory
```bash
cd crypto-investment-platform/backend
```

### Step 2: Install Dependencies
```bash
npm install
```

This will install all required packages:
- express - Web framework
- mongoose - MongoDB ODM
- bcryptjs - Password hashing
- jsonwebtoken - JWT authentication
- cors - Cross-origin requests
- helmet - Security headers
- express-rate-limit - Rate limiting
- express-validator - Input validation
- node-cron - Cron jobs
- dotenv - Environment variables

### Step 3: Configure Environment Variables
```bash
cp .env.example .env
```

Edit `.env` file with your settings:

```env
# Server Configuration
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:5173

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/crypto_investment_platform

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_min_32_chars
JWT_EXPIRE=30d
JWT_COOKIE_EXPIRE=30

# Admin Configuration
ADMIN_EMAIL=admin@cryptoplatform.com
ADMIN_PASSWORD=your_secure_admin_password

# Crypto Wallet Addresses (For deposits)
BTC_WALLET=your_bitcoin_wallet_address_here
ETH_WALLET=your_ethereum_wallet_address_here
USDT_WALLET=your_usdt_wallet_address_here

# Profit Calculation Interval (hours)
PROFIT_CALCULATION_INTERVAL=24
```

**Important**: 
- Change `JWT_SECRET` to a long random string in production
- Use strong admin password
- Add real crypto wallet addresses for production

### Step 4: Setup MongoDB

#### Option A: Local MongoDB
1. Start MongoDB service:
```bash
# Windows
net start MongoDB

# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

2. Verify connection:
```bash
mongosh
```

#### Option B: MongoDB Atlas (Cloud)
1. Create account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster
3. Get connection string
4. Update `MONGODB_URI` in `.env`:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/crypto_investment_platform
```

### Step 5: Seed Database
```bash
npm run seed
```

This creates:
- Default admin user
- 4 investment plans (Starter, Basic, Premium, Enterprise)
- Default platform settings
- Demo users (optional)

### Step 6: Start Backend Server

**Development mode** (with auto-reload):
```bash
npm run dev
```

**Production mode**:
```bash
npm start
```

Server will start on `http://localhost:5000`

Verify it's working:
```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## Frontend Installation

### Step 1: Navigate to Frontend Directory
```bash
cd crypto-investment-platform/frontend
```

### Step 2: Install Dependencies
```bash
npm install
```

This will install:
- react & react-dom - UI library
- react-router-dom - Routing
- axios - HTTP client
- tailwindcss - Styling
- react-hot-toast - Notifications
- react-icons - Icons
- recharts - Charts

### Step 3: Configure Environment Variables
```bash
cp .env.example .env
```

Edit `.env` file:
```env
VITE_API_URL=http://localhost:5000/api
```

For production:
```env
VITE_API_URL=https://your-api-domain.com/api
```

### Step 4: Start Development Server
```bash
npm run dev
```

The app will start on `http://localhost:5173`

### Step 5: Build for Production
```bash
npm run build
```

This creates a `dist` folder with optimized files.

---

## Database Setup

### Default Data Created by Seed

**Admin User:**
- Email: admin@cryptoplatform.com
- Password: (from .env ADMIN_PASSWORD or default "admin123")
- Role: superadmin

**Investment Plans:**

| Plan | Min | Max | Daily ROI | Duration |
|------|-----|-----|-----------|----------|
| Starter | $50 | $999 | 1.5% | 30 days |
| Basic | $1,000 | $4,999 | 2.0% | 45 days |
| Premium | $5,000 | $19,999 | 2.5% | 60 days |
| Enterprise | $20,000 | $100,000 | 3.5% | 90 days |

**Demo Users:**
- john@example.com / user123
- jane@example.com / user123
- mike@example.com / user123

### Manual Database Operations

**Reset database:**
```bash
# In MongoDB shell
use crypto_investment_platform
db.dropDatabase()
```

Then re-run seed:
```bash
npm run seed
```

**View data in MongoDB Compass:**
1. Open MongoDB Compass
2. Connect to your MongoDB instance
3. Browse `crypto_investment_platform` database

---

## Running the Application

### Development Mode

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

**Access the app:**
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

### Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@cryptoplatform.com | admin123 (or your ADMIN_PASSWORD) |
| User | john@example.com | user123 |

---

## Production Deployment

### Backend Deployment

#### 1. Environment Variables
Update `.env` for production:
```env
NODE_ENV=production
PORT=5000
FRONTEND_URL=https://your-frontend-domain.com
MONGODB_URI=your_production_mongodb_uri
JWT_SECRET=very_long_random_string_min_64_chars
```

#### 2. Deploy to Railway (Recommended)
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize project
railway init

# Deploy
railway up
```

#### 3. Deploy to Render
1. Connect GitHub repo to Render
2. Create Web Service
3. Set environment variables
4. Deploy

#### 4. Deploy to VPS (DigitalOcean, AWS, etc.)
```bash
# Clone repository
git clone <your-repo>
cd crypto-investment-platform/backend

# Install PM2
npm install -g pm2

# Start with PM2
pm2 start server.js --name "crypto-backend"
pm2 save
pm2 startup
```

### Frontend Deployment

#### 1. Build
```bash
cd frontend
npm run build
```

#### 2. Deploy to Vercel
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

#### 3. Deploy to Netlify
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy --prod --dir=dist
```

#### 4. Deploy to Static Hosting
Upload `dist` folder contents to:
- GitHub Pages
- Firebase Hosting
- AWS S3 + CloudFront
- Any static hosting

---

## Troubleshooting

### Backend Issues

**Port already in use:**
```bash
# Find process using port 5000
lsof -i :5000

# Kill process
kill -9 <PID>

# Or use different port in .env
PORT=5001
```

**MongoDB connection error:**
- Check MongoDB is running: `sudo systemctl status mongod`
- Verify connection string in `.env`
- Check firewall settings

**JWT errors:**
- Ensure JWT_SECRET is set
- Minimum 32 characters recommended

### Frontend Issues

**CORS errors:**
- Update FRONTEND_URL in backend .env
- Ensure URLs match exactly

**API not found:**
- Check VITE_API_URL in frontend .env
- Verify backend is running
- Check for trailing slashes

**Build errors:**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

---

## Security Checklist

Before going to production:

- [ ] Change default admin password
- [ ] Set strong JWT_SECRET (64+ random characters)
- [ ] Use HTTPS only
- [ ] Enable MongoDB authentication
- [ ] Set up rate limiting
- [ ] Configure CORS properly
- [ ] Add real crypto wallet addresses
- [ ] Set up monitoring/logging
- [ ] Enable 2FA for admin accounts
- [ ] Regular security updates

---

## Support

For issues and questions:
1. Check this guide
2. Review README.md files
3. Check backend/frontend logs
4. Create an issue on GitHub

---

**Happy Investing! 🚀**

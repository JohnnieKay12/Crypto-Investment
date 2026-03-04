# Crypto Investment Platform - Frontend

A modern React + Vite frontend for the Crypto Investment Platform.

## Features

- **Modern UI/UX**: Dark theme with gradient accents
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Authentication**: Login, Register, Forgot/Reset Password
- **User Dashboard**: Portfolio overview, investments, transactions
- **Investment System**: Browse plans, create investments, track progress
- **Deposit/Withdrawal**: Full crypto deposit/withdrawal workflow
- **Admin Panel**: User management, plan management, transaction approval
- **Real-time Updates**: Notification system, profit tracking

## Tech Stack

- **Framework**: React 18
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State Management**: React Context API
- **HTTP Client**: Axios
- **Icons**: React Icons
- **Notifications**: React Hot Toast
- **Charts**: Recharts

## Installation

### Prerequisites

- Node.js (v16 or higher)
- Backend server running (see backend README)

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Environment Configuration

Create a `.env` file in the root directory:

```env
VITE_API_URL=http://localhost:5000/api
```

### Step 3: Start Development Server

```bash
npm run dev
```

The app will start on `http://localhost:5173`

### Step 4: Build for Production

```bash
npm run build
```

## Project Structure

```
frontend/
├── public/                    # Static assets
├── src/
│   ├── components/
│   │   ├── common/           # Reusable components
│   │   │   ├── AdminHeader.jsx
│   │   │   ├── AdminRoute.jsx
│   │   │   ├── AdminSidebar.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── Loading.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── Sidebar.jsx
│   │   └── layouts/          # Layout components
│   │       ├── AdminLayout.jsx
│   │       ├── AuthLayout.jsx
│   │       └── MainLayout.jsx
│   ├── context/
│   │   └── AuthContext.jsx   # Authentication context
│   ├── pages/
│   │   ├── auth/             # Auth pages
│   │   │   ├── ForgotPassword.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   └── ResetPassword.jsx
│   │   ├── user/             # User pages
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Deposit.jsx
│   │   │   ├── InvestmentDetail.jsx
│   │   │   ├── Investments.jsx
│   │   │   ├── InvestmentPlans.jsx
│   │   │   ├── Notifications.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── Referrals.jsx
│   │   │   ├── Transactions.jsx
│   │   │   └── Withdraw.jsx
│   │   └── admin/            # Admin pages
│   │       ├── Dashboard.jsx
│   │       ├── Investments.jsx
│   │       ├── Plans.jsx
│   │       ├── Settings.jsx
│   │       ├── Transactions.jsx
│   │       ├── UserDetail.jsx
│   │       └── Users.jsx
│   ├── services/
│   │   └── api.js            # API service
│   ├── styles/
│   │   └── index.css         # Global styles
│   ├── App.jsx               # Main app component
│   └── main.jsx              # Entry point
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
└── README.md
```

## Default Credentials

**Admin:**
- Email: `admin@cryptoplatform.com`
- Password: `admin123`

**Demo User:**
- Email: `john@example.com`
- Password: `user123`

## Features Overview

### User Features
- View dashboard with portfolio overview
- Browse and invest in investment plans
- Track investment progress
- Deposit funds via cryptocurrency
- Request withdrawals
- View transaction history
- Manage profile and wallet addresses
- Referral program
- Notification center

### Admin Features
- Dashboard with platform statistics
- User management (view, edit, delete, update balance)
- Investment plan management (create, edit, delete)
- Transaction approval/rejection
- Investment monitoring
- Platform settings configuration

## API Integration

The frontend communicates with the backend through RESTful APIs defined in `src/services/api.js`.

All API calls include JWT authentication token automatically.

## Customization

### Colors
Edit `tailwind.config.js` to customize the color scheme:

```javascript
colors: {
  primary: { ... },
  secondary: { ... },
  success: { ... },
  // ...
}
```

### Theme
Edit `src/styles/index.css` for global style changes.

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT

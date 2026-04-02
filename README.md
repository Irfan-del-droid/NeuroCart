# 🧠 NeuroCart — AI Decision Fatigue Engine

> **Stop cart abandonment before it happens.**  
> NeuroCart detects decision fatigue in real-time using behavioral AI, then automatically adapts your store's UI to convert browsers into buyers.

---

## 📋 Table of Contents

- [What It Does](#-what-it-does)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Quick Start](#-quick-start)
- [Available Routes](#-available-routes)
- [API Endpoints](#-api-endpoints)
- [How the AI Works](#-how-the-ai-works)
- [Environment Variables](#-environment-variables)

---

## ✨ What It Does

| Feature | Description |
|---|---|
| **Real-Time Behavioral Tracking** | A lightweight SDK tracks scroll speed, hover duration, filter changes, cart volatility, and search patterns — all batched and sent in the background. |
| **Fatigue Scoring (0–100)** | The backend AI engine normalizes 8 behavioral signals into a composite fatigue score, classifying users into `none`, `low`, `moderate`, `high`, or `critical` fatigue levels. |
| **Cognitive Load Analysis** | Measures information overload beyond just time-on-page, including option density and choice complexity. |
| **Adaptive UI** | When fatigue is high, the shop automatically: hides the sidebar filters, highlights Top 3 AI-recommended products, and triggers a recommendation popup. |
| **AI Recommendations** | A hybrid recommendation engine (content-based + popularity) adjusts its weighting based on the user's real-time fatigue level — simpler picks for tired shoppers. |
| **Analytics Dashboard** | Authenticated merchants see fatigue distribution, session timelines, conversion lift, and product performance charts powered by Recharts. |
| **Multi-Tenant SaaS** | Full tenant isolation, API key management, and per-plan usage tracking. |

---

## 🛠 Tech Stack

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB + Mongoose
- **Auth:** JWT + bcrypt
- **Real-time:** WebSocket (ws) for live fatigue updates
- **Security:** Helmet, CORS, rate limiting

### Frontend
- **Framework:** React 18 (Vite)
- **Routing:** React Router v6
- **Charts:** Recharts
- **HTTP Client:** Axios
- **Icons:** Lucide React
- **Notifications:** React Hot Toast
- **Design:** Custom CSS design system (dark glassmorphism theme)

---

## 📁 Project Structure

```
neurocart/
├── backend/
│   ├── server.js                    # Express + WebSocket server
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── config/
│       │   └── database.js          # MongoDB connection
│       ├── models/
│       │   ├── User.js              # Users, API keys, plans
│       │   ├── Product.js           # Full product model
│       │   ├── BehaviorSession.js   # Granular event tracking
│       │   └── Analytics.js         # Aggregated analytics
│       ├── middleware/
│       │   ├── auth.js              # JWT + API key auth
│       │   └── errorHandler.js      # Centralized error handling
│       ├── services/
│       │   ├── fatigueEngine.js     # Core AI — fatigue scoring
│       │   └── recommendationEngine.js  # Hybrid recommender
│       ├── routes/
│       │   ├── auth.js              # Register, login, profile
│       │   ├── products.js          # CRUD + filtering
│       │   ├── tracking.js          # Real-time event ingestion
│       │   ├── fatigue.js           # Score + history
│       │   ├── recommendations.js   # AI recommendations
│       │   └── dashboard.js         # Analytics
│       └── utils/
│           └── seedData.js          # 15 products + 180 sessions
│
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── main.jsx                 # Entrypoint
│       ├── App.jsx                  # Router + Toaster
│       ├── index.css                # Full design system
│       ├── services/
│       │   └── api.js               # Axios client for all endpoints
│       ├── context/
│       │   └── AuthContext.jsx      # Session & auth state
│       ├── hooks/
│       │   └── useTracking.js       # Behavioral tracking SDK
│       ├── components/
│       │   ├── ParticleBackground.jsx   # Canvas animated particles
│       │   ├── Navbar.jsx               # Glassmorphism nav
│       │   ├── FatigueIndicator.jsx     # Live fatigue HUD
│       │   ├── ProductCard.jsx          # Tracked product cards
│       │   ├── RecommendationPopup.jsx  # AI recommendation popup
│       │   └── ProtectedRoute.jsx       # Auth guard
│       └── pages/
│           ├── Landing.jsx          # Hero + features + pricing
│           ├── Auth.jsx             # Login + register
│           ├── Shop.jsx             # Full tracked shop
│           ├── Dashboard.jsx        # Analytics charts
│           └── NotFound.jsx         # 404 page
│
└── README.md                        # ← You are here
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** v18+ installed
- **MongoDB** running locally or a MongoDB Atlas URI
- **npm** (comes with Node.js)

### 1. Clone and Configure

```bash
cd neurocart

# Backend environment
cd backend
copy .env.example .env
# Edit .env — set your MONGODB_URI (default: mongodb://localhost:27017/neurocart)
```

### 2. Install Dependencies

```bash
# Backend
cd neurocart/backend
npm install

# Frontend
cd neurocart/frontend
npm install
```

### 3. Seed the Database

```bash
cd neurocart/backend
npm run seed
```

This creates:
- A demo user: `demo@neurocart.ai` / `demo123456`
- 15 sample products across Electronics, Fashion, Home & Lifestyle
- 180+ mock behavioral sessions with fatigue data

### 4. Start the Servers

Open **two terminals**:

```bash
# Terminal 1 — Backend (Express API on port 5000)
cd neurocart/backend
npm run dev

# Terminal 2 — Frontend (Vite dev server on port 5173)
cd neurocart/frontend
npm run dev
```

### 5. Open in Browser

| Page | URL |
|---|---|
| 🏠 Landing | http://localhost:5173 |
| 🛍️ Shop (Live Demo) | http://localhost:5173/shop |
| 🔐 Login / Register | http://localhost:5173/auth |
| 📊 Dashboard | http://localhost:5173/dashboard |
| 💚 API Health Check | http://localhost:5000/api/health |

**Demo Login:** `demo@neurocart.ai` / `demo123456`

---

## 🔗 Available Routes

| Route | Auth Required | Description |
|---|---|---|
| `/` | No | Landing page with hero, features, pricing |
| `/auth` | No | Login and registration forms |
| `/shop` | No | Product shop with real-time tracking + fatigue UI |
| `/dashboard` | **Yes** | Merchant analytics dashboard |

---

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login, receive JWT |
| GET | `/api/auth/me` | Get current user profile |
| PUT | `/api/auth/profile` | Update profile |
| POST | `/api/auth/refresh-api-key` | Regenerate API key |

### Products
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | List products (filter, search, paginate) |
| GET | `/api/products/:id` | Get single product |
| POST | `/api/products` | Create product (auth required) |
| PUT | `/api/products/:id` | Update product (auth required) |
| DELETE | `/api/products/:id` | Delete product (auth required) |

### Behavioral Tracking
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/tracking/session/start` | Start a new tracking session |
| POST | `/api/tracking/event` | Track a single behavioral event |
| POST | `/api/tracking/events/batch` | Batch-send multiple events |
| POST | `/api/tracking/session/end` | End a session (with conversion flag) |

### Fatigue Analysis
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/fatigue/:sessionId` | Get fatigue score for a session |
| GET | `/api/fatigue/history/:tenantId` | Fatigue history over time |

### AI Recommendations
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/recommendations/:sessionId` | Get AI product recommendations |
| GET | `/api/recommendations/compare/products` | Compare products side-by-side |

### Dashboard Analytics
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard/overview` | Stats overview |
| GET | `/api/dashboard/products` | Product performance |
| GET | `/api/dashboard/sessions` | Session list |
| GET | `/api/dashboard/heatmap` | Scroll heatmap data |

---

## 🤖 How the AI Works

### Fatigue Engine (`fatigueEngine.js`)

The engine processes 8 weighted behavioral signals from each session:

| Signal | Weight | What It Measures |
|---|---|---|
| Scroll Speed | 15% | Fast scrolling = skimming = fatigue |
| Scroll Direction Reversals | 10% | Going back and forth = indecision |
| Filter Changes | 20% | Rapid filter switching = can't decide |
| Time on Page | 10% | Too long without action = stuck |
| Hover Duration | 10% | Lingering on items without clicking |
| Cart Add/Remove Ratio | 15% | Adding and removing = uncertainty |
| Search Refinements | 10% | Repeated searches = not finding it |
| Product View Depth | 10% | Viewing many products = overwhelmed |

**Output:** A composite fatigue score (0–100) + cognitive load score + decision confidence percentage.

### Recommendation Engine (`recommendationEngine.js`)

A hybrid engine that adjusts based on fatigue:

- **Low fatigue** → Diverse recommendations (exploration mode)
- **High fatigue** → Top-rated, best-selling, simplified picks (decision mode)
- Combines content-based filtering + popularity scoring
- Generates human-readable recommendation reasons

---

## ⚙️ Environment Variables

### Backend (`.env`)
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/neurocart
JWT_SECRET=your_secret_key_here
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
```

### Frontend (`.env` — optional in dev)
```env
# Only needed if NOT using the Vite proxy
VITE_API_URL=http://localhost:5000/api
```

> In development, the Vite proxy (`vite.config.js`) forwards `/api` → `localhost:5000` automatically, so the frontend `.env` is optional.

---

## 📄 License

MIT — Built for educational and demonstration purposes.

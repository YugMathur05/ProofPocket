# ProofPocket – Digital Asset Handover & Verification System

ProofPocket is a MERN-stack web application designed to manage organizational assets, streamline employee handovers, and maintain verifiable digital records of asset transactions.

It provides a centralized platform where organizations can manage assets, assign them to employees, record handover confirmations, upload supporting evidence, verify asset records through QR codes, and resolve disputes.

## 🚀 Key Features

### 1. Authentication & Authorization
- User registration and login.
- JWT-based authentication using HTTP-only cookies.
- Role-based access control.
- Password hashing.
- Forgot password and secure password reset through email.
- CSRF protection.

### 2. Organization Management
- Organization-based user management.
- Role-based organizational access.
- Employee and administrator management.
- Organization-level data isolation.

### 3. Asset Management
- Create and manage organizational assets.
- Assign unique asset codes.
- Track asset details and assignment status.
- Manage asset ownership and lifecycle.

### 4. Digital Handover Management
- Initiate asset handover requests.
- Employee acceptance and rejection.
- Record handover status and history.
- Manage asset returns and inspections.
- Support asset transfers between employees.

### 5. Digital Evidence & Integrity Verification
- Upload supporting image evidence.
- Cloudinary-based file storage.
- SHA-256 hashing for evidence integrity verification.
- Verify uploaded evidence against its stored hash.

### 6. QR Code Verification
- Generate QR codes for verification.
- Secure, time-limited verification tokens.
- SHA-256 token hashing.
- One-time-use verification tokens.
- Manual token verification.

### 7. Dispute Management
- Raise disputes related to asset handovers.
- Review and resolve disputes.
- Maintain dispute status and history.

### 8. Dashboard & Reporting
- Dashboard with asset and handover statistics.
- Notification management.
- Audit trail for important activities.
- Generate PDF reports.

### 9. Email Notifications
- Password reset emails using Resend.
- Secure password reset workflow with expiring tokens.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Security | Helmet, CORS, CSRF, Rate Limiting |
| Validation | Zod |
| File Storage | Cloudinary, Multer |
| Email Service | Resend |
| Evidence Integrity | SHA-256 |
| QR Verification | QRCode |
| PDF Generation | PDFKit |
| HTTP Client | Axios |
| Version Control | Git, GitHub |

## 🏗️ Project Architecture

ProofPocket follows a modular client-server architecture.

- **Frontend:** Handles user interaction and communicates with backend APIs.
- **Backend:** Implements authentication, business logic, validation, authorization, and API endpoints.
- **Database:** Stores users, organizations, assets, handovers, evidence metadata, disputes, notifications, and audit records.
- **Cloudinary:** Stores uploaded evidence images.
- **Resend:** Handles password reset emails.

### Backend Architecture

The backend follows a modular structure separating routes, controllers, services, models, middleware, and validators.

## 📁 Project Structure

```text
ProofPocket/
│
├── Backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── validators/
│   │
│   ├── .env.example
│   └── package.json
│
├── Frontend/
│   ├── src/
│   │   ├── components/
│   │   └── pages/
│   │
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

## ⚙️ Installation & Setup

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB Atlas account
- Cloudinary account
- Resend account

### 1. Clone the Repository

```bash
git clone https://github.com/YugMathur05/ProofPocket.git

cd ProofPocket
```

### 2. Backend Setup

```bash
cd Backend

npm install
```

Create a `.env` file inside the Backend folder using `.env.example` as a reference.

Configure the required environment variables:

```env
PORT=5000
NODE_ENV=development

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_strong_jwt_secret
JWT_EXPIRES_IN=1d
COOKIE_EXPIRES_IN=1

CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

CSRF_SECRET=your_strong_csrf_secret

RESEND_API_KEY=your_resend_api_key
MAIL_FROM=your_verified_sender_email
```

Start the backend:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd Frontend

npm install
```

Create a `.env` file inside the Frontend folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## 🔐 Security Implementation

ProofPocket incorporates multiple security mechanisms:

- Password hashing using bcryptjs.
- JWT authentication with HTTP-only cookies.
- CSRF token validation.
- Role-based authorization.
- Request rate limiting.
- Input validation using Zod.
- Secure HTTP headers using Helmet.
- Organization-level data isolation.
- Evidence integrity verification using SHA-256.
- Expiring and single-use QR verification tokens.
- Secure password reset tokens with expiration.

## 🧪 Core Workflows

1. Register an organization and its administrator.
2. Log in and access the organization dashboard.
3. Add organizational assets.
4. Assign assets to employees.
5. Process employee handover confirmations.
6. Upload and verify supporting evidence.
7. Generate and verify QR codes.
8. Raise and resolve disputes.
9. Track asset activity through audit logs.
10. Generate PDF reports.

## 🎯 Project Objective

The primary objective of ProofPocket is to improve transparency, accountability, and traceability in organizational asset management.

By maintaining structured digital records of asset assignments, handovers, evidence, and returns, the system reduces dependence on manual documentation and provides a centralized record of asset-related activities.

## 🔮 Future Scope

- QR code scanning through device cameras.
- Digital signatures for handover confirmation.
- Advanced analytics and reporting.
- Automated reminders for pending handovers.
- Real-time notifications.
- Cloud deployment and production monitoring.

## 👨‍💻 Author

**Yug Mathur**

B.Tech Computer Science & Engineering

- GitHub: https://github.com/YugMathur05
- LinkedIn: https://www.linkedin.com/in/yug-mathur-710612381/

---

⭐ If you find this project interesting, consider giving the repository a star.
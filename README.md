# ProofPocket – Asset Operations & Handover Management System

ProofPocket is a full-stack asset management platform designed to help organizations manage company assets, track assignments, and maintain a transparent record of asset handovers.

It provides a centralized workspace where administrators can manage assets and employees, initiate handovers, verify evidence integrity, and monitor asset operations through an interactive dashboard.

## 🌐 Live Demo

- **Frontend:** https://proof-pocket-khaki.vercel.app
- **Backend API:** https://proofpocket-api.onrender.com

> Note: The backend is hosted on Render's free tier, so the first request after inactivity may take some time to respond.

## 📸 Screenshots

### Registration & Organization

![Registration Page](screenshots/01-registration-page.png)

### Organization Members

![Organization Members](screenshots/04-organization-members.png)

### Handover Management

![Handover Management](screenshots/05-handover-management.png)

### QR Code Verification

![Handover QR Verification](screenshots/06-handover-qr-verification.png)

### Evidence Upload & Integrity Verification

![Handover Evidence Upload](screenshots/08-handover-evidence-upload.png)

### Employee Notifications

![Employee Notifications](screenshots/11-employee-notifications.png)

### Employee Handover History

![Employee Handover History](screenshots/12-employee-handover-history.png)

### Asset Registry

![Admin Asset Registry](screenshots/13-admin-asset-registry.png)

### Admin Dashboard

![Admin Dashboard](screenshots/14-admin-dashboard-final-overview.png)

## ✨ Key Features

### 1. Authentication & Authorization
- Secure user registration and login.
- Password hashing using bcrypt.
- JWT-based authentication with HTTP-only cookies.
- Role-based access control.
- CSRF protection.
- Password reset functionality.

### 2. Organization Management
- Create and manage an organization workspace.
- Manage organization members.
- Support for administrator and employee roles.
- Organization-level data separation.

### 3. Asset Management
- Register and manage company assets.
- Assign unique asset codes.
- Track asset categories and conditions.
- Monitor asset availability and assignment status.
- Maintain a centralized asset registry.

### 4. Handover Management
- Create asset handover requests.
- Assign assets to employees.
- Track pending, completed, and rejected handovers.
- Confirm asset handovers.
- Initiate asset return workflows.

### 5. QR-Based Verification
- Generate QR codes for handover verification.
- Verify handovers using generated verification tokens.
- Support manual token verification.

### 6. Evidence & Integrity Verification
- Upload image-based handover evidence.
- Store evidence using Cloudinary.
- Generate SHA-256 hashes for uploaded evidence.
- Verify file integrity using cryptographic hashes.

### 7. Notifications & Audit Trail
- Notify employees about handover events.
- Track important workspace activities.
- Maintain audit logs for accountability.

### 8. Dashboard & Reports
- View total assets and their distribution.
- Monitor completed and pending handovers.
- Track open disputes.
- Visualize handover activity.
- Generate PDF reports.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Security | Helmet, CORS, CSRF Protection, Rate Limiting |
| File Storage | Cloudinary |
| Email Service | Resend |
| QR Verification | QR Code Generation |
| Integrity Verification | SHA-256 |
| Reporting | PDF Generation |
| Deployment | Vercel, Render |
| Version Control | Git, GitHub |

## 🏗️ Project Structure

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
│   │   ├── app.js
│   │   └── server.js
│   └── package.json
│
├── Frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   └── package.json
│
├── screenshots/
│
├── .gitignore
└── README.md
```

## ⚙️ Installation & Setup

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account
- Cloudinary account
- Resend account (for email functionality)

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

Create a `.env` file inside the `Backend` directory:

```env
PORT=5000
NODE_ENV=development

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d
COOKIE_EXPIRES_IN=1

CLIENT_URL=http://localhost:5173

CSRF_SECRET=your_csrf_secret

CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

RESEND_API_KEY=your_resend_api_key
MAIL_FROM=your_verified_sender
```

Start the backend:

```bash
npm start
```

Backend runs at:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal:

```bash
cd Frontend

npm install
```

Create a `.env` file inside the `Frontend` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

## 🔄 Application Workflow

1. An administrator registers and creates an organization workspace.
2. The administrator adds employees to the organization.
3. Company assets are registered in the asset registry.
4. An administrator initiates an asset handover to an employee.
5. A QR verification code is generated for the handover.
6. Evidence images can be uploaded and their integrity verified.
7. The administrator confirms the handover.
8. Asset status and handover records are updated.
9. Employees receive notifications and can view their handover history.
10. Administrators monitor operations through the dashboard and reports.

## 🔐 Security Considerations

- Passwords are hashed before database storage.
- Authentication uses JWT-based HTTP-only cookies.
- CSRF protection is implemented for state-changing requests.
- Role-based authorization restricts protected operations.
- API rate limiting helps protect authentication endpoints.
- Evidence integrity is checked using SHA-256 hashing.
- Sensitive credentials are stored in environment variables.

## 🚀 Deployment

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Evidence Storage | Cloudinary |
| Email Service | Resend |

## 👨‍💻 Author

**Yug Mathur**

B.Tech Computer Science & Engineering

- GitHub: [YugMathur05](https://github.com/YugMathur05)
- LinkedIn: [Yug Mathur](https://www.linkedin.com/in/yug-mathur-710612381/)

---

⭐ If you find this project useful, consider giving it a star!

**ProofPocket – Verified Handovers. Clear Accountability.**
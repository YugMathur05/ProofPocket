# ProofPocket Frontend

Modern React + Vite frontend for the ProofPocket asset handover management backend.

## 1. Requirements
- Node.js 18+ (Node.js 20 LTS recommended)
- ProofPocket backend running on `http://localhost:5000`
- Backend CORS configured to allow `http://localhost:5173` with credentials

## 2. Install and run
Open a terminal in this `Frontend` folder:

```bash
npm install
copy .env.example .env
npm run dev
```

Open `http://localhost:5173`.

For PowerShell, `copy .env.example .env` also works. If `.env` already exists, keep your existing API URL.

## 3. Backend API expectations
The frontend expects these routes (as implemented in the ProofPocket backend):

- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/logout`
- `GET /api/auth/csrf-token`
- `GET /api/dashboard/overview`
- `GET /api/assets`, `POST /api/assets`, `PUT /api/assets/:id`, `DELETE /api/assets/:id`
- `GET /api/handovers`
- `GET /api/disputes`
- `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all`
- `GET /api/audit-logs`
- `GET /api/organizations/me`, `PUT /api/organizations/me`, `GET /api/organizations/members`

All API requests use `withCredentials: true` for the HttpOnly JWT cookie. For write requests, the API client first retrieves the CSRF token and sends it in the `X-CSRF-Token` header. If your backend uses a different CSRF header name, change it in `src/api.js`.

## 4. Configure API URL
By default the frontend calls `http://localhost:5000/api`. To change it, update `.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Restart Vite after changing `.env`.

## 5. Production build
```bash
npm run build
npm run preview
```

## Notes
- Dashboard charts consume the `analytics` object returned by `GET /api/dashboard/overview`.
- Some list endpoints may return either a direct array or a `{ data: { assets/handovers/disputes/... } }` object; the UI handles common response shapes.
- Asset create/update/delete is wired to the backend. Handover creation/confirmation and dispute status changes are not exposed in this initial frontend pass because they require the full business workflow and role-specific validation. Their records are viewable.
- The organization page expects `PUT /api/organizations/me` for updates.
- If the backend returns 403 for employee accounts, that is expected for admin-only dashboard, audit and organization operations.


import { useEffect, useState } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate
} from "react-router-dom";

import {
  Activity,
  Bell,
  Building2,
  ChevronDown,
  CircleHelp,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  ShieldCheck,
  X,
  AlertTriangle,
  FileText
} from "lucide-react";

import api, {
  getErrorMessage,
  refreshCsrfToken
} from "./api";

import Dashboard from "./pages/Dashboard";
import Assets from "./pages/Assets";
import Handovers from "./pages/Handovers";
import Disputes from "./pages/Disputes";
import Notifications from "./pages/Notifications";
import AuditLogs from "./pages/AuditLogs";
import Organization from "./pages/Organization";
import Reports from "./pages/Reports";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

// ==========================================
// NAVIGATION ITEMS
// ==========================================

const navItems = [
  { label: "Overview", path: "/", icon: LayoutDashboard },
  { label: "Assets", path: "/assets", icon: Package },
  { label: "Handovers", path: "/handovers", icon: ClipboardCheck },
  { label: "Disputes", path: "/disputes", icon: AlertTriangle },
  { label: "Reports", path: "/reports", icon: FileText },
  { label: "Notifications", path: "/notifications", icon: Bell },
  { label: "Audit trail", path: "/audit-logs", icon: Activity },
  { label: "Organization", path: "/organization", icon: Building2 }
];

// ==========================================
// APPLICATION SHELL
// ==========================================

function Shell({ user, onLogout, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const location = useLocation();

  const active =
    navItems.find(item => item.path === location.pathname)?.label
    || "Overview";

  return (
    <div className="app-shell">

      {mobileOpen && (
        <button
          className="mobile-scrim"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
        />
      )}

      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>

        <div className="brand">
          <div className="brand-mark">
            <ShieldCheck size={21} />
          </div>

          <div>
            <div className="brand-name">
              proof<span>pocket</span>
            </div>

            <div className="brand-caption">
              ASSET OPERATIONS
            </div>
          </div>

          <button
            className="icon-button sidebar-close"
            onClick={() => setMobileOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div className="workspace-switch">
          <div className="workspace-icon">A</div>

          <div className="workspace-copy">
            <strong>
              {user?.organization?.name || "My Organization"}
            </strong>

            <span>Organization workspace</span>
          </div>

          <ChevronDown size={15} className="muted" />
        </div>

        <div className="nav-label">
          WORKSPACE
        </div>

        <nav className="side-nav">

          {navItems.map(item => {
            const Icon = item.icon;

            return (
              <a
                key={item.path}
                href={item.path}
                className={`nav-link ${location.pathname === item.path ? "active" : ""}`}
                onClick={e => {
                  e.preventDefault();

                  window.history.pushState({}, "", item.path);

                  window.dispatchEvent(
                    new PopStateEvent("popstate")
                  );

                  setMobileOpen(false);
                }}
              >
                <Icon size={18} />

                <span>{item.label}</span>

                {item.label === "Notifications" && (
                  <span className="nav-dot" />
                )}
              </a>
            );
          })}

        </nav>

        <div className="sidebar-bottom">

          <div className="help-card">
            <div className="help-icon">
              <CircleHelp size={17} />
            </div>

            <strong>Need a hand?</strong>

            <p>
              Explore the workspace and keep every
              handover accountable.
            </p>

            <span>ProofPocket workspace</span>
          </div>

          <div className="sidebar-user">

            <div className="avatar">
              {(user?.name || "A").slice(0, 1).toUpperCase()}
            </div>

            <div className="user-copy">
              <strong>{user?.name || "Administrator"}</strong>
              <span>{user?.role || "org_admin"}</span>
            </div>

            <button
              className="icon-button logout-icon"
              title="Sign out"
              onClick={onLogout}
            >
              <LogOut size={17} />
            </button>

          </div>
        </div>

      </aside>

      <main className="main-area">

        <header className="topbar">

          <div className="topbar-left">

            <button
              className="icon-button mobile-menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={20} />
            </button>

            <div className="breadcrumbs">
              <span>Workspace</span>
              <b>/</b>
              <strong>{active}</strong>
            </div>

          </div>

          <div className="topbar-actions">

            <div className="status-pill">
              <span className="status-pulse" />
              System operational
            </div>

            <button
              className="icon-button top-icon"
              title="Search"
            >
              <Search size={18} />
            </button>

            <a
              className="icon-button top-icon notification-top"
              href="/notifications"
              title="Notifications"
            >
              <Bell size={18} />
            </a>

            <div className="profile-wrap">

              <button
                className="profile-button"
                onClick={() => setProfileOpen(v => !v)}
              >
                <div className="avatar small">
                  {(user?.name || "A").slice(0, 1).toUpperCase()}
                </div>

                <span>{user?.name || "Admin"}</span>

                <ChevronDown size={14} />
              </button>

              {profileOpen && (
                <div className="profile-menu">

                  <div className="profile-menu-user">
                    <strong>{user?.name}</strong>
                    <span>{user?.email}</span>
                  </div>

                  <button onClick={onLogout}>
                    <LogOut size={15} />
                    Sign out
                  </button>

                </div>
              )}

            </div>

          </div>

        </header>

        <div className="page-content">
          {children}
        </div>

        <footer className="footer">
          <span>© 2026 ProofPocket</span>
          <span>Verified handovers. Clear accountability.</span>
        </footer>

      </main>

    </div>
  );
}

// ==========================================
// MAIN APP
// ==========================================

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [authError, setAuthError] = useState("");

  const navigate = useNavigate();

  // ======================================
  // LOAD CURRENT USER
  // ======================================

  const loadUser = async () => {
    try {
      const { data } = await api.get("/auth/me");

      const currentUser =
        data?.data?.user ||
        data?.user ||
        null;

      setUser(currentUser);

    } catch {
      setUser(null);

    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    refreshCsrfToken().catch(() => { });
    loadUser();
  }, []);

  // ======================================
  // LOGIN SUCCESS
  // ======================================

  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
    navigate("/", { replace: true });
  };

  // ======================================
  // REGISTER SUCCESS
  // ======================================

  const handleRegister = (registeredUser) => {
    setUser(registeredUser);
    navigate("/", { replace: true });
  };

  // ======================================
  // LOGOUT
  // ======================================

  const logout = async () => {
    try {
      await refreshCsrfToken();

      await api.post("/auth/logout");

      setUser(null);
      navigate("/login", { replace: true });

    } catch (error) {
      setAuthError(getErrorMessage(error));
    }
  };

  // ======================================
  // LOADING SCREEN
  // ======================================

  if (checking) {
    return (
      <div className="loading-screen">
        <div className="loader-mark">
          <ShieldCheck />
        </div>

        <div className="loader-line" />

        <p>Preparing your workspace…</p>
      </div>
    );
  }

  // ======================================
  // ROUTES
  // ======================================

  return (
    <>
      {authError && (
        <div
          className="toast-error"
          onClick={() => setAuthError("")}
        >
          {authError}
          <X size={15} />
        </div>
      )}

      <Routes>

        <Route
          path="/login"
          element={
            user
              ? <Navigate to="/" replace />
              : <Login onLogin={handleLogin} />
          }
        />

        <Route
          path="/register"
          element={
            user
              ? <Navigate to="/" replace />
              : <Register onRegister={handleRegister} />
          }
        />

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        <Route
          path="/reset-password"
          element={<ResetPassword />}
        />

        <Route
          path="/*"
          element={
            user ? (
              <Shell
                user={user}
                onLogout={logout}
              >
                <Routes>

                  <Route
                    path="/"
                    element={<Dashboard user={user} />}
                  />

                  <Route
                    path="/assets"
                    element={<Assets />}
                  />

                  <Route
                    path="/handovers"
                    element={<Handovers />}
                  />

                  <Route
                    path="/disputes"
                    element={<Disputes />}
                  />

                  <Route
                    path="/reports"
                    element={<Reports />}
                  />

                  <Route
                    path="/notifications"
                    element={<Notifications />}
                  />

                  <Route
                    path="/audit-logs"
                    element={<AuditLogs />}
                  />

                  <Route
                    path="/organization"
                    element={<Organization />}
                  />

                  <Route
                    path="*"
                    element={<Dashboard user={user} />}
                  />

                </Routes>
              </Shell>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

      </Routes>
    </>
  );
}

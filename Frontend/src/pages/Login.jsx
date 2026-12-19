
import { useState } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  LockKeyhole,
  Mail
} from "lucide-react";

import { Link, useLocation } from "react-router-dom";

import api, {
  getErrorMessage,
  refreshCsrfToken
} from "../api";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const location = useLocation();

  const passwordResetSuccess =
    location.state?.passwordResetSuccess;

  const submit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await refreshCsrfToken();

      const { data } = await api.post("/auth/login", {
        email,
        password
      });

      const user =
        data?.data?.user ||
        data?.user;

      await refreshCsrfToken();

      if (user) {
        onLogin(user);
      } else {
        const me = await api.get("/auth/me");

        const currentUser =
          me.data?.data?.user ||
          me.data?.user;

        if (!currentUser) {
          throw new Error("Unable to fetch user profile");
        }

        onLogin(currentUser);
      }

    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-art">
        <div className="login-brand">
          <div className="brand-mark">
            <ShieldCheck size={22} />
          </div>
          <span>
            proof<span>pocket</span>
          </span>
        </div>

        <div className="art-content">
          <div className="art-kicker">
            <span />
            TRUSTED ASSET OPERATIONS
          </div>
          <h1>
            Every handover.
            <br />
            <em>Accounted for.</em>
          </h1>
          <p>
            One secure workspace to track assets,
            verify handovers and preserve the
            evidence that matters.
          </p>
          <div className="art-metrics">
            <div>
              <strong>01</strong>
              <span>Clear ownership</span>
            </div>
            <div>
              <strong>02</strong>
              <span>Verified evidence</span>
            </div>
            <div>
              <strong>03</strong>
              <span>Audit-ready history</span>
            </div>
          </div>
        </div>

        <div className="art-footer">
          <span>PROOFPOCKET / OPERATIONS SUITE</span>
          <span>BUILT FOR ACCOUNTABILITY</span>
        </div>
        <div className="art-orb orb-one" />
        <div className="art-orb orb-two" />
      </div>

      <div className="login-side">
        <div className="login-mobile-brand">
          <div className="brand-mark">
            <ShieldCheck size={20} />
          </div>
          <strong>
            proof<span>pocket</span>
          </strong>
        </div>

        <div className="login-form-wrap">
          <div className="login-welcome">
            <div className="eyebrow">
              WELCOME BACK
            </div>
            <h2>
              Sign in to your
              <br />
              workspace
            </h2>
            <p>
              Enter your account details to continue.
            </p>
          </div>

          {passwordResetSuccess && (
            <div className="form-success">
              Password reset successful. Please sign in with your new password.
            </div>
          )}

          <form onSubmit={submit}>
            <label className="field">
              <span>Email address</span>
              <div className="input-icon">
                <Mail size={17} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                  autoComplete="username"
                />
              </div>
            </label>

            <label className="field">
              <span>Password</span>
              <div className="input-icon">
                <LockKeyhole size={17} />
                <input
                  type={show ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShow(!show)}
                >
                  {show ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>

            <div style={{
              display: "flex",
              justifyContent: "flex-end",
              marginTop: "-8px",
              marginBottom: "18px"
            }}>
              <Link
                to="/forgot-password"
                style={{
                  color: "#2563eb",
                  fontSize: "13px",
                  fontWeight: 600,
                  textDecoration: "none"
                }}
              >
                Forgot password?
              </Link>
            </div>

            {error && (
              <div className="form-error">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary login-submit"
              disabled={loading}
            >
              {loading
                ? "Signing in..."
                : "Sign in to ProofPocket"}
              <ArrowRight size={17} />
            </button>
          </form>

          <div className="login-security">
            <ShieldCheck size={16} />
            <span>
              Your session is protected with secure,
              HttpOnly authentication cookies.
            </span>
          </div>

          <div style={{
            textAlign: "center",
            marginTop: "24px",
            fontSize: "14px"
          }}>
            New to ProofPocket?{" "}
            <Link
              to="/register"
              style={{
                color: "#2563eb",
                fontWeight: 700,
                textDecoration: "none"
              }}
            >
              Create an organization
            </Link>
          </div>
        </div>

        <div className="login-copyright">
          © 2026 ProofPocket. All rights reserved.
        </div>
      </div>
    </div>
  );
}

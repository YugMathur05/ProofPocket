
import { useState } from "react";
import {
    ArrowRight,
    ArrowLeft,
    Eye,
    EyeOff,
    LockKeyhole,
    ShieldCheck
} from "lucide-react";

import {
    Link,
    useNavigate,
    useSearchParams
} from "react-router-dom";

import api, {
    getErrorMessage,
    refreshCsrfToken
} from "../api";

export default function ResetPassword() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const token = searchParams.get("token") || "";

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const submit = async (e) => {
        e.preventDefault();

        setError("");

        if (!token) {
            setError("Invalid or missing password reset link.");
            return;
        }

        if (password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            await refreshCsrfToken();

            await api.post("/auth/reset-password", {
                token,
                password
            });

            navigate("/login", {
                replace: true,
                state: {
                    passwordResetSuccess: true
                }
            });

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
                        ACCOUNT SECURITY
                    </div>

                    <h1>
                        A fresh start.
                        <br />
                        <em>A secure account.</em>
                    </h1>

                    <p>
                        Create a new password to regain
                        secure access to your ProofPocket
                        workspace.
                    </p>

                    <div className="art-metrics">
                        <div>
                            <strong>01</strong>
                            <span>Strong password</span>
                        </div>

                        <div>
                            <strong>02</strong>
                            <span>Secure verification</span>
                        </div>

                        <div>
                            <strong>03</strong>
                            <span>New session required</span>
                        </div>
                    </div>

                </div>

                <div className="art-footer">
                    <span>PROOFPOCKET / SECURITY</span>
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
                            RESET PASSWORD
                        </div>

                        <h2>
                            Create a new
                            <br />
                            password
                        </h2>

                        <p>
                            Choose a strong password for
                            your account.
                        </p>
                    </div>

                    {!token ? (
                        <>
                            <div className="form-error">
                                Invalid or missing password reset link.
                            </div>

                            <Link
                                to="/forgot-password"
                                className="forgot-back-link"
                            >
                                <ArrowLeft size={16} />
                                Request a new reset link
                            </Link>
                        </>
                    ) : (
                        <form onSubmit={submit}>

                            <label className="field">
                                <span>New password</span>

                                <div className="input-icon">
                                    <LockKeyhole size={17} />

                                    <input
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) =>
                                            setPassword(e.target.value)
                                        }
                                        placeholder="Enter new password"
                                        required
                                        minLength={8}
                                        autoComplete="new-password"
                                    />

                                    <button
                                        type="button"
                                        className="password-toggle"
                                        onClick={() =>
                                            setShowPassword(v => !v)
                                        }
                                    >
                                        {showPassword
                                            ? <EyeOff size={17} />
                                            : <Eye size={17} />
                                        }
                                    </button>
                                </div>
                            </label>

                            <label className="field">
                                <span>Confirm new password</span>

                                <div className="input-icon">
                                    <LockKeyhole size={17} />

                                    <input
                                        type={showConfirm ? "text" : "password"}
                                        value={confirmPassword}
                                        onChange={(e) =>
                                            setConfirmPassword(e.target.value)
                                        }
                                        placeholder="Confirm new password"
                                        required
                                        autoComplete="new-password"
                                    />

                                    <button
                                        type="button"
                                        className="password-toggle"
                                        onClick={() =>
                                            setShowConfirm(v => !v)
                                        }
                                    >
                                        {showConfirm
                                            ? <EyeOff size={17} />
                                            : <Eye size={17} />
                                        }
                                    </button>
                                </div>
                            </label>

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
                                    ? "Updating password..."
                                    : "Reset password"}

                                <ArrowRight size={17} />
                            </button>

                        </form>
                    )}

                    <div className="login-security">
                        <ShieldCheck size={16} />

                        <span>
                            Your reset link is valid for 15 minutes.
                        </span>
                    </div>

                </div>

                <div className="login-copyright">
                    © 2026 ProofPocket. All rights reserved.
                </div>

            </div>

        </div>
    );
}

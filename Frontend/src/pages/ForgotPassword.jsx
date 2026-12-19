
import { useState } from "react";
import {
    ArrowRight,
    ShieldCheck,
    Mail,
    ArrowLeft
} from "lucide-react";

import { Link } from "react-router-dom";

import api, {
    getErrorMessage,
    refreshCsrfToken
} from "../api";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const submit = async (e) => {
        e.preventDefault();

        setError("");
        setMessage("");
        setLoading(true);

        try {
            await refreshCsrfToken();

            const { data } = await api.post(
                "/auth/forgot-password",
                { email }
            );

            setMessage(
                data?.message ||
                "If the account exists, password reset instructions will be sent."
            );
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
                        Your account.
                        <br />
                        <em>Always protected.</em>
                    </h1>

                    <p>
                        Recover access to your ProofPocket
                        workspace through a secure password
                        reset process.
                    </p>

                    <div className="art-metrics">
                        <div>
                            <strong>01</strong>
                            <span>Secure reset link</span>
                        </div>

                        <div>
                            <strong>02</strong>
                            <span>15-minute expiry</span>
                        </div>

                        <div>
                            <strong>03</strong>
                            <span>Protected session</span>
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
                            PASSWORD RECOVERY
                        </div>

                        <h2>
                            Forgot your
                            <br />
                            password?
                        </h2>

                        <p>
                            Enter your registered email address.
                            We will send reset instructions if
                            an account exists.
                        </p>
                    </div>

                    <form onSubmit={submit}>

                        <label className="field">
                            <span>Email address</span>

                            <div className="input-icon">
                                <Mail size={17} />

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) =>
                                        setEmail(e.target.value)
                                    }
                                    placeholder="you@company.com"
                                    required
                                    autoComplete="email"
                                />
                            </div>
                        </label>

                        {error && (
                            <div className="form-error">
                                {error}
                            </div>
                        )}

                        {message && (
                            <div className="form-success">
                                {message}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="btn btn-primary login-submit"
                            disabled={loading}
                        >
                            {loading
                                ? "Sending instructions..."
                                : "Send reset instructions"}

                            <ArrowRight size={17} />
                        </button>

                    </form>

                    <div className="login-security">
                        <ShieldCheck size={16} />

                        <span>
                            Reset links expire after 15 minutes.
                        </span>
                    </div>

                    <Link
                        to="/login"
                        className="forgot-back-link"
                    >
                        <ArrowLeft size={16} />
                        Back to sign in
                    </Link>

                </div>

                <div className="login-copyright">
                    © 2026 ProofPocket. All rights reserved.
                </div>

            </div>

        </div>
    );
}


import { useState } from "react";
import {
    ArrowRight,
    Eye,
    EyeOff,
    ShieldCheck,
    User,
    Mail,
    LockKeyhole,
    Building2
} from "lucide-react";

import api, {
    getErrorMessage,
    refreshCsrfToken
} from "../api";

export default function Register({ onRegister }) {
    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        organizationName: "",
        organizationEmail: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const submit = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            await refreshCsrfToken();

            const { data } = await api.post(
                "/auth/register",
                form
            );

            // Registration creates the account.
            // Login separately to establish the session.
            const loginResponse = await api.post(
                "/auth/login",
                {
                    email: form.email,
                    password: form.password
                }
            );

            const user =
                loginResponse.data?.data?.user ||
                loginResponse.data?.user;

            if (!user) {
                throw new Error(
                    "Account created, but automatic login failed. Please sign in."
                );
            }

            await refreshCsrfToken();

            onRegister(user);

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
                        CREATE YOUR WORKSPACE
                    </div>

                    <h1>
                        Start with
                        <br />
                        <em>accountability.</em>
                    </h1>

                    <p>
                        Create your organization workspace
                        and manage assets, handovers and
                        verified evidence securely.
                    </p>

                    <div className="art-metrics">
                        <div>
                            <strong>01</strong>
                            <span>One workspace</span>
                        </div>

                        <div>
                            <strong>02</strong>
                            <span>Clear ownership</span>
                        </div>

                        <div>
                            <strong>03</strong>
                            <span>Verified records</span>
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

                <div className="login-form-wrap">

                    <div className="login-welcome">
                        <div className="eyebrow">
                            FIRST-TIME SETUP
                        </div>

                        <h2>
                            Create your
                            <br />
                            workspace
                        </h2>

                        <p>
                            Register your administrator
                            account and organization.
                        </p>
                    </div>

                    <form onSubmit={submit}>

                        <label className="field">
                            <span>Administrator name</span>

                            <div className="input-icon">
                                <User size={17} />

                                <input
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="Your full name"
                                    required
                                    minLength={2}
                                    maxLength={50}
                                />
                            </div>
                        </label>

                        <label className="field">
                            <span>Administrator email</span>

                            <div className="input-icon">
                                <Mail size={17} />

                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    placeholder="you@company.com"
                                    required
                                />
                            </div>
                        </label>

                        <label className="field">
                            <span>Organization name</span>

                            <div className="input-icon">
                                <Building2 size={17} />

                                <input
                                    name="organizationName"
                                    value={form.organizationName}
                                    onChange={handleChange}
                                    placeholder="Your organization"
                                    required
                                    minLength={2}
                                    maxLength={100}
                                />
                            </div>
                        </label>

                        <label className="field">
                            <span>Organization email</span>

                            <div className="input-icon">
                                <Mail size={17} />

                                <input
                                    type="email"
                                    name="organizationEmail"
                                    value={form.organizationEmail}
                                    onChange={handleChange}
                                    placeholder="office@company.com"
                                    required
                                />
                            </div>
                        </label>

                        <label className="field">
                            <span>Password</span>

                            <div className="input-icon">
                                <LockKeyhole size={17} />

                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={form.password}
                                    onChange={handleChange}
                                    placeholder="Minimum 8 characters"
                                    required
                                    minLength={8}
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                >
                                    {showPassword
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
                                ? "Creating workspace..."
                                : "Create workspace"
                            }

                            <ArrowRight size={17} />
                        </button>

                    </form>

                    <div className="login-security">
                        <ShieldCheck size={16} />

                        <span>
                            Your account is protected with
                            secure authentication.
                        </span>
                    </div>

                    <p style={{
                        textAlign: "center",
                        marginTop: "20px"
                    }}>
                        Already have an account?{" "}
                        <a href="/login">Sign in</a>
                    </p>

                </div>

            </div>

        </div>
    );
}

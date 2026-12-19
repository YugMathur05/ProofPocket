
import { useEffect, useState } from "react";

import {
    Building2,
    Users,
    Save,
    UserPlus,
    Mail,
    Lock,
    User,
    RefreshCw,
    ShieldCheck
} from "lucide-react";

import api, { getErrorMessage } from "../api";

import {
    PageHeader,
    Panel,
    Field,
    RefreshButton
} from "../components/UI";

const empty = {
    name: "",
    email: "",
    phone: "",
    address: "",
    industry: ""
};

const initialEmployee = {
    name: "",
    email: "",
    password: ""
};

export default function Organization() {
    const [data, setData] = useState(empty);
    const [members, setMembers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [creating, setCreating] = useState(false);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [employee, setEmployee] = useState(initialEmployee);
    const [employeeError, setEmployeeError] = useState("");
    const [employeeMessage, setEmployeeMessage] = useState("");

    const load = async () => {
        setLoading(true);
        setError("");

        try {
            const [r, m] = await Promise.all([
                api.get("/organizations/me"),
                api.get("/organizations/members")
            ]);

            const org =
                r.data?.data?.organization ||
                r.data?.organization ||
                r.data?.data ||
                r.data;

            setData({
                ...empty,
                ...org
            });

            const md = m.data?.data;

            setMembers(
                Array.isArray(md)
                    ? md
                    : md?.members || m.data?.members || []
            );

        } catch (e) {
            setError(getErrorMessage(e));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    // Update Organization
    const save = async (e) => {
        e.preventDefault();

        setSaving(true);
        setError("");
        setMessage("");

        try {
            await api.put("/organizations/me", data);

            setMessage("Organization details updated successfully.");

            await load();

        } catch (e) {
            setError(getErrorMessage(e));
        } finally {
            setSaving(false);
        }
    };

    // Create Employee
    const createEmployee = async (e) => {
        e.preventDefault();

        setCreating(true);
        setEmployeeError("");
        setEmployeeMessage("");

        try {
            await api.post("/organizations/members", {
                name: employee.name.trim(),
                email: employee.email.trim(),
                password: employee.password
            });

            setEmployeeMessage(
                "Employee account created successfully."
            );

            setEmployee(initialEmployee);

            await load();

        } catch (e) {
            setEmployeeError(getErrorMessage(e));
        } finally {
            setCreating(false);
        }
    };

    return (
        <div className="page-stack">

            <PageHeader
                title="Organization"
                description="Manage your organization profile and review workspace members."
            />

            <div className="dashboard-grid org-grid">

                {/* Organization Profile */}

                <Panel
                    title="Organization profile"
                    subtitle="Basic information for your workspace"
                    action={
                        <RefreshButton
                            onClick={load}
                            loading={loading}
                        />
                    }
                >

                    <form
                        className="org-form"
                        onSubmit={save}
                    >

                        <Field label="Organization name">
                            <input
                                required
                                value={data.name || ""}
                                onChange={(e) =>
                                    setData({
                                        ...data,
                                        name: e.target.value
                                    })
                                }
                            />
                        </Field>

                        <Field label="Contact email">
                            <input
                                required
                                type="email"
                                value={data.email || ""}
                                onChange={(e) =>
                                    setData({
                                        ...data,
                                        email: e.target.value
                                    })
                                }
                            />
                        </Field>

                        <Field label="Phone">
                            <input
                                value={data.phone || ""}
                                onChange={(e) =>
                                    setData({
                                        ...data,
                                        phone: e.target.value
                                    })
                                }
                            />
                        </Field>

                        <Field label="Industry">
                            <input
                                value={data.industry || ""}
                                onChange={(e) =>
                                    setData({
                                        ...data,
                                        industry: e.target.value
                                    })
                                }
                            />
                        </Field>

                        <Field label="Address">
                            <textarea
                                rows="3"
                                value={data.address || ""}
                                onChange={(e) =>
                                    setData({
                                        ...data,
                                        address: e.target.value
                                    })
                                }
                            />
                        </Field>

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
                            className="btn btn-primary"
                            disabled={saving}
                        >
                            <Save size={16} />

                            {saving
                                ? "Saving..."
                                : "Save changes"}
                        </button>

                    </form>

                </Panel>

                {/* Workspace Members */}

                <Panel
                    title="Workspace members"
                    subtitle={`${members.length} members in this organization`}
                >

                    <div className="member-list">

                        {members.map((m, i) => (
                            <div
                                className="member-row"
                                key={m._id || m.id || i}
                            >

                                <div className="avatar">
                                    {(m.name || "U")
                                        .slice(0, 1)
                                        .toUpperCase()}
                                </div>

                                <div>
                                    <strong>
                                        {m.name || "Unnamed user"}
                                    </strong>

                                    <span>
                                        {m.email}
                                    </span>
                                </div>

                                <span className="role-tag">
                                    {m.role || "member"}
                                </span>

                            </div>
                        ))}

                        {!members.length && !loading && (
                            <div className="table-state">
                                <Users size={24} />
                                <span>No members found.</span>
                            </div>
                        )}

                    </div>

                </Panel>

            </div>

            {/* Create Employee */}

            <Panel
                title="Add Employee"
                subtitle="Create a new employee account for your organization."
            >

                <form
                    className="org-form"
                    onSubmit={createEmployee}
                >

                    <Field label="Employee name">
                        <div className="input-icon">
                            <User size={17} />

                            <input
                                required
                                minLength={2}
                                maxLength={50}
                                placeholder="Enter employee name"
                                value={employee.name}
                                onChange={(e) =>
                                    setEmployee({
                                        ...employee,
                                        name: e.target.value
                                    })
                                }
                            />
                        </div>
                    </Field>

                    <Field label="Employee email">
                        <div className="input-icon">
                            <Mail size={17} />

                            <input
                                required
                                type="email"
                                placeholder="employee@example.com"
                                value={employee.email}
                                onChange={(e) =>
                                    setEmployee({
                                        ...employee,
                                        email: e.target.value
                                    })
                                }
                            />
                        </div>
                    </Field>

                    <Field label="Temporary password">
                        <div className="input-icon">
                            <Lock size={17} />

                            <input
                                required
                                type="password"
                                minLength={8}
                                placeholder="Minimum 8 characters"
                                value={employee.password}
                                onChange={(e) =>
                                    setEmployee({
                                        ...employee,
                                        password: e.target.value
                                    })
                                }
                            />
                        </div>
                    </Field>

                    <div className="form-hint">
                        <ShieldCheck size={16} />
                        Employee will be assigned the employee role
                        automatically.
                    </div>

                    {employeeError && (
                        <div className="form-error">
                            {employeeError}
                        </div>
                    )}

                    {employeeMessage && (
                        <div className="form-success">
                            {employeeMessage}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={creating}
                    >
                        <UserPlus size={16} />

                        {creating
                            ? "Creating employee..."
                            : "Create Employee"}
                    </button>

                </form>

            </Panel>

        </div>
    );
}

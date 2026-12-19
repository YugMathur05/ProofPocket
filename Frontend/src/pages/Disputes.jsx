
import { useEffect, useState } from "react";

import {
    AlertTriangle,
    Plus,
    RefreshCw,
    X,
    CheckCircle2,
    Clock,
    ShieldCheck
} from "lucide-react";

import api, { getErrorMessage } from "../api";

import {
    PageHeader,
    Panel,
    SearchBox,
    Table,
    StatusBadge,
    RefreshButton
} from "../components/UI";

const CATEGORIES = [
    { value: "damage", label: "Asset damaged" },
    { value: "missing_item", label: "Missing item" },
    { value: "condition_mismatch", label: "Condition mismatch" },
    { value: "unauthorized_handover", label: "Unauthorized handover" },
    { value: "other", label: "Other" }
];

const formatDate = (value) =>
    value
        ? new Date(value).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        })
        : "—";

const getId = (value) =>
    value?._id || value?.id || value || "";

const getList = (response, key) => {
    const data = response?.data?.data;

    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.[key])) return data[key];
    if (Array.isArray(response?.data?.[key])) return response.data[key];

    return [];
};

const getHandoverLabel = (handover) => {
    const asset =
        handover.assetId?.name || "Unknown asset";

    const code =
        handover.assetId?.assetCode || "";

    const type = handover.type || "handover";

    const sender =
        handover.senderId?.name || "Sender";

    const receiver =
        handover.receiverId?.name || "Receiver";

    return `${asset} ${code ? `(${code})` : ""} — ${type} — ${sender} → ${receiver}`;
};

export default function Disputes() {
    const [items, setItems] = useState([]);
    const [handovers, setHandovers] = useState([]);

    const [currentUser, setCurrentUser] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [actionId, setActionId] = useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [search, setSearch] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [reviewDispute, setReviewDispute] = useState(null);

    const [form, setForm] = useState({
        handoverId: "",
        category: "damage",
        description: ""
    });

    const [reviewForm, setReviewForm] = useState({
        status: "under_review",
        resolution: ""
    });

    const isAdmin = currentUser?.role === "org_admin";

    const loadCurrentUser = async () => {
        try {
            const response = await api.get("/auth/me");

            const user =
                response.data?.data?.user ||
                response.data?.user ||
                response.data?.data;

            setCurrentUser(user || null);
        } catch (err) {
            console.error("Unable to load current user:", err);
        }
    };

    const loadDisputes = async () => {
        try {
            const response = await api.get("/disputes");

            setItems(getList(response, "disputes"));
        } catch (err) {
            throw err;
        }
    };

    const loadHandovers = async () => {
        try {
            const response = await api.get("/handovers");

            const data = getList(response, "handovers");

            setHandovers(
                data.filter(
                    (handover) =>
                        !["rejected", "cancelled"].includes(
                            handover.status
                        )
                )
            );
        } catch (err) {
            console.error("Unable to load handovers:", err);
        }
    };

    const load = async () => {
        setLoading(true);
        setError("");

        try {
            await Promise.all([
                loadDisputes(),
                loadCurrentUser(),
                loadHandovers()
            ]);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const openCreateForm = () => {
        setError("");
        setSuccess("");

        setForm({
            handoverId: "",
            category: "damage",
            description: ""
        });

        setShowForm(true);
    };

    const closeCreateForm = () => {
        setShowForm(false);
    };

    const handleCreateDispute = async (event) => {
        event.preventDefault();

        if (!form.handoverId) {
            setError("Please select a handover.");
            return;
        }

        if (form.description.trim().length < 10) {
            setError("Description must contain at least 10 characters.");
            return;
        }

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            await api.post("/disputes", {
                handoverId: form.handoverId,
                category: form.category,
                description: form.description.trim()
            });

            setSuccess("Dispute created successfully.");
            setShowForm(false);

            setForm({
                handoverId: "",
                category: "damage",
                description: ""
            });

            await loadDisputes();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    const openReview = (dispute) => {
        setError("");
        setSuccess("");

        setReviewDispute(dispute);

        setReviewForm({
            status: "under_review",
            resolution: ""
        });
    };

    const closeReview = () => {
        setReviewDispute(null);
    };

    const handleUpdateStatus = async (event) => {
        event.preventDefault();

        if (!reviewDispute) return;

        const isClosing = [
            "resolved",
            "rejected"
        ].includes(reviewForm.status);

        if (
            isClosing &&
            reviewForm.resolution.trim().length < 5
        ) {
            setError(
                "Resolution must contain at least 5 characters."
            );
            return;
        }

        setActionId(getId(reviewDispute));
        setError("");
        setSuccess("");

        try {
            await api.patch(
                `/disputes/${getId(reviewDispute)}/status`,
                {
                    status: reviewForm.status,
                    ...(isClosing
                        ? {
                            resolution:
                                reviewForm.resolution.trim()
                        }
                        : {})
                }
            );

            setSuccess("Dispute status updated successfully.");
            setReviewDispute(null);

            await loadDisputes();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setActionId("");
        }
    };

    const rows = items.filter((item) => {
        const searchable = [
            item.category,
            item.description,
            item.status,
            item.raisedBy?.name,
            item.againstUser?.name,
            item.handoverId?.assetId?.name
        ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

        return searchable.includes(search.toLowerCase());
    });

    const openCount = items.filter(
        (item) =>
            !["resolved", "rejected"].includes(item.status)
    ).length;

    const resolvedCount = items.filter(
        (item) => item.status === "resolved"
    ).length;

    return (
        <div className="page-stack">
            <PageHeader
                title="Dispute center"
                description="Review concerns raised against asset handovers and preserve resolution history."
            />

            <div className="stats-grid compact-stats">
                <Mini
                    label="Total disputes"
                    value={items.length}
                    icon={<AlertTriangle size={17} />}
                />

                <Mini
                    label="Open / under review"
                    value={openCount}
                    icon={<Clock size={17} />}
                />

                <Mini
                    label="Resolved"
                    value={resolvedCount}
                    icon={<CheckCircle2 size={17} />}
                />
            </div>

            {error && (
                <div className="inline-error">
                    {error}
                </div>
            )}

            {success && (
                <div className="inline-success">
                    {success}
                </div>
            )}

            {showForm && (
                <Panel
                    title="Raise a dispute"
                    subtitle="Report an issue related to an asset handover."
                    action={
                        <button
                            className="btn btn-secondary"
                            type="button"
                            onClick={closeCreateForm}
                        >
                            <X size={15} />
                            Close
                        </button>
                    }
                >
                    <form
                        className="form-grid"
                        onSubmit={handleCreateDispute}
                    >
                        <div className="form-group full-width">
                            <label>Select handover</label>

                            <select
                                className="form-control"
                                value={form.handoverId}
                                onChange={(event) =>
                                    setForm((previous) => ({
                                        ...previous,
                                        handoverId: event.target.value
                                    }))
                                }
                                required
                            >
                                <option value="">
                                    Select a handover
                                </option>

                                {handovers.map((handover) => (
                                    <option
                                        key={getId(handover)}
                                        value={getId(handover)}
                                    >
                                        {getHandoverLabel(handover)}
                                    </option>
                                ))}
                            </select>

                            {handovers.length === 0 && (
                                <small>
                                    No eligible handovers found.
                                </small>
                            )}
                        </div>

                        <div className="form-group full-width">
                            <label>Dispute category</label>

                            <select
                                className="form-control"
                                value={form.category}
                                onChange={(event) =>
                                    setForm((previous) => ({
                                        ...previous,
                                        category: event.target.value
                                    }))
                                }
                                required
                            >
                                {CATEGORIES.map((category) => (
                                    <option
                                        key={category.value}
                                        value={category.value}
                                    >
                                        {category.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group full-width">
                            <label>Description</label>

                            <textarea
                                className="form-control"
                                rows={5}
                                minLength={10}
                                maxLength={2000}
                                placeholder="Describe the issue in detail..."
                                value={form.description}
                                onChange={(event) =>
                                    setForm((previous) => ({
                                        ...previous,
                                        description: event.target.value
                                    }))
                                }
                                required
                            />

                            <small>
                                {form.description.length}/2000 characters.
                                Minimum 10 characters.
                            </small>
                        </div>

                        <div className="form-actions full-width">
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={closeCreateForm}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={
                                    saving ||
                                    !form.handoverId ||
                                    form.description.trim().length < 10
                                }
                            >
                                <Plus size={15} />
                                {saving
                                    ? "Submitting..."
                                    : "Submit dispute"}
                            </button>
                        </div>
                    </form>
                </Panel>
            )}

            {reviewDispute && (
                <Panel
                    title="Review dispute"
                    subtitle="Update the dispute status and record the resolution."
                    action={
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={closeReview}
                        >
                            <X size={15} />
                            Close
                        </button>
                    }
                >
                    <div className="detail-list">
                        <p>
                            <strong>Category:</strong>{" "}
                            {reviewDispute.category}
                        </p>

                        <p>
                            <strong>Raised by:</strong>{" "}
                            {reviewDispute.raisedBy?.name || "—"}
                        </p>

                        <p>
                            <strong>Against:</strong>{" "}
                            {reviewDispute.againstUser?.name || "—"}
                        </p>

                        <p>
                            <strong>Description:</strong>{" "}
                            {reviewDispute.description}
                        </p>
                    </div>

                    <form
                        className="form-grid"
                        onSubmit={handleUpdateStatus}
                    >
                        <div className="form-group full-width">
                            <label>Update status</label>

                            <select
                                className="form-control"
                                value={reviewForm.status}
                                onChange={(event) =>
                                    setReviewForm((previous) => ({
                                        ...previous,
                                        status: event.target.value
                                    }))
                                }
                            >
                                <option value="under_review">
                                    Under review
                                </option>

                                <option value="resolved">
                                    Resolved
                                </option>

                                <option value="rejected">
                                    Rejected
                                </option>
                            </select>
                        </div>

                        {[
                            "resolved",
                            "rejected"
                        ].includes(reviewForm.status) && (
                                <div className="form-group full-width">
                                    <label>Resolution details</label>

                                    <textarea
                                        className="form-control"
                                        rows={4}
                                        maxLength={2000}
                                        minLength={5}
                                        placeholder="Explain the resolution or reason for rejection..."
                                        value={reviewForm.resolution}
                                        onChange={(event) =>
                                            setReviewForm((previous) => ({
                                                ...previous,
                                                resolution: event.target.value
                                            }))
                                        }
                                        required
                                    />
                                </div>
                            )}

                        <div className="form-actions full-width">
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={closeReview}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={
                                    Boolean(actionId) ||
                                    ([
                                        "resolved",
                                        "rejected"
                                    ].includes(reviewForm.status) &&
                                        reviewForm.resolution.trim().length < 5)
                                }
                            >
                                <ShieldCheck size={15} />
                                {actionId
                                    ? "Updating..."
                                    : "Update dispute"}
                            </button>
                        </div>
                    </form>
                </Panel>
            )}

            <Panel
                title="Dispute register"
                subtitle="Organization-wide dispute records"
                action={
                    <div className="panel-actions">
                        <SearchBox
                            value={search}
                            onChange={setSearch}
                            placeholder="Search disputes"
                        />

                        <RefreshButton
                            onClick={load}
                            loading={loading}
                        />

                        {!isAdmin && (
                            <button
                                className="btn btn-primary"
                                onClick={openCreateForm}
                                type="button"
                            >
                                <Plus size={15} />
                                Raise dispute
                            </button>
                        )}
                    </div>
                }
            >
                <Table
                    loading={loading}
                    rows={rows}
                    empty="No disputes found."
                    columns={[
                        {
                            key: "category",
                            label: "Category",
                            render: (value) => (
                                <div className="asset-cell">
                                    <div className="table-avatar amber-avatar">
                                        <AlertTriangle size={15} />
                                    </div>

                                    <strong>
                                        {value || "General"}
                                    </strong>
                                </div>
                            )
                        },
                        {
                            key: "description",
                            label: "Description",
                            render: (value) => (
                                <span className="truncate-cell">
                                    {value || "—"}
                                </span>
                            )
                        },
                        {
                            key: "raisedBy",
                            label: "Raised by",
                            render: (value) =>
                                value?.name || "—"
                        },
                        {
                            key: "againstUser",
                            label: "Against",
                            render: (value) =>
                                value?.name || "—"
                        },
                        {
                            key: "status",
                            label: "Status",
                            render: (value) => (
                                <StatusBadge status={value} />
                            )
                        },
                        {
                            key: "createdAt",
                            label: "Created",
                            render: formatDate
                        },
                        {
                            key: "actions",
                            label: "Actions",
                            render: (_, row) => {
                                if (
                                    isAdmin &&
                                    !["resolved", "rejected"].includes(
                                        row.status
                                    )
                                ) {
                                    return (
                                        <button
                                            type="button"
                                            className="btn btn-secondary"
                                            onClick={() =>
                                                openReview(row)
                                            }
                                        >
                                            <ShieldCheck size={14} />
                                            Review
                                        </button>
                                    );
                                }

                                return "—";
                            }
                        }
                    ]}
                />
            </Panel>
        </div>
    );
}

function Mini({ label, value, icon }) {
    return (
        <div className="mini-stat">
            <div className="mini-stat-icon">
                {icon}
            </div>

            <div>
                <strong>{value}</strong>
                <span>{label}</span>
            </div>
        </div>
    );
}
                
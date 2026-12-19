
import { useEffect, useState } from "react";
import { Package, Pencil, Trash2 } from "lucide-react";

import api, { getErrorMessage } from "../api";

import {
    PageHeader,
    Panel,
    SearchBox,
    Table,
    StatusBadge,
    Modal,
    Field,
    RefreshButton
} from "../components/UI";

const blank = {
    name: "",
    assetCode: "",
    description: "",
    category: "",
    serialNumber: "",
    condition: "good"
};

export default function Assets() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [modal, setModal] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(blank);
    const [saving, setSaving] = useState(false);

    const load = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("/assets");
            const data = response.data?.data;

            setItems(
                Array.isArray(data)
                    ? data
                    : data?.assets || response.data?.assets || []
            );
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const open = (item = null) => {
        setEditing(item);

        if (item) {
            setForm({
                name: item.name || "",
                assetCode: item.assetCode || "",
                description: item.description || "",
                category: item.category || "",
                serialNumber: item.serialNumber || "",
                condition: item.condition || "good"
            });
        } else {
            setForm({ ...blank });
        }

        setModal(true);
    };

    const save = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError("");

        try {
            if (editing) {
                await api.put(`/assets/${editing._id}`, form);
            } else {
                await api.post("/assets", form);
            }

            setModal(false);
            await load();
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setSaving(false);
        }
    };

    const remove = async (item) => {
        if (
            !confirm(
                `Delete ${item.name}? This may affect historical references.`
            )
        ) {
            return;
        }

        try {
            await api.delete(`/assets/${item._id}`);
            await load();
        } catch (error) {
            setError(getErrorMessage(error));
        }
    };

    const filtered = items.filter((item) =>
        `${item.name} ${item.assetCode} ${item.category}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <div className="page-stack">
            <PageHeader
                title="Asset registry"
                description="Keep a clear record of every asset owned or managed by your organization."
                action
                onAction={() => open()}
                actionLabel="Add asset"
            />

            {error && (
                <div className="inline-error">
                    {error}
                </div>
            )}

            <div className="stats-grid compact-stats">
                <StatCardMini
                    icon={Package}
                    label="Registered assets"
                    value={items.length}
                />

                <StatCardMini
                    label="Available"
                    value={
                        items.filter(
                            (item) => item.status === "available"
                        ).length
                    }
                />

                <StatCardMini
                    label="Assigned"
                    value={
                        items.filter(
                            (item) => item.status === "assigned"
                        ).length
                    }
                />
            </div>

            <Panel
                title="All assets"
                subtitle={`${items.length} assets in this organization`}
                action={
                    <div className="panel-actions">
                        <SearchBox
                            value={search}
                            onChange={setSearch}
                            placeholder="Find an asset"
                        />

                        <RefreshButton
                            onClick={load}
                            loading={loading}
                        />
                    </div>
                }
            >
                <Table
                    loading={loading}
                    rows={filtered}
                    empty="No assets found."
                    columns={[
                        {
                            key: "name",
                            label: "Asset",
                            render: (value, row) => (
                                <div className="asset-cell">
                                    <div className="table-avatar">
                                        <Package size={15} />
                                    </div>

                                    <div>
                                        <strong>{value}</strong>
                                        <span>{row.assetCode}</span>
                                    </div>
                                </div>
                            )
                        },
                        {
                            key: "category",
                            label: "Category"
                        },
                        {
                            key: "condition",
                            label: "Condition",
                            render: (value) => (
                                <span className="type-label">
                                    {value || "—"}
                                </span>
                            )
                        },
                        {
                            key: "status",
                            label: "Status",
                            render: (value) => (
                                <StatusBadge status={value} />
                            )
                        },
                        {
                            key: "_id",
                            label: "Actions",
                            render: (_, row) => (
                                <div className="row-actions">
                                    <button
                                        className="icon-button"
                                        title="Edit"
                                        onClick={() => open(row)}
                                    >
                                        <Pencil size={15} />
                                    </button>

                                    <button
                                        className="icon-button danger-hover"
                                        title="Delete"
                                        onClick={() => remove(row)}
                                    >
                                        <Trash2 size={15} />
                                    </button>
                                </div>
                            )
                        }
                    ]}
                />
            </Panel>

            {modal && (
                <Modal
                    title={
                        editing
                            ? "Update asset"
                            : "Register an asset"
                    }
                    onClose={() => setModal(false)}
                    footer={
                        <>
                            <button
                                className="btn btn-light"
                                onClick={() => setModal(false)}
                            >
                                Cancel
                            </button>

                            <button
                                className="btn btn-primary"
                                form="asset-form"
                                disabled={saving}
                            >
                                {saving ? "Saving…" : "Save asset"}
                            </button>
                        </>
                    }
                >
                    <form
                        id="asset-form"
                        className="form-grid"
                        onSubmit={save}
                    >
                        <Field label="Asset name">
                            <input
                                required
                                value={form.name}
                                onChange={(event) =>
                                    setForm({
                                        ...form,
                                        name: event.target.value
                                    })
                                }
                                placeholder="e.g. HP EliteBook 840"
                            />
                        </Field>

                        <Field label="Asset code">
                            <input
                                required
                                value={form.assetCode}
                                onChange={(event) =>
                                    setForm({
                                        ...form,
                                        assetCode: event.target.value
                                    })
                                }
                                placeholder="e.g. LAP-003"
                            />
                        </Field>

                        <Field label="Category">
                            <input
                                required
                                value={form.category}
                                onChange={(event) =>
                                    setForm({
                                        ...form,
                                        category: event.target.value
                                    })
                                }
                                placeholder="Laptop, Furniture…"
                            />
                        </Field>

                        <Field label="Serial number">
                            <input
                                value={form.serialNumber}
                                onChange={(event) =>
                                    setForm({
                                        ...form,
                                        serialNumber: event.target.value
                                    })
                                }
                            />
                        </Field>

                        <Field label="Condition">
                            <select
                                value={form.condition}
                                onChange={(event) =>
                                    setForm({
                                        ...form,
                                        condition: event.target.value
                                    })
                                }
                            >
                                {[
                                    "new",
                                    "good",
                                    "fair",
                                    "damaged"
                                ].map((value) => (
                                    <option key={value} value={value}>
                                        {value}
                                    </option>
                                ))}
                            </select>
                        </Field>

                        <div className="field full">
                            <span>Description</span>

                            <textarea
                                rows="3"
                                value={form.description}
                                onChange={(event) =>
                                    setForm({
                                        ...form,
                                        description: event.target.value
                                    })
                                }
                            />
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    );
}

function StatCardMini({
    icon: Icon = Package,
    label,
    value
}) {
    return (
        <div className="mini-stat">
            <div className="mini-stat-icon">
                <Icon size={17} />
            </div>

            <div>
                <strong>{value}</strong>
                <span>{label}</span>
            </div>
        </div>
    );
}

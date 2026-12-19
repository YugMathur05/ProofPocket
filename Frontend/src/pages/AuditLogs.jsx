
import { useEffect, useState } from "react";
import { Activity, ShieldCheck } from "lucide-react";
import api, { getErrorMessage } from "../api";
import {
    PageHeader,
    Panel,
    SearchBox,
    Table,
    RefreshButton
} from "../components/UI";

const dt = (v) =>
    v
        ? new Date(v).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        })
        : "—";

export default function AuditLogs() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");

    const load = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("/audit-logs");

            const logs = response.data?.data?.logs;

            if (!Array.isArray(logs)) {
                throw new Error("Unexpected audit logs API response format.");
            }

            setItems(logs);
        } catch (err) {
            setItems([]);
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const rows = items.filter((item) =>
        `${item.action || ""} ${item.description || ""} ${item.resourceType || ""
            } ${item.performedBy?.name || ""}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <div className="page-stack">
            <PageHeader
                title="Audit trail"
                description="A chronological record of changes and important actions in your organization."
            />

            <div className="audit-note">
                <ShieldCheck size={18} />
                <span>
                    Audit records are intended to support traceability. Access is
                    restricted to organization administrators.
                </span>
            </div>

            {error && <div className="inline-error">{error}</div>}

            <Panel
                title="Activity history"
                subtitle={`${items.length} records loaded`}
                action={
                    <div className="panel-actions">
                        <SearchBox
                            value={search}
                            onChange={setSearch}
                            placeholder="Search activity"
                        />
                        <RefreshButton onClick={load} loading={loading} />
                    </div>
                }
            >
                <Table
                    loading={loading}
                    rows={rows}
                    empty="No audit records found."
                    columns={[
                        {
                            key: "action",
                            label: "Event",
                            render: (value, row) => (
                                <div className="asset-cell">
                                    <div className="table-avatar">
                                        <Activity size={15} />
                                    </div>
                                    <div>
                                        <strong>{value}</strong>
                                        <span>{row.description}</span>
                                    </div>
                                </div>
                            )
                        },
                        {
                            key: "performedBy",
                            label: "Performed by",
                            render: (value) => value?.name || "System"
                        },
                        {
                            key: "resourceType",
                            label: "Resource"
                        },
                        {
                            key: "createdAt",
                            label: "Timestamp",
                            render: dt
                        }
                    ]}
                />
            </Panel>
        </div>
    );
}

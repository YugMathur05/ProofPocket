
import { useEffect, useMemo, useState } from "react";
import {
    FileText,
    Download,
    RefreshCw,
    Search
} from "lucide-react";

import api, { getErrorMessage } from "../api";

import {
    PageHeader,
    Panel,
    Table,
    StatusBadge
} from "../components/UI";

function formatDate(date) {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

export default function Reports() {
    const [handovers, setHandovers] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [downloadingId, setDownloadingId] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadHandovers = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/handovers");

            const records = response.data?.data?.handovers;

            if (!Array.isArray(records)) {
                throw new Error("Unable to load handover records.");
            }

            setHandovers(records);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadHandovers();
    }, []);

    const filteredHandovers = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) return handovers;

        return handovers.filter((item) => {
            const assetName = item.assetId?.name || "";
            const assetCode = item.assetId?.assetCode || "";
            const type = item.type || "";
            const status = item.status || "";
            const sender = item.senderId?.name || "";
            const receiver = item.receiverId?.name || "";

            return [
                assetName,
                assetCode,
                type,
                status,
                sender,
                receiver
            ].some((value) =>
                String(value).toLowerCase().includes(query)
            );
        });
    }, [handovers, search]);

    const downloadReport = async (handover) => {
        try {
            setDownloadingId(handover._id);
            setError("");
            setSuccess("");

            const response = await api.get(
                `/reports/handovers/${handover._id}/pdf`,
                {
                    responseType: "blob"
                }
            );

            const contentType =
                response.headers?.["content-type"] || "";

            if (!contentType.includes("application/pdf")) {
                throw new Error("The server did not return a valid PDF.");
            }

            const blob = new Blob([response.data], {
                type: "application/pdf"
            });

            const objectUrl = window.URL.createObjectURL(blob);

            const link = document.createElement("a");

            const assetCode =
                handover.assetId?.assetCode || handover._id;

            link.href = objectUrl;
            link.download = `ProofPocket-Handover-${assetCode}.pdf`;

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.setTimeout(() => {
                window.URL.revokeObjectURL(objectUrl);
            }, 1000);

            setSuccess("PDF report downloaded successfully.");
        } catch (err) {
            let message = getErrorMessage(err);

            if (err.response?.data instanceof Blob) {
                try {
                    const text = await err.response.data.text();
                    const parsed = JSON.parse(text);
                    message = parsed.message || message;
                } catch {
                    // Keep the original error message.
                }
            }

            setError(message);
        } finally {
            setDownloadingId(null);
        }
    };

    const columns = [
        {
            key: "asset",
            label: "Asset",
            render: (_, row) => (
                <div>
                    <strong>
                        {row.assetId?.name || "Unknown asset"}
                    </strong>
                    <div className="text-muted">
                        {row.assetId?.assetCode || "—"}
                    </div>
                </div>
            )
        },
        {
            key: "type",
            label: "Type",
            render: (_, row) => row.type || "—"
        },
        {
            key: "sender",
            label: "From",
            render: (_, row) => row.senderId?.name || "—"
        },
        {
            key: "receiver",
            label: "To",
            render: (_, row) => row.receiverId?.name || "—"
        },
        {
            key: "status",
            label: "Status",
            render: (_, row) => (
                <StatusBadge status={row.status} />
            )
        },
        {
            key: "createdAt",
            label: "Created",
            render: (_, row) => formatDate(row.createdAt)
        },
        {
            key: "action",
            label: "PDF Report",
            render: (_, row) => (
                row.status === "completed" ? (
                    <button
                        type="button"
                        className="btn btn-primary"
                        disabled={downloadingId === row._id}
                        onClick={() => downloadReport(row)}
                    >
                        {downloadingId === row._id ? (
                            <>
                                <RefreshCw size={15} className="spin" />
                                Generating...
                            </>
                        ) : (
                            <>
                                <Download size={15} />
                                Download PDF
                            </>
                        )}
                    </button>
                ) : (
                    <span className="text-muted">
                        Available after completion
                    </span>
                )
            )
        }
    ];

    return (
        <div className="page-stack">
            <PageHeader
                title="PDF Reports"
                subtitle="Generate and download handover reports."
            />

            <Panel>
                <div className="panel-header">
                    <div>
                        <h3>Handover Reports</h3>
                        <p>
                            Download PDF reports for completed handovers.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={loadHandovers}
                        disabled={loading}
                    >
                        <RefreshCw
                            size={16}
                            className={loading ? "spin" : ""}
                        />
                        Refresh
                    </button>
                </div>

                {error && (
                    <div className="alert alert-error">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="alert alert-success">
                        {success}
                    </div>
                )}

                <div className="search-box">
                    <Search size={17} />

                    <input
                        type="text"
                        placeholder="Search asset, employee, type or status..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="report-summary">
                    <FileText size={18} />
                    <span>
                        {filteredHandovers.length} handover record(s)
                    </span>
                </div>

                <Table
                    columns={columns}
                    rows={filteredHandovers}
                    loading={loading}
                    empty="No handover records found."
                />
            </Panel>
        </div>
    );
}

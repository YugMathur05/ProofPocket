
import { useEffect, useState } from "react";
import {
    ClipboardCheck,
    Plus,
    CheckCircle2,
    XCircle,
    Ban,
    RotateCcw,
    ShieldCheck,
    Upload,
    FileImage,
    X,
    RefreshCw,
    QrCode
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

const MAX_FILES = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

const formatDate = (value) =>
    value
        ? new Date(value).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        })
        : "—";

const formatDateTime = (value) =>
    value
        ? new Date(value).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        })
        : "—";

const formatFileSize = (bytes) => {
    if (!bytes) return "0 Bytes";

    if (bytes < 1024) return `${bytes} Bytes`;

    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const getId = (value) =>
    typeof value === "string"
        ? value
        : value?._id || value?.id || "";

export default function Handovers() {
    const [items, setItems] = useState([]);
    const [assets, setAssets] = useState([]);
    const [members, setMembers] = useState([]);
    const [currentUser, setCurrentUser] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [actionId, setActionId] = useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [search, setSearch] = useState("");
    const [showForm, setShowForm] = useState(false);

    const [inspectionHandover, setInspectionHandover] = useState(null);

    // QR STATES
    const [qrHandover, setQrHandover] = useState(null);
    const [qrData, setQrData] = useState(null);
    const [qrToken, setQrToken] = useState("");
    const [qrGenerating, setQrGenerating] = useState(false);
    const [qrVerifying, setQrVerifying] = useState(false);
    const [qrVerification, setQrVerification] = useState(null);

    // EVIDENCE STATES
    const [evidenceHandover, setEvidenceHandover] = useState(null);
    const [evidenceItems, setEvidenceItems] = useState([]);
    const [evidenceFiles, setEvidenceFiles] = useState([]);
    const [evidenceLoading, setEvidenceLoading] = useState(false);
    const [evidenceUploading, setEvidenceUploading] = useState(false);
    const [verifyingId, setVerifyingId] = useState("");
    const [verificationResults, setVerificationResults] = useState({});

    const [inspectionForm, setInspectionForm] = useState({
        returnCondition: "good",
        inspectionStatus: "passed",
        inspectionNotes: ""
    });

    const [form, setForm] = useState({
        type: "assignment",
        assetId: "",
        senderId: "",
        receiverId: "",
        handoverCondition: "good",
        notes: ""
    });

    const isAdmin = currentUser?.role === "org_admin";
    const isEmployee = currentUser?.role === "employee";

    // LOAD CURRENT USER
    const loadCurrentUser = async () => {
        const response = await api.get("/auth/me");
        const user = response.data?.data?.user;

        if (!user) {
            throw new Error("Unable to identify logged-in user.");
        }

        setCurrentUser(user);
        return user;
    };

    // LOAD HANDOVERS
    const loadHandovers = async () => {
        const response = await api.get("/handovers");
        const data = response.data?.data;

        const handovers = Array.isArray(data)
            ? data
            : data?.handovers || response.data?.handovers || [];

        setItems(handovers);
    };

    // LOAD ADMIN FORM DATA
    const loadFormData = async () => {
        const [assetResponse, memberResponse] = await Promise.all([
            api.get("/assets"),
            api.get("/organizations/members")
        ]);

        const assetData = assetResponse.data?.data;
        const memberData = memberResponse.data?.data;

        const assetList = Array.isArray(assetData)
            ? assetData
            : assetData?.assets || [];

        const memberList = Array.isArray(memberData)
            ? memberData
            : memberData?.members || [];

        setAssets(assetList);
        setMembers(memberList);

        const admin = memberList.find(
            (member) => member.role === "org_admin"
        );

        const employee = memberList.find(
            (member) => member.role === "employee"
        );

        setForm((previous) => ({
            ...previous,
            assetId: previous.assetId || assetList[0]?._id || "",
            senderId: previous.senderId || admin?._id || "",
            receiverId: previous.receiverId || employee?._id || ""
        }));
    };

    // LOAD PAGE
    const load = async () => {
        setLoading(true);
        setError("");

        try {
            const user = await loadCurrentUser();

            const tasks = [loadHandovers()];

            if (user.role === "org_admin") {
                tasks.push(loadFormData());
            }

            await Promise.all(tasks);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    // ADMIN CREATE HANDOVER
    const handleTypeChange = (type) => {
        const admin = members.find(
            (member) => member.role === "org_admin"
        );

        const employee = members.find(
            (member) => member.role === "employee"
        );

        setForm((previous) => ({
            ...previous,
            type,
            senderId: admin?._id || "",
            receiverId: employee?._id || ""
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            await api.post("/handovers", {
                ...form,
                notes: form.notes.trim()
            });

            setSuccess("Handover created successfully.");

            setForm((previous) => ({
                ...previous,
                notes: ""
            }));

            setShowForm(false);
            await loadHandovers();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    // CONFIRM HANDOVER
    const handleConfirm = async (handoverId) => {
        const confirmed = window.confirm(
            "Are you sure you want to confirm this handover?"
        );

        if (!confirmed) return;

        setActionId(handoverId);
        setError("");
        setSuccess("");

        try {
            await api.patch(`/handovers/${handoverId}/confirm`);

            setSuccess("Handover confirmation recorded successfully.");
            await loadHandovers();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setActionId("");
        }
    };

    // REJECT HANDOVER
    const handleReject = async (handoverId) => {
        const reason = window.prompt(
            "Enter the reason for rejecting this handover:"
        );

        if (reason === null) return;

        setActionId(handoverId);
        setError("");
        setSuccess("");

        try {
            await api.patch(`/handovers/${handoverId}/reject`, {
                reason: reason.trim()
            });

            setSuccess("Handover request rejected successfully.");
            await loadHandovers();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setActionId("");
        }
    };

    // CANCEL HANDOVER
    const handleCancel = async (handoverId) => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this pending handover?"
        );

        if (!confirmed) return;

        setActionId(handoverId);
        setError("");
        setSuccess("");

        try {
            await api.patch(`/handovers/${handoverId}/cancel`);

            setSuccess("Handover cancelled successfully.");
            await loadHandovers();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setActionId("");
        }
    };

    // EMPLOYEE INITIATE RETURN
    const handleReturn = async (handover) => {
        const confirmed = window.confirm(
            `Do you want to return ${handover.assetId?.name || "this asset"} to the Admin?`
        );

        if (!confirmed) return;

        const notes = window.prompt(
            "Enter return notes (optional):",
            "Returning assigned asset to organization."
        );

        if (notes === null) return;

        const assetId = getId(handover.assetId);
        const adminId = getId(handover.senderId);
        const employeeId = getId(currentUser);

        if (!assetId || !adminId || !employeeId) {
            setError("Required asset or user information is missing.");
            return;
        }

        setActionId(handover._id);
        setError("");
        setSuccess("");

        try {
            await api.post("/handovers", {
                type: "return",
                assetId,
                senderId: employeeId,
                receiverId: adminId,
                handoverCondition:
                    handover.assetId?.condition || "good",
                notes: notes.trim()
            });

            setSuccess(
                "Return request created successfully. Waiting for Admin confirmation."
            );

            await loadHandovers();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setActionId("");
        }
    };

    // OPEN INSPECTION FORM
    const openInspection = (handover) => {
        setInspectionHandover(handover);

        setInspectionForm({
            returnCondition:
                handover.returnCondition ||
                handover.assetId?.condition ||
                "good",
            inspectionStatus: "passed",
            inspectionNotes: ""
        });

        setError("");
        setSuccess("");
    };

    // SUBMIT RETURN INSPECTION
    const handleInspection = async (event) => {
        event.preventDefault();

        if (!inspectionHandover) return;

        const handoverId = inspectionHandover._id;

        setActionId(handoverId);
        setError("");
        setSuccess("");

        try {
            await api.patch(
                `/handovers/${handoverId}/inspect-return`,
                {
                    returnCondition: inspectionForm.returnCondition,
                    inspectionStatus: inspectionForm.inspectionStatus,
                    inspectionNotes: inspectionForm.inspectionNotes.trim()
                }
            );

            if (inspectionForm.inspectionStatus === "passed") {
                setSuccess(
                    "Return inspection passed. Asset should now be available."
                );
            } else {
                setSuccess(
                    "Inspection failed. The asset remains assigned."
                );
            }

            setInspectionHandover(null);

            await loadHandovers();

            if (isAdmin) {
                await loadFormData();
            }
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setActionId("");
        }
    };

    // ==========================================
    // QR CODE FUNCTIONALITY
    // ==========================================

    // GENERATE QR
    const handleGenerateQR = async (handover) => {
        setQrGenerating(true);
        setError("");
        setSuccess("");
        setQrVerification(null);

        setQrHandover(handover);
        setQrData(null);
        setQrToken("");

        try {
            const response = await api.post(
                `/handovers/${handover._id}/qr`
            );

            const data = response.data?.data;

            if (!data?.qrCode || !data?.qrPayload) {
                throw new Error(
                    "QR code response is incomplete. Please try again."
                );
            }

            setQrData(data);
            setQrToken(data.qrPayload);
            setSuccess("QR code generated successfully.");
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setQrGenerating(false);
        }
    };

    // VERIFY QR TOKEN
    const handleVerifyQR = async (event) => {
        event.preventDefault();

        if (!qrHandover || !qrToken.trim()) {
            setError("Please enter a valid QR token.");
            return;
        }

        setQrVerifying(true);
        setError("");
        setSuccess("");
        setQrVerification(null);

        try {
            const response = await api.post(
                `/handovers/${qrHandover._id}/qr/verify`,
                {
                    token: qrToken.trim()
                }
            );

            const result = response.data?.data;

            setQrVerification(result);

            setSuccess(
                result?.verified
                    ? "QR code verified successfully."
                    : "QR verification failed."
            );
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setQrVerifying(false);
        }
    };

    // CLOSE QR PANEL
    const closeQRPanel = () => {
        if (qrGenerating || qrVerifying) return;

        setQrHandover(null);
        setQrData(null);
        setQrToken("");
        setQrVerification(null);
    };

    // ==========================================
    // EVIDENCE FUNCTIONALITY
    // ==========================================

    // LOAD EVIDENCE FOR A HANDOVER
    const loadEvidence = async (handoverId) => {
        setEvidenceLoading(true);
        setError("");

        try {
            const response = await api.get(
                `/handovers/${handoverId}/evidence`
            );

            const data = response.data?.data;
            const evidence = Array.isArray(data)
                ? data
                : data?.evidence || [];

            setEvidenceItems(evidence);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setEvidenceLoading(false);
        }
    };

    // OPEN EVIDENCE PANEL
    const openEvidence = async (handover) => {
        setEvidenceHandover(handover);
        setEvidenceItems([]);
        setEvidenceFiles([]);
        setVerificationResults({});
        setError("");
        setSuccess("");

        await loadEvidence(handover._id);
    };

    // CLOSE EVIDENCE PANEL
    const closeEvidence = () => {
        if (evidenceUploading || verifyingId || evidenceLoading) {
            return;
        }

        setEvidenceHandover(null);
        setEvidenceItems([]);
        setEvidenceFiles([]);
        setVerificationResults({});
    };

    // VALIDATE SELECTED FILES
    const handleEvidenceFiles = (event) => {
        const files = Array.from(event.target.files || []);

        setError("");
        setSuccess("");

        if (files.length === 0) {
            setEvidenceFiles([]);
            return;
        }

        if (files.length > MAX_FILES) {
            setError("You can upload a maximum of 5 images at once.");
            event.target.value = "";
            setEvidenceFiles([]);
            return;
        }

        for (const file of files) {
            if (!ALLOWED_TYPES.includes(file.type)) {
                setError(
                    `${file.name}: Only JPEG, PNG and WEBP images are allowed.`
                );
                event.target.value = "";
                setEvidenceFiles([]);
                return;
            }

            if (file.size > MAX_FILE_SIZE) {
                setError(
                    `${file.name}: File size must not exceed 5 MB.`
                );
                event.target.value = "";
                setEvidenceFiles([]);
                return;
            }
        }

        setEvidenceFiles(files);
    };

    // UPLOAD EVIDENCE
    const handleEvidenceUpload = async (event) => {
        event.preventDefault();

        if (!evidenceHandover || evidenceFiles.length === 0) {
            setError("Please select at least one image.");
            return;
        }

        const formData = new FormData();

        evidenceFiles.forEach((file) => {
            formData.append("files", file);
        });

        setEvidenceUploading(true);
        setError("");
        setSuccess("");

        try {
            const response = await api.post(
                `/handovers/${evidenceHandover._id}/evidence`,
                formData
            );

            const uploadedCount =
                response.data?.results || evidenceFiles.length;

            setSuccess(
                `${uploadedCount} evidence file(s) uploaded successfully.`
            );

            setEvidenceFiles([]);

            await loadEvidence(evidenceHandover._id);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setEvidenceUploading(false);
        }
    };

    // VERIFY EVIDENCE INTEGRITY
    const handleVerifyEvidence = async (evidenceId) => {
        if (!evidenceHandover) return;

        setVerifyingId(evidenceId);
        setError("");
        setSuccess("");

        try {
            const response = await api.get(
                `/handovers/${evidenceHandover._id}/evidence/${evidenceId}/verify`
            );

            const result = response.data?.data;

            setVerificationResults((previous) => ({
                ...previous,
                [evidenceId]: result
            }));

            setSuccess(
                result?.integrityVerified
                    ? "Evidence integrity verified successfully."
                    : "Evidence integrity verification failed."
            );
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setVerifyingId("");
        }
    };

    // GET PERMITTED ACTIONS
    const getActions = (handover) => {
        if (!currentUser || handover.status !== "pending") {
            return {
                canConfirm: false,
                canReject: false,
                canCancel: false
            };
        }

        const userId = getId(currentUser);
        const senderId = getId(handover.senderId);
        const receiverId = getId(handover.receiverId);
        const requesterId = getId(handover.requestedBy);

        const isSender = userId === senderId;
        const isReceiver = userId === receiverId;
        const isRequester = userId === requesterId;

        return {
            canConfirm:
                (isSender && !handover.senderConfirmation?.confirmed) ||
                (isReceiver && !handover.receiverConfirmation?.confirmed),

            canReject: isReceiver,

            canCancel: isAdmin || isRequester
        };
    };

    // EMPLOYEE RETURN ELIGIBILITY
    const canInitiateReturn = (handover) => {
        if (!isEmployee || !currentUser) return false;

        const employeeId = getId(currentUser);
        const receiverId = getId(handover.receiverId);

        return (
            handover.status === "completed" &&
            handover.type === "assignment" &&
            receiverId === employeeId &&
            handover.assetId?.status === "assigned"
        );
    };

    // ADMIN INSPECTION ELIGIBILITY
    const canInspectReturn = (handover) => {
        return (
            isAdmin &&
            handover.type === "return" &&
            handover.status === "pending" &&
            handover.senderConfirmation?.confirmed &&
            handover.receiverConfirmation?.confirmed &&
            ["pending", "failed"].includes(handover.inspectionStatus)
        );
    };

    // SEARCH
    const rows = items.filter((handover) =>
        `${handover.type} ${handover.status} ${handover.assetId?.name || ""
            } ${handover.assetId?.assetCode || ""} ${handover.senderId?.name || ""
            } ${handover.receiverId?.name || ""}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    // RENDER
    return (
        <div className="page-stack">
            <PageHeader
                title={isEmployee ? "My Handovers" : "Handover management"}
                description={
                    isEmployee
                        ? "View and manage handovers in which you are a participant."
                        : "Follow each assignment, transfer and return through its confirmation lifecycle."
                }
            />

            {error && (
                <div className="inline-error">{error}</div>
            )}

            {success && (
                <div className="inline-success">{success}</div>
            )}

            {isAdmin && (
                <div style={{
                    display: "flex",
                    justifyContent: "flex-end"
                }}>
                    <button
                        className="btn btn-primary"
                        onClick={() => {
                            setError("");
                            setSuccess("");
                            setShowForm(!showForm);
                        }}
                    >
                        <Plus size={17} />
                        Create handover
                    </button>
                </div>
            )}

            {/* ADMIN CREATE FORM */}
            {isAdmin && showForm && (
                <Panel
                    title="Create handover"
                    subtitle="Register a new asset handover request."
                >
                    <form onSubmit={handleSubmit}>
                        <div style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                            gap: "18px"
                        }}>
                            <label className="field">
                                <span>Handover type</span>
                                <select
                                    value={form.type}
                                    onChange={(e) =>
                                        handleTypeChange(e.target.value)
                                    }
                                    required
                                >
                                    <option value="assignment">Assignment</option>
                                    <option value="transfer">Transfer</option>
                                </select>
                            </label>

                            <label className="field">
                                <span>Select asset</span>
                                <select
                                    value={form.assetId}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            assetId: e.target.value
                                        })
                                    }
                                    required
                                >
                                    <option value="">Choose an asset</option>
                                    {assets.map((asset) => (
                                        <option key={asset._id} value={asset._id}>
                                            {asset.name} ({asset.assetCode}) - {asset.status}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="field">
                                <span>Sender</span>
                                <select
                                    value={form.senderId}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            senderId: e.target.value
                                        })
                                    }
                                    required
                                >
                                    <option value="">Select sender</option>
                                    {members.map((member) => (
                                        <option key={member._id} value={member._id}>
                                            {member.name} ({member.role})
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="field">
                                <span>Receiver</span>
                                <select
                                    value={form.receiverId}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            receiverId: e.target.value
                                        })
                                    }
                                    required
                                >
                                    <option value="">Select receiver</option>
                                    {members.map((member) => (
                                        <option key={member._id} value={member._id}>
                                            {member.name} ({member.role})
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="field">
                                <span>Handover condition</span>
                                <select
                                    value={form.handoverCondition}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            handoverCondition: e.target.value
                                        })
                                    }
                                >
                                    <option value="new">New</option>
                                    <option value="good">Good</option>
                                    <option value="fair">Fair</option>
                                    <option value="damaged">Damaged</option>
                                </select>
                            </label>

                            <label className="field">
                                <span>Notes</span>
                                <textarea
                                    rows="3"
                                    maxLength="1000"
                                    value={form.notes}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            notes: e.target.value
                                        })
                                    }
                                    placeholder="Enter handover details..."
                                />
                            </label>
                        </div>

                        <div style={{
                            display: "flex",
                            gap: "10px",
                            marginTop: "20px"
                        }}>
                            <button
                                type="button"
                                className="btn"
                                onClick={() => setShowForm(false)}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={saving}
                            >
                                {saving ? "Creating..." : "Create handover"}
                            </button>
                        </div>
                    </form>
                </Panel>
            )}

            {/* RETURN INSPECTION FORM */}
            {isAdmin && inspectionHandover && (
                <Panel
                    title="Inspect returned asset"
                    subtitle={`Inspect ${inspectionHandover.assetId?.name || "returned asset"} before making it available again.`}
                >
                    <form onSubmit={handleInspection}>
                        <div style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                            gap: "18px"
                        }}>
                            <label className="field">
                                <span>Returned asset condition</span>
                                <select
                                    value={inspectionForm.returnCondition}
                                    onChange={(e) =>
                                        setInspectionForm({
                                            ...inspectionForm,
                                            returnCondition: e.target.value
                                        })
                                    }
                                    required
                                >
                                    <option value="new">New</option>
                                    <option value="good">Good</option>
                                    <option value="fair">Fair</option>
                                    <option value="damaged">Damaged</option>
                                </select>
                            </label>

                            <label className="field">
                                <span>Inspection result</span>
                                <select
                                    value={inspectionForm.inspectionStatus}
                                    onChange={(e) =>
                                        setInspectionForm({
                                            ...inspectionForm,
                                            inspectionStatus: e.target.value
                                        })
                                    }
                                    required
                                >
                                    <option value="passed">Pass</option>
                                    <option value="failed">Fail</option>
                                </select>
                            </label>

                            <label className="field" style={{
                                gridColumn: "1 / -1"
                            }}>
                                <span>Inspection notes</span>
                                <textarea
                                    rows="4"
                                    maxLength="1000"
                                    value={inspectionForm.inspectionNotes}
                                    onChange={(e) =>
                                        setInspectionForm({
                                            ...inspectionForm,
                                            inspectionNotes: e.target.value
                                        })
                                    }
                                    placeholder="Describe the asset's condition and inspection observations..."
                                />
                            </label>
                        </div>

                        <div style={{
                            display: "flex",
                            gap: "10px",
                            marginTop: "20px"
                        }}>
                            <button
                                type="button"
                                className="btn"
                                onClick={() => setInspectionHandover(null)}
                                disabled={actionId === inspectionHandover._id}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={actionId === inspectionHandover._id}
                            >
                                <ShieldCheck size={16} />
                                {actionId === inspectionHandover._id
                                    ? "Submitting..."
                                    : "Submit inspection"}
                            </button>
                        </div>
                    </form>
                </Panel>
            )}

            {/* QR CODE PANEL */}
            {qrHandover && (
                <Panel
                    title="Handover QR verification"
                    subtitle={`${qrHandover.assetId?.name || "Asset"} · ${qrHandover.type} · ${qrHandover.status}`}
                    action={
                        <button
                            type="button"
                            className="btn"
                            onClick={closeQRPanel}
                            disabled={qrGenerating || qrVerifying}
                        >
                            <X size={16} />
                            Close
                        </button>
                    }
                >
                    {qrGenerating ? (
                        <p>Generating secure QR code...</p>
                    ) : qrData ? (
                        <div style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                            gap: "24px",
                            alignItems: "start"
                        }}>
                            <div style={{
                                textAlign: "center",
                                border: "1px solid var(--border-color, #ddd)",
                                borderRadius: "12px",
                                padding: "20px"
                            }}>
                                <h3 style={{ marginTop: 0 }}>
                                    Generated QR Code
                                </h3>

                                <img
                                    src={qrData.qrCode}
                                    alt="Handover verification QR code"
                                    style={{
                                        width: "100%",
                                        maxWidth: "300px",
                                        display: "block",
                                        margin: "0 auto"
                                    }}
                                />

                                <p style={{
                                    fontSize: "13px",
                                    color: "var(--text-muted, #777)",
                                    marginBottom: 0
                                }}>
                                    Scan this QR code to read its verification token.
                                </p>

                                <p style={{
                                    fontSize: "12px",
                                    marginTop: "12px"
                                }}>
                                    <strong>Expires:</strong>{" "}
                                    {formatDateTime(qrData.expiresAt)}
                                </p>
                            </div>

                            <div>
                                <h3 style={{ marginTop: 0 }}>
                                    Verify QR Token
                                </h3>

                                <p style={{
                                    color: "var(--text-muted, #777)",
                                    fontSize: "13px"
                                }}>
                                    For this initial test, the generated token
                                    is filled automatically. You can also paste
                                    a token obtained by scanning the QR code.
                                </p>

                                <form onSubmit={handleVerifyQR}>
                                    <label className="field">
                                        <span>QR verification token</span>
                                        <textarea
                                            rows="4"
                                            value={qrToken}
                                            onChange={(e) => {
                                                setQrToken(e.target.value);
                                                setQrVerification(null);
                                            }}
                                            placeholder="Paste QR token here..."
                                            required
                                        />
                                    </label>

                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        disabled={
                                            qrVerifying ||
                                            !qrToken.trim()
                                        }
                                        style={{ marginTop: "12px" }}
                                    >
                                        <ShieldCheck size={16} />
                                        {qrVerifying
                                            ? "Verifying..."
                                            : "Verify QR"}
                                    </button>
                                </form>

                                {qrVerification && (
                                    <div style={{
                                        marginTop: "18px",
                                        padding: "14px",
                                        borderRadius: "9px",
                                        border: "1px solid #16a34a",
                                        background: "rgba(22, 163, 74, 0.08)"
                                    }}>
                                        <strong style={{ color: "#15803d" }}>
                                            QR verification successful
                                        </strong>

                                        <p style={{ fontSize: "13px" }}>
                                            {qrVerification.message}
                                        </p>

                                        <p style={{ fontSize: "13px" }}>
                                            <strong>Asset:</strong>{" "}
                                            {qrVerification.asset?.name || "—"}
                                        </p>

                                        <p style={{ fontSize: "13px" }}>
                                            <strong>Asset code:</strong>{" "}
                                            {qrVerification.asset?.assetCode || "—"}
                                        </p>

                                        <p style={{ fontSize: "13px" }}>
                                            <strong>Sender:</strong>{" "}
                                            {qrVerification.sender?.name || "—"}
                                        </p>

                                        <p style={{ fontSize: "13px" }}>
                                            <strong>Receiver:</strong>{" "}
                                            {qrVerification.receiver?.name || "—"}
                                        </p>

                                        <p style={{ fontSize: "13px" }}>
                                            <strong>Handover status:</strong>{" "}
                                            {qrVerification.handover?.status || "—"}
                                        </p>

                                        <p style={{ fontSize: "12px", marginBottom: 0 }}>
                                            QR verification does not automatically
                                            complete the handover.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <p>QR code could not be loaded.</p>
                    )}
                </Panel>
            )}

            {/* EVIDENCE PANEL */}
            {evidenceHandover && (
                <Panel
                    title="Handover evidence"
                    subtitle={`${evidenceHandover.assetId?.name || "Asset"} · ${evidenceHandover.type} · ${evidenceHandover.status}`}
                    action={
                        <button
                            type="button"
                            className="btn"
                            onClick={closeEvidence}
                            disabled={evidenceUploading || !!verifyingId || evidenceLoading}
                            title="Close evidence panel"
                        >
                            <X size={16} />
                            Close
                        </button>
                    }
                >
                    <div style={{
                        display: "grid",
                        gap: "20px"
                    }}>
                        <div>
                            <h3 style={{ marginTop: 0 }}>
                                Upload evidence
                            </h3>

                            <p style={{
                                color: "var(--text-muted, #777)",
                                fontSize: "13px",
                                marginBottom: "14px"
                            }}>
                                Upload up to 5 JPEG, PNG or WEBP images.
                                Maximum size is 5 MB per image.
                            </p>

                            <form onSubmit={handleEvidenceUpload}>
                                <label className="field">
                                    <span>Select images</span>
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        multiple
                                        onChange={handleEvidenceFiles}
                                        disabled={evidenceUploading}
                                    />
                                </label>

                                {evidenceFiles.length > 0 && (
                                    <div style={{
                                        marginTop: "12px",
                                        fontSize: "13px"
                                    }}>
                                        <strong>
                                            Selected files ({evidenceFiles.length}/5)
                                        </strong>

                                        {evidenceFiles.map((file, index) => (
                                            <div
                                                key={`${file.name}-${index}`}
                                                style={{
                                                    display: "flex",
                                                    justifyContent: "space-between",
                                                    gap: "12px",
                                                    padding: "7px 0",
                                                    borderBottom: "1px solid var(--border-color, #eee)"
                                                }}
                                            >
                                                <span>{file.name}</span>
                                                <span>{formatFileSize(file.size)}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={
                                        evidenceUploading ||
                                        evidenceFiles.length === 0
                                    }
                                    style={{ marginTop: "14px" }}
                                >
                                    <Upload size={16} />
                                    {evidenceUploading
                                        ? "Uploading..."
                                        : "Upload evidence"}
                                </button>
                            </form>
                        </div>

                        <div style={{
                            borderTop: "1px solid var(--border-color, #eee)",
                            paddingTop: "18px"
                        }}>
                            <div style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                gap: "12px",
                                marginBottom: "14px",
                                flexWrap: "wrap"
                            }}>
                                <div>
                                    <h3 style={{ margin: 0 }}>
                                        Uploaded evidence
                                    </h3>
                                    <p style={{
                                        margin: "5px 0 0",
                                        color: "var(--text-muted, #777)",
                                        fontSize: "13px"
                                    }}>
                                        {evidenceItems.length} file(s) attached
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    className="btn"
                                    onClick={() => loadEvidence(evidenceHandover._id)}
                                    disabled={evidenceLoading}
                                >
                                    <RefreshCw size={15} />
                                    Refresh
                                </button>
                            </div>

                            {evidenceLoading ? (
                                <p>Loading evidence...</p>
                            ) : evidenceItems.length === 0 ? (
                                <div style={{
                                    textAlign: "center",
                                    padding: "28px 12px",
                                    border: "1px dashed var(--border-color, #ccc)",
                                    borderRadius: "10px"
                                }}>
                                    <FileImage size={30} />
                                    <p style={{ marginBottom: 0 }}>
                                        No evidence uploaded yet.
                                    </p>
                                </div>
                            ) : (
                                <div style={{
                                    display: "grid",
                                    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                                    gap: "16px"
                                }}>
                                    {evidenceItems.map((evidence) => {
                                        const verification =
                                            verificationResults[evidence._id];

                                        const isVerified =
                                            verification?.integrityVerified;

                                        return (
                                            <div
                                                key={evidence._id}
                                                style={{
                                                    border: "1px solid var(--border-color, #ddd)",
                                                    borderRadius: "10px",
                                                    overflow: "hidden",
                                                    minWidth: 0
                                                }}
                                            >
                                                <a
                                                    href={evidence.secureUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    title="Open original image"
                                                >
                                                    <img
                                                        src={evidence.secureUrl}
                                                        alt={evidence.fileName}
                                                        style={{
                                                            width: "100%",
                                                            height: "155px",
                                                            objectFit: "cover",
                                                            display: "block"
                                                        }}
                                                    />
                                                </a>

                                                <div style={{ padding: "12px" }}>
                                                    <strong style={{
                                                        display: "block",
                                                        overflowWrap: "anywhere",
                                                        fontSize: "13px"
                                                    }}>
                                                        {evidence.fileName}
                                                    </strong>

                                                    <p style={{
                                                        fontSize: "12px",
                                                        color: "var(--text-muted, #777)",
                                                        margin: "7px 0"
                                                    }}>
                                                        {formatFileSize(evidence.fileSize)}
                                                        {" · "}
                                                        {evidence.format?.toUpperCase()}
                                                    </p>

                                                    <p style={{
                                                        fontSize: "12px",
                                                        color: "var(--text-muted, #777)",
                                                        margin: "5px 0"
                                                    }}>
                                                        Uploaded by:{" "}
                                                        {evidence.uploadedBy?.name || "Unknown"}
                                                    </p>

                                                    <p style={{
                                                        fontSize: "12px",
                                                        color: "var(--text-muted, #777)",
                                                        margin: "5px 0 12px"
                                                    }}>
                                                        {formatDate(evidence.createdAt)}
                                                    </p>

                                                    <button
                                                        type="button"
                                                        className="btn btn-primary"
                                                        style={{ width: "100%" }}
                                                        disabled={verifyingId === evidence._id}
                                                        onClick={() =>
                                                            handleVerifyEvidence(evidence._id)
                                                        }
                                                    >
                                                        <ShieldCheck size={15} />
                                                        {verifyingId === evidence._id
                                                            ? "Verifying..."
                                                            : "Verify integrity"}
                                                    </button>

                                                    {verification && (
                                                        <div style={{
                                                            marginTop: "10px",
                                                            padding: "9px",
                                                            borderRadius: "7px",
                                                            background: isVerified
                                                                ? "rgba(22, 163, 74, 0.10)"
                                                                : "rgba(220, 38, 38, 0.10)",
                                                            color: isVerified
                                                                ? "#15803d"
                                                                : "#dc2626",
                                                            fontSize: "12px"
                                                        }}>
                                                            <strong>
                                                                {isVerified
                                                                    ? "Integrity verified"
                                                                    : "Integrity check failed"}
                                                            </strong>

                                                            <p style={{ margin: "5px 0 0" }}>
                                                                {verification.message}
                                                            </p>

                                                            <p style={{
                                                                margin: "5px 0 0",
                                                                overflowWrap: "anywhere"
                                                            }}>
                                                                Size match:{" "}
                                                                {verification.sizeMatches
                                                                    ? "Yes"
                                                                    : "No"}
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </Panel>
            )}

            {/* STATISTICS */}
            <div className="stats-grid compact-stats">
                <Mini label="Total handovers" value={items.length} />

                <Mini
                    label="Completed"
                    value={items.filter((x) => x.status === "completed").length}
                />

                <Mini
                    label="Pending"
                    value={items.filter((x) => x.status === "pending").length}
                />

                <Mini
                    label="Rejected"
                    value={items.filter((x) => x.status === "rejected").length}
                />
            </div>

            {/* HANDOVER RECORDS */}
            <Panel
                title={isEmployee ? "My handover records" : "Handover records"}
                subtitle="Latest requests and their current status"
                action={
                    <div className="panel-actions">
                        <SearchBox
                            value={search}
                            onChange={setSearch}
                            placeholder="Search handovers"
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
                    rows={rows}
                    empty="No handover records found."
                    columns={[
                        {
                            key: "assetId",
                            label: "Asset",
                            render: (value) => (
                                <div className="asset-cell">
                                    <div className="table-avatar">
                                        <ClipboardCheck size={15} />
                                    </div>
                                    <div>
                                        <strong>{value?.name || "Unknown asset"}</strong>
                                        <span>{value?.assetCode || "—"}</span>
                                    </div>
                                </div>
                            )
                        },
                        {
                            key: "type",
                            label: "Type",
                            render: (value) => (
                                <span className="type-label">{value}</span>
                            )
                        },
                        {
                            key: "senderId",
                            label: "From",
                            render: (value) => value?.name || "—"
                        },
                        {
                            key: "receiverId",
                            label: "To",
                            render: (value) => value?.name || "—"
                        },
                        {
                            key: "status",
                            label: "Status",
                            render: (value) => <StatusBadge status={value} />
                        },
                        {
                            key: "createdAt",
                            label: "Created",
                            render: formatDate
                        },
                        {
                            key: "_id",
                            label: "Actions",
                            render: (value) => {
                                const handover = items.find(
                                    (item) => item._id === value
                                );

                                if (!handover) return "—";

                                const actions = getActions(handover);
                                const busy = actionId === handover._id;
                                const showReturn = canInitiateReturn(handover);
                                const showInspection = canInspectReturn(handover);

                                const canGenerateQR =
                                    isAdmin &&
                                    !["rejected", "cancelled"].includes(
                                        handover.status
                                    );

                                return (
                                    <div style={{
                                        display: "flex",
                                        gap: "6px",
                                        flexWrap: "wrap"
                                    }}>
                                        {canGenerateQR && (
                                            <button
                                                className="btn"
                                                disabled={busy || qrGenerating}
                                                onClick={() =>
                                                    handleGenerateQR(handover)
                                                }
                                                title="Generate handover verification QR"
                                            >
                                                <QrCode size={14} />
                                                Generate QR
                                            </button>
                                        )}

                                        <button
                                            className="btn"
                                            disabled={busy || evidenceUploading}
                                            onClick={() => openEvidence(handover)}
                                            title="Upload and view handover evidence"
                                        >
                                            <FileImage size={14} />
                                            Evidence
                                        </button>

                                        {showReturn && (
                                            <button
                                                className="btn btn-primary"
                                                disabled={busy}
                                                onClick={() =>
                                                    handleReturn(handover)
                                                }
                                                title="Initiate asset return"
                                            >
                                                <RotateCcw size={14} />
                                                {busy ? "..." : "Initiate Return"}
                                            </button>
                                        )}

                                        {showInspection && (
                                            <button
                                                className="btn btn-primary"
                                                disabled={busy}
                                                onClick={() =>
                                                    openInspection(handover)
                                                }
                                                title="Inspect returned asset"
                                            >
                                                <ShieldCheck size={14} />
                                                Inspect Return
                                            </button>
                                        )}

                                        {actions.canConfirm && (
                                            <button
                                                className="btn btn-primary"
                                                disabled={busy}
                                                onClick={() =>
                                                    handleConfirm(handover._id)
                                                }
                                                title="Confirm handover"
                                            >
                                                <CheckCircle2 size={14} />
                                                {busy ? "..." : "Confirm"}
                                            </button>
                                        )}

                                        {actions.canReject && (
                                            <button
                                                className="btn"
                                                disabled={busy}
                                                onClick={() =>
                                                    handleReject(handover._id)
                                                }
                                                title="Reject handover"
                                            >
                                                <XCircle size={14} />
                                                Reject
                                            </button>
                                        )}

                                        {actions.canCancel && (
                                            <button
                                                className="btn"
                                                disabled={busy}
                                                onClick={() =>
                                                    handleCancel(handover._id)
                                                }
                                                title="Cancel handover"
                                            >
                                                <Ban size={14} />
                                                Cancel
                                            </button>
                                        )}
                                    </div>
                                );
                            }
                        }
                    ]}
                />
            </Panel>
        </div>
    );
}

// STATISTICS CARD
function Mini({ label, value }) {
    return (
        <div className="mini-stat">
            <div className="mini-stat-icon">
                <ClipboardCheck size={17} />
            </div>
            <div>
                <strong>{value}</strong>
                <span>{label}</span>
            </div>
        </div>
    );
}


import { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Package,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  UserRound
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  BarChart,
  Bar
} from "recharts";

import api, { getErrorMessage } from "../api";

import {
  PageHeader,
  Panel,
  StatCard,
  StatusBadge,
  Table,
  ErrorState
} from "../components/UI";

const compactDate = value =>
  new Date(value + "T00:00:00").toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short"
  });

const dateTime = value =>
  value
    ? new Date(value).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit"
    })
    : "—";

// ==========================================
// ADMIN DASHBOARD
// ==========================================

function AdminDashboard({ user, data, loading, load }) {
  const [range, setRange] = useState("last7Days");

  const assets = data?.assets || {};
  const handovers = data?.handovers || {};
  const disputes = data?.disputes || {};
  const analytics = data?.analytics || {};

  const chartData = (analytics[range] || []).map(d => ({
    ...d,
    label: compactDate(d.date)
  }));

  const typeData = Object.entries(
    analytics.handoverTypes || {}
  ).map(([type, value]) => ({
    type: type[0].toUpperCase() + type.slice(1),
    total: value.total,
    completed: value.completed
  }));

  const recent = (data?.recentHandovers || []).map(h => ({
    ...h,
    assetName: h.assetId?.name || "Unknown asset",
    assetCode: h.assetId?.assetCode || "—",
    person: h.receiverId?.name || "—"
  }));

  return (
    <div className="page-stack">
      <PageHeader
        title={`Good morning, ${user?.name?.split(" ")[0] || "there"}`}
        description="Here's what's happening across your asset operations today."
        action={false}
      />

      <div className="welcome-strip">
        <div className="welcome-icon">
          <ShieldCheck size={21} />
        </div>

        <div>
          <strong>Workspace overview</strong>
          <span>
            Monitor assets, handovers and accountability from one place.
          </span>
        </div>

        <button className="subtle-action" onClick={load}>
          <RefreshCw size={15} /> Sync data
        </button>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Total assets"
          value={assets.total ?? "—"}
          note={`${assets.available || 0} currently available`}
          icon={Package}
          tone="blue"
        />

        <StatCard
          label="Completed handovers"
          value={handovers.completed ?? "—"}
          note={`${handovers.pending || 0} awaiting action`}
          icon={CheckCircle2}
          tone="green"
        />

        <StatCard
          label="Pending handovers"
          value={handovers.pending ?? "—"}
          note={`${handovers.cancelled || 0} cancelled`}
          icon={Clock3}
          tone="amber"
        />

        <StatCard
          label="Open disputes"
          value={disputes.open ?? "—"}
          note={`${disputes.total || 0} total disputes`}
          icon={AlertTriangle}
          tone="rose"
        />
      </div>

      <div className="dashboard-grid">
        <Panel
          title="Handover activity"
          subtitle="New handovers created over time"
          className="chart-panel"
          action={
            <div className="segmented">
              <button
                className={range === "last7Days" ? "selected" : ""}
                onClick={() => setRange("last7Days")}
              >
                7 days
              </button>

              <button
                className={range === "last30Days" ? "selected" : ""}
                onClick={() => setRange("last30Days")}
              >
                30 days
              </button>
            </div>
          }
        >
          <div className="chart-legend">
            <span>
              <i className="legend-dot blue-dot" />
              Total handovers
            </span>

            <span>
              <i className="legend-dot green-dot" />
              Completed
            </span>
          </div>

          <div className="chart-area">
            {loading ? (
              <div className="chart-loading">
                Loading analytics...
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <CartesianGrid
                    stroke="#edf0f5"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11 }}
                  />

                  <YAxis allowDecimals={false} />

                  <Tooltip />

                  <Area
                    type="monotone"
                    dataKey="total"
                    name="Total"
                    stroke="#5278ed"
                    fill="#5278ed"
                  />

                  <Area
                    type="monotone"
                    dataKey="completed"
                    name="Completed"
                    stroke="#20a879"
                    fill="transparent"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </Panel>

        <Panel
          title="Asset distribution"
          subtitle="Current asset status"
        >
          <div className="asset-total">
            <strong>{assets.total ?? 0}</strong>
            <span>Total assets tracked</span>
          </div>

          <div className="distribution-list">
            {[
              ["Available", assets.available],
              ["Assigned", assets.assigned],
              ["Maintenance", assets.maintenance],
              ["Retired", assets.retired]
            ].map(([label, value]) => (
              <div className="distribution-item" key={label}>
                <div>
                  <span>{label}</span>
                  <strong>{value || 0}</strong>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="dashboard-grid">
        <Panel
          title="Handover breakdown"
          subtitle="Assignment, transfer and return"
        >
          <div className="type-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={typeData}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="type" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="total" name="Total" fill="#6686ef" />
                <Bar
                  dataKey="completed"
                  name="Completed"
                  fill="#35b88c"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel
          title="Dispute snapshot"
          subtitle="Current dispute outcomes"
        >
          <div className="dispute-summary">
            <strong>{disputes.total || 0}</strong>
            <span>Total disputes</span>

            <p>Resolved: {disputes.resolved || 0}</p>
            <p>Rejected: {disputes.rejected || 0}</p>
            <p>Open: {disputes.open || 0}</p>
          </div>
        </Panel>
      </div>

      <Panel
        title="Recent handovers"
        subtitle="Latest activity across your organization"
        action={
          <a className="text-link" href="/handovers">
            View all <ArrowUpRight size={14} />
          </a>
        }
      >
        <Table
          loading={loading}
          rows={recent}
          empty="No handovers recorded yet."
          columns={[
            {
              key: "assetName",
              label: "Asset"
            },
            {
              key: "type",
              label: "Type"
            },
            {
              key: "person",
              label: "Receiver"
            },
            {
              key: "status",
              label: "Status",
              render: value => <StatusBadge status={value} />
            },
            {
              key: "createdAt",
              label: "Requested",
              render: value => dateTime(value)
            }
          ]}
        />
      </Panel>

      <Panel
        title="Recent audit activity"
        subtitle="Important workspace events"
      >
        <div className="activity-list">
          {(data?.recentActivities || []).slice(0, 5).map(activity => (
            <div className="activity-row" key={activity._id}>
              <Activity size={16} />

              <div>
                <strong>
                  {activity.description || activity.action}
                </strong>

                <span>
                  {activity.performedBy?.name || "System"}
                </span>
              </div>

              <time>{dateTime(activity.createdAt)}</time>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

// ==========================================
// EMPLOYEE DASHBOARD
// ==========================================

function EmployeeDashboard({ user, data, loading, load }) {
  const handovers = data?.handovers || {};

  const recent = (data?.recentHandovers || []).map(h => ({
    ...h,
    assetName: h.assetId?.name || "Unknown asset",
    assetCode: h.assetId?.assetCode || "—",
    otherPerson:
      h.senderId?._id === user?._id
        ? h.receiverId?.name || "—"
        : h.senderId?.name || "—"
  }));

  return (
    <div className="page-stack">
      <PageHeader
        title={`Welcome, ${user?.name?.split(" ")[0] || "Employee"}`}
        description="Track your personal asset handovers and requests."
        action={false}
      />

      <div className="welcome-strip">
        <div className="welcome-icon">
          <UserRound size={21} />
        </div>

        <div>
          <strong>Employee workspace</strong>
          <span>
            View your handover records and pending requests.
          </span>
        </div>

        <button className="subtle-action" onClick={load}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      <div className="stats-grid">
        <StatCard
          label="My handovers"
          value={handovers.total ?? 0}
          note="Total related records"
          icon={Package}
          tone="blue"
        />

        <StatCard
          label="Pending"
          value={handovers.pending ?? 0}
          note="Awaiting action"
          icon={Clock3}
          tone="amber"
        />

        <StatCard
          label="Completed"
          value={handovers.completed ?? 0}
          note="Successfully completed"
          icon={CheckCircle2}
          tone="green"
        />

        <StatCard
          label="Rejected"
          value={handovers.rejected ?? 0}
          note="Rejected handover requests"
          icon={AlertTriangle}
          tone="rose"
        />
      </div>

      <Panel
        title="My recent handovers"
        subtitle="Only handovers where you are sender or receiver"
      >
        <Table
          loading={loading}
          rows={recent}
          empty="No handover records found for your account."
          columns={[
            {
              key: "assetName",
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
              key: "type",
              label: "Type"
            },
            {
              key: "otherPerson",
              label: "Other person"
            },
            {
              key: "status",
              label: "Status",
              render: value => <StatusBadge status={value} />
            },
            {
              key: "createdAt",
              label: "Date",
              render: value => dateTime(value)
            }
          ]}
        />
      </Panel>

      <Panel
        title="My workspace"
        subtitle="Your account information"
      >
        <div className="activity-row">
          <UserRound size={20} />

          <div>
            <strong>{user?.name}</strong>
            <span>{user?.email}</span>
          </div>

          <span className="role-tag">Employee</span>
        </div>

        <div className="mini-note">
          <ShieldCheck size={15} />
          Your dashboard only displays your related handover records.
        </div>
      </Panel>
    </div>
  );
}

// ==========================================
// MAIN DASHBOARD
// ==========================================

export default function Dashboard({ user }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/dashboard/overview");
      setData(response.data?.data || response.data);
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (error && !data) {
    return (
      <ErrorState
        message={error}
        onRetry={load}
      />
    );
  }

  if (user?.role === "employee") {
    return (
      <EmployeeDashboard
        user={user}
        data={data}
        loading={loading}
        load={load}
      />
    );
  }

  return (
    <AdminDashboard
      user={user}
      data={data}
      loading={loading}
      load={load}
    />
  );
}

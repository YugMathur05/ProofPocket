import { Search, Plus, RefreshCw, X, LoaderCircle, Inbox } from "lucide-react";

export function PageHeader({ eyebrow="PROOFPOCKET WORKSPACE", title, description, action, onAction, actionLabel="Create new" }) {
  return <div className="page-heading">
    <div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>
    {action && <button className="btn btn-primary" onClick={onAction}><Plus size={17}/>{actionLabel}</button>}
  </div>;
}
export function Panel({ title, subtitle, action, children, className="" }) {
  return <section className={`panel ${className}`}><div className="panel-heading"><div><h3>{title}</h3>{subtitle && <p>{subtitle}</p>}</div>{action}</div>{children}</section>;
}
export function StatCard({ label, value, note, icon: Icon, tone="blue", trend }) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><div className={`stat-icon ${tone}`}><Icon size={19}/></div></div><div className="stat-value">{value ?? "—"}</div><div className="stat-foot">{trend && <span className="trend">{trend}</span>}<span>{note}</span></div></div>;
}
export function StatusBadge({ status }) {
  const value = String(status || "unknown").toLowerCase().replaceAll("_"," ");
  return <span className={`status-badge ${value.replaceAll(" ","-")}`}>{value}</span>;
}
export function SearchBox({ value, onChange, placeholder="Search…" }) {
  return <div className="search-box"><Search size={16}/><input value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}/></div>;
}
export function Table({ columns, rows, empty="Nothing here yet.", loading=false }) {
  if (loading) return <div className="table-state"><LoaderCircle className="spin"/><span>Loading records…</span></div>;
  if (!rows?.length) return <div className="table-state"><Inbox size={25}/><strong>{empty}</strong><span>New records will appear here.</span></div>;
  return <div className="table-wrap"><table><thead><tr>{columns.map(c=><th key={c.key}>{c.label}</th>)}</tr></thead><tbody>{rows.map((row,i)=><tr key={row._id || i}>{columns.map(c=><td key={c.key}>{c.render ? c.render(row[c.key],row) : (row[c.key] ?? "—")}</td>)}</tr>)}</tbody></table></div>;
}
export function Modal({ title, onClose, children, footer }) {
  return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}><div className="modal"><div className="modal-head"><h3>{title}</h3><button className="icon-button" onClick={onClose}><X size={18}/></button></div><div className="modal-body">{children}</div>{footer && <div className="modal-foot">{footer}</div>}</div></div>;
}
export function Field({ label, children, hint }) {
  return <label className="field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>;
}
export function RefreshButton({ onClick, loading }) {
  return <button className="btn btn-light" onClick={onClick} disabled={loading}><RefreshCw size={15} className={loading?"spin":""}/>Refresh</button>;
}
export function ErrorState({ message, onRetry }) {
  return <div className="error-state"><strong>Couldn’t load this section</strong><p>{message}</p>{onRetry && <button className="btn btn-light" onClick={onRetry}>Try again</button>}</div>;
}
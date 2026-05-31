export default function StatusBadge({ status }) {
  const map = {
    "Pending":            "badge-pending",
    "Approved":           "badge-approved",
    "Declined":           "badge-declined",
    "Completion Pending": "badge-completion-pending",
    "Completed":          "badge-completed",
  };
  const icons = {
    "Pending":            "⏳",
    "Approved":           "✅",
    "Declined":           "❌",
    "Completion Pending": "🔍",
    "Completed":          "⚡",
  };
  return (
    <span className={map[status] ?? "badge-pending"}>
      {icons[status] ?? "⏳"} {status}
    </span>
  );
}

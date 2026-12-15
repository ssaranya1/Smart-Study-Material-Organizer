export default function StatCard({ label, value, note, icon: Icon }) {
  return (
    <article className="stat-card">
      <div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{note}</small></div>
      <div className="stat-icon">{Icon && <Icon size={20} strokeWidth={1.8} />}</div>
    </article>
  );
}

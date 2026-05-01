const styles = {
  easy: "bg-emerald-50 text-emerald-700 border-emerald-200",
  medium: "bg-amber-50 text-amber-700 border-amber-200",
  hard: "bg-red-50 text-red-700 border-red-200",
  mastered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  improving: "bg-blue-50 text-blue-700 border-blue-200",
  weak: "bg-red-50 text-red-700 border-red-200",
  default: "bg-slate-50 text-slate-700 border-slate-200",
};

const Badge = ({ children, variant = "default", className = "" }) => {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${styles[variant] || styles.default} ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;
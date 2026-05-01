const ProgressBar = ({ value = 0, className = "" }) => {
  const safeValue = Math.min(100, Math.max(0, Number(value) || 0));

  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-slate-200 ${className}`}>
      <div
        className="h-full rounded-full bg-gradient-to-r from-primary to-teal transition-all"
        style={{ width: `${safeValue}%` }}
      />
    </div>
  );
};

export default ProgressBar;
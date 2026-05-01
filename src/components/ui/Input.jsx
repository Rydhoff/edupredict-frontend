const Input = ({ label, error, className = "", ...props }) => {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="text-sm font-semibold text-slate-700">
          {label}
        </label>
      )}

      <input
        className={`w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-blue-100 ${className}`}
        {...props}
      />

      {error && <p className="text-xs font-medium text-red-500">{error}</p>}
    </div>
  );
};

export default Input;
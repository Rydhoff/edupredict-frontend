import Card from "./Card";

const StatCard = ({ icon, label, value, helper, className = "" }) => {
  return (
    <Card className={`p-5 ${className}`}>
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-primary">
          {icon}
        </div>

        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <h3 className="mt-1 text-2xl font-bold text-slate-950">{value}</h3>
          {helper && (
            <p className="mt-1 text-xs font-medium text-primary">{helper}</p>
          )}
        </div>
      </div>
    </Card>
  );
};

export default StatCard;
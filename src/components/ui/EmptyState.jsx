import Button from "./Button";

const EmptyState = ({ title, description, actionText, onAction }) => {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
      <h3 className="text-lg font-bold text-slate-950">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">{description}</p>

      {actionText && (
        <Button onClick={onAction} className="mt-5">
          {actionText}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
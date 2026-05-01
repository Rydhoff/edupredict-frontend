const Loading = ({ text = "Loading..." }) => {
  return (
    <div className="flex min-h-[300px] items-center justify-center">
      <p className="text-sm font-medium text-slate-500">{text}</p>
    </div>
  );
};

export default Loading;
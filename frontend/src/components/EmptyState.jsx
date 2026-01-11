export default function EmptyState({ message }) {
  return (
    <div className="h-[260px] flex flex-col items-center justify-center text-slate-400 text-sm">
      <div className="text-2xl mb-2 opacity-70">📊</div>
      <p>{message}</p>
    </div>
  );
}

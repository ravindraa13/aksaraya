export default function SkeletonCard({ lines = 3 }) {
  return (
    <div className="bg-white rounded-2xl shadow p-6 animate-pulse space-y-4">
      <div className="h-4 w-1/3 bg-slate-200 rounded"></div>

      {[...Array(lines)].map((_, i) => (
        <div
          key={i}
          className="h-3 w-full bg-slate-200 rounded"
        />
      ))}
    </div>
  );
}

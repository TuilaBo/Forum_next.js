export default function Loading() {
  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 flex items-center justify-center">
      <div className="text-center">
        <div className="inline-block">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
        </div>
        <p className="text-slate-400">Loading...</p>
      </div>
    </div>
  );
}

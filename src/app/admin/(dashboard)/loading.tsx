export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading admin view">
      <div className="border-b border-line pb-5 space-y-2">
        <div className="h-3 w-24 rounded surface-soft" />
        <div className="h-8 w-56 rounded surface-soft" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="h-24 surface" />
        <div className="h-24 surface" />
        <div className="h-24 surface" />
        <div className="h-24 surface" />
      </div>
      <div className="h-64 surface" />
    </div>
  );
}

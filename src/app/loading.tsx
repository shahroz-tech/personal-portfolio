export default function Loading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-6 animate-pulse">
      <div className="h-6 w-48 rounded surface-soft" />
      <div className="h-14 w-3/4 rounded surface-soft" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6">
        <div className="h-44 surface" />
        <div className="h-44 surface" />
        <div className="h-44 surface" />
      </div>
    </div>
  );
}

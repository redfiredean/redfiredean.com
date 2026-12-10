export function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-[1100px] animate-pulse px-8 pt-16 max-md:px-4">
      <div className="bg-wash-3 h-3 w-24 rounded-pill" />
      <div className="bg-wash-3 mt-4 h-14 w-2/3 rounded-btn" />
      <div className="rf-card mt-10 aspect-video" />
    </div>
  );
}

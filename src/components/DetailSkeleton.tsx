export function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse px-5 pt-12 sm:px-8 sm:pt-20">
      <div className="h-4 w-24 rounded bg-wash-3" />
      <div className="mt-4 h-14 w-2/3 rounded bg-wash-3" />
      <div className="card mt-10 aspect-video" />
    </div>
  );
}

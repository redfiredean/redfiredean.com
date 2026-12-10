import { StarIcon } from "./icons";

export function Stars({ rating, size = 18 }: { rating: number; size?: number }) {
  const r = Math.round(rating * 2) / 2;
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${r} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className="relative inline-block" style={{ width: size, height: size }}>
          <StarIcon size={size} filled={false} className="absolute inset-0 text-text-faint" />
          {r >= n - 0.5 && (
            <span
              className="absolute inset-0 overflow-hidden"
              style={{ width: r >= n ? "100%" : "50%" }}
            >
              <StarIcon size={size} className="text-star" />
            </span>
          )}
        </span>
      ))}
    </span>
  );
}

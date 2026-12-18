import { RatingStarIcon } from "@/components/icons";

/** Read-only star row with filled stars for the given rating. */
export function StarRating({
  rating,
  size = "md",
  className = "",
}: {
  rating: number;
  size?: "sm" | "md";
  className?: string;
}) {
  const sizeClass = size === "sm" ? "h-4 w-4" : "h-6 w-6";
  return (
    <span
      className={`flex shrink-0 gap-1 ${className}`}
      role="img"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((value) => (
        <RatingStarIcon
          key={value}
          className={`${sizeClass} ${value <= Math.round(rating) ? "text-electric-500" : "text-sg-200"}`}
        />
      ))}
    </span>
  );
}

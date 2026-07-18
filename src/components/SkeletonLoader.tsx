import './SkeletonLoader.css';

interface SkeletonLoaderProps {
  count?: number;
}

export default function SkeletonLoader({ count = 4 }: SkeletonLoaderProps) {
  return (
    <div className="skeleton-grid">
      {Array.from({ length: count }).map((_, i) => (
        <div className="skeleton-card" key={i}>
          <div className="skeleton-image skeleton-shimmer" />
          <div className="skeleton-info">
            <div className="skeleton-line skeleton-line--sm skeleton-shimmer" />
            <div className="skeleton-line skeleton-line--md skeleton-shimmer" />
            <div className="skeleton-line skeleton-line--lg skeleton-shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
}

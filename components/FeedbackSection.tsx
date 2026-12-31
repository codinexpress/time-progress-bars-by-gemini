import React, { useState } from 'react';
import { FeedbackSectionProps, RatingCounts } from '../types';
import { HeartIcon, StarIcon } from './Icons';

const FeedbackSection: React.FC<FeedbackSectionProps> = ({
  feedbackData,
  onLikeToggle,
  onRate,
  isLoading,
  error,
  appTheme,
}) => {
  const [hoverRating, setHoverRating] = useState(0);
  const { likeCount, hasLiked, ratingCounts, userRating } = feedbackData;

  let totalSum = 0;
  let totalRatings = 0;
  for (let i = 1; i <= 5; i++) {
    const count = ratingCounts[i as keyof RatingCounts] || 0;
    totalSum += i * count;
    totalRatings += count;
  }
  const average = totalRatings > 0 ? totalSum / totalRatings : 0;

  return (
    <div className="space-y-4">
      {error && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-[var(--surface)] border border-amber-500/40 text-xs text-amber-400"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Likes Card */}
        <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] flex flex-col justify-between gap-6">
          <div>
            <h2 className="font-display text-base font-semibold text-[var(--fg)]">
              Show Appreciation
            </h2>
            <p className="text-xs text-[var(--fg-muted)] mt-1">
              Let others know if you enjoy tracking time here.
            </p>
          </div>

          <div className="flex items-end justify-between gap-4">
            <div className="font-mono text-4xl font-semibold tabular-nums text-[var(--fg)] leading-none">
              {likeCount.toLocaleString()}
              <span className="block text-xs font-sans font-normal text-[var(--fg-subtle)] mt-1.5">
                {likeCount === 1 ? 'total like' : 'total likes'}
              </span>
            </div>

            <button
              type="button"
              onClick={onLikeToggle}
              disabled={isLoading}
              aria-pressed={hasLiked}
              aria-label={hasLiked ? 'Remove like' : 'Like Time Flux'}
              className={`min-h-[44px] px-4 rounded-xl border inline-flex items-center gap-2 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                hasLiked
                  ? 'bg-rose-500/15 border-rose-500/40 text-rose-400'
                  : 'bg-[var(--bg)] border-[var(--border-strong)] text-[var(--fg)] hover:border-rose-500/40'
              }`}
            >
              <HeartIcon
                className="w-4 h-4"
                color={hasLiked ? '#f43f5e' : appTheme === 'dark' ? '#a1a1aa' : '#52525b'}
              />
              <span>{isLoading ? 'Saving...' : hasLiked ? 'Liked' : 'Like'}</span>
            </button>
          </div>
        </div>

        {/* Ratings Card */}
        <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] flex flex-col justify-between gap-6">
          <div>
            <h2 className="font-display text-base font-semibold text-[var(--fg)]">
              Rate Time Flux
            </h2>
            <p className="text-xs text-[var(--fg-muted)] mt-1">
              {totalRatings > 0
                ? `${average.toFixed(1)} average from ${totalRatings.toLocaleString()} ${totalRatings === 1 ? 'rating' : 'ratings'}`
                : 'Be the first to rate your experience.'}
            </p>
          </div>

          <div className="space-y-4">
            <div
              className="flex items-center gap-1"
              onMouseLeave={() => setHoverRating(0)}
              role="group"
              aria-label="Star rating"
            >
              {[1, 2, 3, 4, 5].map((star) => {
                const isFilled = (hoverRating || userRating) >= star;
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => onRate(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    disabled={isLoading}
                    aria-label={`Rate ${star} out of 5 stars`}
                    className="w-11 h-11 rounded-xl hover:bg-[var(--surface-elevated)] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <StarIcon
                      className="w-6 h-6"
                      color={isFilled ? '#fbbf24' : appTheme === 'dark' ? '#3f3f46' : '#cbd5e1'}
                      filled={isFilled}
                    />
                  </button>
                );
              })}
            </div>

            {userRating > 0 && (
              <p className="text-xs font-mono tabular-nums text-[var(--fg-subtle)]">
                Your rating: {userRating}/5
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Distribution Breakdown */}
      {totalRatings > 0 && (
        <div className="p-5 sm:p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] space-y-2.5">
          <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-[var(--fg-subtle)] mb-3">
            Rating Breakdown
          </h3>
          {[5, 4, 3, 2, 1].map((star) => {
            const count = ratingCounts[star as keyof RatingCounts] || 0;
            const pct = totalRatings > 0 ? (count / totalRatings) * 100 : 0;
            return (
              <div key={star} className="flex items-center gap-3 text-xs font-mono tabular-nums">
                <span className="w-8 text-[var(--fg-muted)] shrink-0">{star}★</span>
                <div className="flex-1 h-2 rounded-full bg-[var(--track)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-[width] duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-10 text-right text-[var(--fg-subtle)] shrink-0">{count}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default FeedbackSection;

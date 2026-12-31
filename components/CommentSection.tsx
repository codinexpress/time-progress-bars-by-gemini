import React, { useState } from 'react';
import { Theme } from '../types';
import { useComments } from '../hooks/useComments';
import { LockIcon, RefreshIcon } from './Icons';

interface CommentSectionProps {
  appTheme: Theme;
}

const formatCommentTimestamp = (isoTimestamp: string): string => {
  const date = new Date(isoTimestamp);
  if (isNaN(date.getTime())) return '';
  const diffSeconds = Math.round((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 10) return 'just now';
  if (diffSeconds < 60) return `${diffSeconds}s ago`;
  const diffMinutes = Math.round(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.round(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.round(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const CommentSection: React.FC<CommentSectionProps> = () => {
  const {
    comments,
    isLoading,
    statusMessage,
    error,
    isSubmitting,
    fetchComments,
    postComment,
  } = useComments();

  const [nameInput, setNameInput] = useState<string>(() => {
    try {
      return localStorage.getItem('timeFlux_commentAuthor') || '';
    } catch {
      return '';
    }
  });
  const [commentInput, setCommentInput] = useState('');
  const [postSuccess, setPostSuccess] = useState(false);

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedText = commentInput.trim();
    if (!trimmedText || isSubmitting) return;

    try {
      localStorage.setItem('timeFlux_commentAuthor', nameInput.trim());
    } catch {
      // Ignore storage error
    }

    const success = await postComment(nameInput, trimmedText);
    if (success) {
      setCommentInput('');
      setPostSuccess(true);
      setTimeout(() => setPostSuccess(false), 3000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Compose Card */}
      <form
        onSubmit={handleSubmitComment}
        className="p-5 sm:p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-[var(--fg)]">
              Share a reflection
            </h2>
            <p className="text-xs text-[var(--fg-muted)] mt-0.5">
              Post a brief note on how you experience time.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] text-[var(--fg-subtle)] shrink-0">
            <LockIcon className="w-3 h-3" />
            <span>Public board</span>
          </span>
        </div>

        <div className="space-y-3">
          <div>
            <label
              htmlFor="commentAuthor"
              className="block text-xs font-medium text-[var(--fg-muted)] mb-1.5"
            >
              Display name (optional)
            </label>
            <input
              type="text"
              id="commentAuthor"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Anonymous"
              maxLength={40}
              className="w-full min-h-[42px] px-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="commentText"
                className="text-xs font-medium text-[var(--fg-muted)]"
              >
                Message
              </label>
              <span className="text-[11px] font-mono tabular-nums text-[var(--fg-subtle)]">
                {commentInput.length}/500
              </span>
            </div>
            <textarea
              id="commentText"
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              placeholder="Write something thoughtful..."
              rows={3}
              required
              maxLength={500}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus:outline-none focus:border-[var(--accent)] resize-y min-h-[92px]"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <p className="text-[11px] text-[var(--fg-subtle)]">
            Public demo store — please avoid sharing private or sensitive details.
          </p>

          <div className="flex items-center gap-3 self-end sm:self-auto shrink-0">
            {postSuccess && (
              <span className="text-xs font-medium text-emerald-400">Posted</span>
            )}
            <button
              type="submit"
              disabled={isSubmitting || !commentInput.trim()}
              className="min-h-[40px] px-5 rounded-xl bg-[var(--accent)] text-[#000000] text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
            >
              {isSubmitting ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </div>

        {error && (
          <p className="text-xs text-amber-400 pt-1" role="alert">
            {error}
          </p>
        )}
      </form>

      {/* Feed */}
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-2.5 border-b border-[var(--border)]">
          <h3 className="font-display text-sm font-semibold text-[var(--fg)] tabular-nums">
            {comments.length > 0
              ? `${comments.length} ${comments.length === 1 ? 'Note' : 'Notes'}`
              : 'Recent Notes'}
          </h3>
          <button
            type="button"
            onClick={fetchComments}
            disabled={isLoading}
            className="min-h-[32px] px-2.5 rounded-lg text-xs font-medium text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--surface)] transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshIcon className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>{isLoading ? statusMessage || 'Loading...' : 'Refresh'}</span>
          </button>
        </div>

        {isLoading && comments.length === 0 && (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] space-y-2 animate-pulse"
              >
                <div className="h-3 w-28 rounded bg-[var(--track)]" />
                <div className="h-3 w-full rounded bg-[var(--track)]" />
                <div className="h-3 w-2/3 rounded bg-[var(--track)]" />
              </div>
            ))}
          </div>
        )}

        {!isLoading && comments.length === 0 && !error && (
          <div className="py-12 px-4 text-center rounded-2xl bg-[var(--surface)] border border-dashed border-[var(--border-strong)]">
            <p className="text-sm text-[var(--fg-muted)]">
              No comments yet. Be the first to leave a note.
            </p>
          </div>
        )}

        {comments.length > 0 && (
          <ul aria-live="polite" className="space-y-3">
            {comments.map((comment) => (
              <li
                key={comment.id}
                className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] space-y-1.5"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <strong className="font-display text-sm font-semibold text-[var(--fg)] break-words">
                    {comment.author}
                  </strong>
                  <time
                    dateTime={comment.timestamp}
                    className="text-xs font-mono tabular-nums text-[var(--fg-subtle)] shrink-0"
                  >
                    {formatCommentTimestamp(comment.timestamp)}
                  </time>
                </div>
                <p className="text-sm text-[var(--fg-muted)] leading-relaxed whitespace-pre-wrap break-words">
                  {comment.text}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default CommentSection;

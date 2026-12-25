import React, { useEffect } from 'react';
import { X, Bookmark, ArrowRight, Trash2 } from 'lucide-react';

export default function BookmarksDrawer({
  isOpen,
  onClose,
  bookmarks,
  onRemoveBookmark,
  onNavigateBookmark,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-[var(--ed-border)] bg-[var(--ed-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--ed-border)] px-5 py-4">
          <div className="flex items-center gap-2 font-bold text-[var(--ed-text)]">
            <Bookmark className="h-4 w-4 text-[var(--ed-green)]" />
            <span>Saved Revision Bookmarks ({bookmarks.length})</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bookmarks drawer"
            className="cursor-pointer rounded-[8px] p-1.5 text-[var(--ed-text-muted)] transition-colors duration-150 ease-out hover:bg-[var(--ed-hover)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 divide-y divide-[var(--ed-border)] overflow-y-auto">
          {bookmarks.length === 0 ? (
            <div className="p-8 text-center text-[13.5px] text-[var(--ed-text-muted)]">
              No saved bookmarks yet. Click <strong>Bookmark</strong> on any Semester
              Chapter, Tech Doc, or Interview Question for quick night-before revision.
            </div>
          ) : (
            bookmarks.map((bm) => (
              <div
                key={bm.id}
                className="flex items-center justify-between gap-3 p-4 hover:bg-[var(--ed-hover)]"
              >
                <button
                  type="button"
                  onClick={() => {
                    onNavigateBookmark(bm);
                    onClose();
                  }}
                  className="min-w-0 flex-1 cursor-pointer text-left"
                >
                  <div className="truncate text-[13.5px] font-semibold text-[var(--ed-text)]">
                    {bm.title}
                  </div>
                  <div className="truncate font-mono text-[11px] text-[var(--ed-green)]">
                    {bm.meta}
                  </div>
                </button>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      onNavigateBookmark(bm);
                      onClose();
                    }}
                    aria-label={`Open ${bm.title}`}
                    className="cursor-pointer rounded-[6px] p-1.5 text-[var(--ed-text-muted)] transition-colors duration-150 ease-out hover:text-[var(--ed-green)]"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveBookmark(bm.id)}
                    aria-label={`Remove ${bm.title} bookmark`}
                    title="Remove bookmark"
                    className="cursor-pointer rounded-[6px] p-1.5 text-[var(--ed-text-muted)] transition-colors duration-150 ease-out hover:text-rose-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

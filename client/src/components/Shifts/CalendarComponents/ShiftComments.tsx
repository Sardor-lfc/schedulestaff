import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Check, MessageSquare, Send } from 'lucide-react';
import { trpcClient } from '../../../utils/trpcClient';
import { useUserContext } from '../../../UserContext';
import { Skeleton } from '../../ui/skeleton';

// trpc client is typed as any, grab the comment router once
const commentClient = (trpcClient as any).shiftComment;

interface ShiftComment {
  _id: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  text: string;
  isIssue: boolean;
  resolved: boolean;
  createdAt: string;
}

interface ShiftCommentsProps {
  shiftId: string;
  ownerId?: string;
}

function timeAgo(date: string): string {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(date).toLocaleDateString();
}

// drawn locally, still waiting to come back over the socket
const isPending = (c: ShiftComment) => c._id.startsWith('pending-');

const roleStyles: Record<string, string> = {
  admin: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
  manager: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  employee: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300',
};

export default function ShiftComments({ shiftId, ownerId }: ShiftCommentsProps) {
  const context = useUserContext();
  const currentUserId = context?.userInfo?.id || '';

  const [comments, setComments] = useState<ShiftComment[]>([]);
  const [text, setText] = useState('');
  const [isIssue, setIsIssue] = useState(false);
  const [notifyManager, setNotifyManager] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listEndRef = useRef<HTMLDivElement>(null);

  // replace it if we have it, else add it. one of ours also clears its placeholder.
  const upsertComment = (incoming: ShiftComment) => {
    setComments((prev) => {
      const withoutPlaceholder = prev.filter(
        (c) => !(isPending(c) && c.authorId === incoming.authorId && c.text === incoming.text)
      );

      const idx = withoutPlaceholder.findIndex((c) => c._id === incoming._id);
      if (idx === -1) return [...withoutPlaceholder, incoming];

      const next = [...withoutPlaceholder];
      next[idx] = incoming;
      return next;
    });
  };

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    commentClient.list
      .query({ shiftId })
      .then((data: ShiftComment[]) => {
        if (mounted) setComments(data);
      })
      .catch(() => {
        if (mounted) setError('Could not load comments');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [shiftId]);

  useEffect(() => {
    const sub = commentClient.onUpdate.subscribe(
      { shiftId },
      {
        onData: (c: ShiftComment) => upsertComment(c),
        onError: () => setError('Lost connection to comments'),
      }
    );
    return () => sub.unsubscribe();
  }, [shiftId]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [comments]);

  // show it now and clear the box. the socket swaps in the saved one after.
  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || sending) return;

    // read the form before we clear it
    const body = text.trim();
    const flagged = isIssue;
    const mentions = notifyManager && ownerId ? [ownerId] : [];
    const placeholderId = `pending-${Date.now()}`;

    setComments((prev) => [
      ...prev,
      {
        _id: placeholderId,
        authorId: currentUserId,
        authorName: context?.userInfo?.username || 'You',
        authorRole: context?.userInfo?.role || 'employee',
        text: body,
        isIssue: flagged,
        resolved: false,
        createdAt: new Date().toISOString(),
      },
    ]);
    setText('');
    setIsIssue(false);
    setNotifyManager(false);
    setError(null);
    setSending(true);

    try {
      await commentClient.add.mutate({ shiftId, text: body, isIssue: flagged, mentions });
    } catch {
      setComments((prev) => prev.filter((c) => c._id !== placeholderId));
      setText(body);
      setIsIssue(flagged);
      setError('Failed to post comment');
    } finally {
      setSending(false);
    }
  };

  const toggleResolved = async (comment: ShiftComment) => {
    const flipped = !comment.resolved;
    setComments((prev) =>
      prev.map((c) => (c._id === comment._id ? { ...c, resolved: flipped } : c))
    );

    try {
      await commentClient.resolve.mutate({ commentId: comment._id, resolved: flipped });
    } catch {
      setComments((prev) =>
        prev.map((c) => (c._id === comment._id ? { ...c, resolved: comment.resolved } : c))
      );
      setError('Failed to update comment');
    }
  };

  const openIssues = comments.filter((c) => c.isIssue && !c.resolved).length;

  return (
    <div className="pt-6 border-t border-gray-100/50 dark:border-gray-700/50">
      <div className="flex items-center justify-between mb-4">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-white">
          <MessageSquare className="w-4 h-4" />
          Comments & Issues
          {comments.length > 0 && (
            <span className="text-xs font-normal text-gray-400">({comments.length})</span>
          )}
        </h3>
        {openIssues > 0 && (
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300">
            <AlertTriangle className="w-3 h-3" />
            {openIssues} open
          </span>
        )}
      </div>

      {error && (
        <div className="mb-3 text-xs text-red-500 dark:text-red-400">{error}</div>
      )}

      <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
        {loading ? (
          [0, 1].map((i) => (
            <div key={i} className="p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/40">
              <div className="flex items-center gap-2 mb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-16 rounded" />
                <Skeleton className="h-3 w-12 ml-auto" />
              </div>
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-2/3 mt-1.5" />
            </div>
          ))
        ) : comments.length === 0 ? (
          <div className="text-sm text-gray-400 py-4 text-center">
            No comments yet. Raise an issue or leave a note about this shift.
          </div>
        ) : (
          comments.map((c) => {
            const own = c.authorId === currentUserId;
            return (
              <div
                key={c._id}
                className={`p-3 rounded-xl border transition-opacity ${
                  c.isIssue && !c.resolved
                    ? 'border-red-200 bg-red-50/60 dark:border-red-900/40 dark:bg-red-900/10'
                    : 'border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-700/40'
                } ${isPending(c) ? 'opacity-60' : ''}`}
              >
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">
                    {own ? 'You' : c.authorName}
                  </span>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium uppercase tracking-wide ${roleStyles[c.authorRole] || roleStyles.employee}`}>
                    {c.authorRole || 'employee'}
                  </span>
                  {c.isIssue && (
                    <span className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300">
                      <AlertTriangle className="w-2.5 h-2.5" />
                      Issue
                    </span>
                  )}
                  {c.resolved && (
                    <span className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300">
                      <Check className="w-2.5 h-2.5" />
                      Resolved
                    </span>
                  )}
                  <span className="ml-auto text-[11px] text-gray-400">{timeAgo(c.createdAt)}</span>
                </div>
                <p className="text-sm text-gray-700 dark:text-gray-200 whitespace-pre-wrap break-words">
                  {c.text}
                </p>
                {c.isIssue && (
                  <button
                    type="button"
                    onClick={() => toggleResolved(c)}
                    className="mt-2 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    {c.resolved ? 'Reopen issue' : 'Mark as resolved'}
                  </button>
                )}
              </div>
            );
          })
        )}
        <div ref={listEndRef} />
      </div>

      <form onSubmit={handlePost} className="mt-4 space-y-3">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a comment or describe an issue with this shift..."
          rows={2}
          maxLength={2000}
          className="w-full px-3 py-2.5 text-sm rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        />
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={isIssue}
                onChange={(e) => setIsIssue(e.target.checked)}
                className="w-4 h-4 rounded accent-red-600"
              />
              Flag as issue
            </label>
            <label className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={notifyManager}
                onChange={(e) => setNotifyManager(e.target.checked)}
                className="w-4 h-4 rounded accent-blue-600"
              />
              Notify manager
            </label>
          </div>
          <button
            type="submit"
            disabled={!text.trim() || sending}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-colors"
          >
            <Send className="w-4 h-4" />
            {sending ? 'Posting...' : 'Post'}
          </button>
        </div>
      </form>
    </div>
  );
}

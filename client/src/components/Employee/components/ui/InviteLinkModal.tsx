import { useState } from 'react';
import { X, Copy, Check, KeyRound } from 'lucide-react';

interface InviteLinkModalProps {
  name: string;
  url: string;
  error?: string;
  onClose: () => void;
}

// shows the one-time invite link for the manager to copy and send. no auto-email,
// so it works without any mail setup.
export const InviteLinkModal: React.FC<InviteLinkModalProps> = ({ name, url, error, onClose }) => {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard blocked, the manager can still select the text by hand
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-xl p-6">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-2">
          <KeyRound className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Invite {name}</h3>
        </div>

        {error ? (
          <p className="text-sm text-red-600 mt-2">{error}</p>
        ) : (
          <>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Send this link to {name.split(' ')[0]}. It works once and expires in 7 days. They'll
              set their own password and then see their shifts and clock in.
            </p>

            <div className="flex items-stretch gap-2">
              <input
                readOnly
                value={url}
                onFocus={(e) => e.target.select()}
                className="flex-1 min-w-0 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm text-gray-700 dark:text-gray-300"
              />
              <button
                onClick={copy}
                className="inline-flex items-center gap-1.5 px-3 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

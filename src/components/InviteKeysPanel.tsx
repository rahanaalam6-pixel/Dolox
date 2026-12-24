import React, { useCallback, useEffect, useState } from 'react';
import {
  KeyRound,
  Plus,
  Copy,
  Check,
  Link2,
  Trash2,
  RefreshCw,
  Ticket,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import {
  InviteKeyItem,
  buildInviteKeyUrl,
  createInviteKey,
  fetchInviteKeys,
  normalizeInviteCode,
  redeemInviteKey,
  revokeInviteKey
} from '../utils/inviteKeysStorage';

interface InviteKeysPanelProps {
  username: string;
  creatorId?: string;
  compact?: boolean;
  variant?: 'dark' | 'light';
  collapsible?: boolean;
  defaultExpanded?: boolean;
}

const MAX_USE_OPTIONS = [
  { value: 1, label: '1 use' },
  { value: 5, label: '5 uses' },
  { value: 10, label: '10 uses' },
  { value: 25, label: '25 uses' },
  { value: 100, label: 'Unlimited (100)' }
];

export const InviteKeysPanel: React.FC<InviteKeysPanelProps> = ({
  username,
  creatorId,
  compact = false,
  variant = 'dark',
  collapsible = false,
  defaultExpanded = true
}) => {
  const [expanded, setExpanded] = useState(!collapsible || defaultExpanded);
  const [keys, setKeys] = useState<InviteKeyItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [label, setLabel] = useState('');
  const [maxUses, setMaxUses] = useState(5);
  const [creating, setCreating] = useState(false);
  const [redeemInput, setRedeemInput] = useState('');
  const [redeeming, setRedeeming] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [latestCreatedCode, setLatestCreatedCode] = useState<string | null>(null);

  const isLight = variant === 'light';

  const loadKeys = useCallback(async () => {
    if (!username.trim()) return;
    setLoading(true);
    try {
      const result = await fetchInviteKeys(username, creatorId);
      setKeys(result);
    } finally {
      setLoading(false);
    }
  }, [username, creatorId]);

  useEffect(() => {
    loadKeys();
  }, [loadKeys]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const inviteParam = new URLSearchParams(window.location.search).get('invite');
    if (inviteParam) {
      setRedeemInput(normalizeInviteCode(inviteParam));
    }
  }, []);

  const copyValue = async (text: string, tag: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const el = document.createElement('textarea');
      el.value = text;
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      try {
        document.execCommand('copy');
      } catch {
        // Ignore clipboard errors
      }
      document.body.removeChild(el);
    }
    setCopiedKey(tag);
    window.setTimeout(() => {
      setCopiedKey(prev => (prev === tag ? null : prev));
    }, 1800);
  };

  const handleCreate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!username.trim() || creating) return;
    setCreating(true);
    setStatusMessage(null);
    const res = await createInviteKey({
      creator: username,
      creatorId,
      label: label.trim() || undefined,
      maxUses
    });
    setCreating(false);
    if (res.error || !res.key) {
      setStatusMessage({ type: 'err', text: res.error || 'Could not create invite key.' });
      return;
    }
    setKeys(prev => [res.key!, ...prev.filter(k => k.code !== res.key!.code)]);
    setLatestCreatedCode(res.key.code);
    setLabel('');
    setExpanded(true);
    setStatusMessage({
      type: 'ok',
      text: `Created invite key ${res.key.code}. Share it or copy the invite link!`
    });
  };

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = normalizeInviteCode(redeemInput);
    if (!cleaned || redeeming) return;
    setRedeeming(true);
    setStatusMessage(null);
    const res = await redeemInviteKey({
      code: cleaned,
      username
    });
    setRedeeming(false);
    if (res.error || !res.key) {
      setStatusMessage({ type: 'err', text: res.error || 'Could not redeem invite key.' });
      return;
    }
    setRedeemInput('');
    setKeys(prev => prev.map(k => (k.code === res.key!.code ? res.key! : k)));
    setStatusMessage({
      type: 'ok',
      text: `Invite key ${res.key.code} redeemed! Created by ${res.key.creator}.`
    });
  };

  const handleRevoke = async (code: string) => {
    setStatusMessage(null);
    const res = await revokeInviteKey({ code, creator: username, creatorId });
    if (!res.ok) {
      setStatusMessage({ type: 'err', text: res.error || 'Could not revoke invite key.' });
      return;
    }
    setKeys(prev => prev.filter(k => k.code !== code));
    if (latestCreatedCode === code) setLatestCreatedCode(null);
    setStatusMessage({ type: 'ok', text: `Revoked invite key ${code}.` });
  };

  const containerCls = isLight
    ? 'bg-white border-2 border-[#0055a5] rounded-lg px-3.5 py-2.5 shadow-sm space-y-2.5 text-zinc-900'
    : 'bg-[#232833] border border-zinc-700 rounded-xl p-3 space-y-2.5';

  const subCardCls = isLight
    ? 'bg-[#f4f7fb] border border-[#c7d5e5] rounded-lg p-2.5 space-y-2'
    : 'bg-[#181b22] border border-zinc-700/80 rounded-lg p-2.5 space-y-2';

  const inputCls = isLight
    ? 'bg-white border border-zinc-300 rounded-md px-2.5 py-1.5 text-xs text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-[#0055a5]'
    : 'bg-[#121418] border border-zinc-600 rounded-md px-2.5 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400';

  const refreshBtnCls = isLight
    ? 'px-2 py-1 rounded bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-[11px] font-bold flex items-center gap-1 border border-zinc-300 disabled:opacity-50'
    : 'px-2 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[11px] font-bold flex items-center gap-1 border border-zinc-600 disabled:opacity-50';

  const emptyCls = isLight
    ? 'text-center py-3 text-[11px] text-zinc-600 bg-[#f7f9fc] rounded-lg border border-zinc-200'
    : 'text-center py-3 text-[11px] text-zinc-400 bg-[#181b22] rounded-lg border border-zinc-800';

  return (
    <div className={containerCls}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => collapsible && setExpanded(prev => !prev)}
          className={`flex items-center gap-2 min-w-0 ${collapsible ? 'cursor-pointer' : 'cursor-default'}`}
        >
          <div
            className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${
              isLight
                ? 'bg-[#0055a5] text-amber-300 border border-[#003b73]'
                : 'bg-transparent text-amber-400'
            }`}
          >
            <KeyRound size={compact ? 14 : 16} />
          </div>
          <div className="text-left min-w-0">
            <h3
              className={`${compact ? 'text-xs' : 'text-xs sm:text-sm'} font-black truncate ${
                isLight ? 'text-[#003b73]' : 'text-white'
              }`}
            >
              Invite Keys ({keys.length})
            </h3>
            {isLight && (
              <div className="text-[11px] text-zinc-600 truncate">
                Create invite keys to share with friends for Sign Up
              </div>
            )}
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          {collapsible && !expanded && (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className={`px-3 py-1.5 rounded-md font-black text-xs flex items-center gap-1 transition active:scale-95 ${
                isLight
                  ? 'bg-[#0074bd] hover:bg-[#005f9c] text-white shadow-sm'
                  : 'bg-amber-500 hover:bg-amber-400 text-black'
              }`}
            >
              <Plus size={13} />
              <span>Create Invite Key</span>
            </button>
          )}
          {expanded && (
            <button
              type="button"
              onClick={loadKeys}
              disabled={loading}
              className={refreshBtnCls}
              title="Refresh invite keys"
            >
              <RefreshCw size={11} className={loading ? 'animate-spin' : ''} />
              <span>Refresh</span>
            </button>
          )}
          {collapsible && (
            <button
              type="button"
              onClick={() => setExpanded(prev => !prev)}
              className={refreshBtnCls}
              title={expanded ? 'Hide Invite Keys' : 'Show Invite Keys'}
            >
              {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>
          )}
        </div>
      </div>

      {expanded && (
        <>
          {/* Create Invite Key */}
          <form onSubmit={handleCreate} className={subCardCls}>
            <div className={`text-[11px] font-bold ${isLight ? 'text-[#003b73]' : 'text-zinc-300'}`}>
              Create a New Invite Key
            </div>
            <div className={`grid ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-[1fr_140px_auto]'} gap-1.5`}>
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                maxLength={48}
                placeholder="Label (optional, e.g. Friends)"
                className={inputCls}
              />
              <div className="flex gap-1.5">
                <select
                  value={maxUses}
                  onChange={(e) => setMaxUses(Number(e.target.value))}
                  className={`flex-1 ${inputCls}`}
                >
                  {MAX_USE_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                {compact && (
                  <button
                    type="submit"
                    disabled={creating}
                    className="px-3 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-black font-black text-xs flex items-center gap-1 shrink-0 transition active:scale-95 disabled:opacity-50"
                  >
                    <Plus size={13} />
                    <span>{creating ? 'Creating...' : 'Create Key'}</span>
                  </button>
                )}
              </div>
              {!compact && (
                <button
                  type="submit"
                  disabled={creating}
                  className={`px-3 py-1.5 rounded-md font-black text-xs flex items-center justify-center gap-1 shrink-0 transition active:scale-95 disabled:opacity-50 ${
                    isLight
                      ? 'bg-[#199e2d] hover:bg-[#158325] text-white'
                      : 'bg-amber-500 hover:bg-amber-400 text-black'
                  }`}
                >
                  <Plus size={13} />
                  <span>{creating ? 'Creating...' : 'Create Invite Key'}</span>
                </button>
              )}
            </div>
          </form>

          {/* Redeem Invite Key */}
          <form onSubmit={handleRedeem} className="flex gap-1.5">
            <div className="relative flex-1">
              <Ticket size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
              <input
                type="text"
                value={redeemInput}
                onChange={(e) => setRedeemInput(normalizeInviteCode(e.target.value))}
                maxLength={15}
                placeholder="Redeem key (DOLOX-XXXX-XXXX)"
                className={`w-full pl-8 pr-2.5 py-1.5 text-xs font-mono uppercase rounded-md border focus:outline-none ${
                  isLight
                    ? 'bg-white border-zinc-300 text-zinc-900 placeholder-zinc-400 focus:border-emerald-600'
                    : 'bg-[#121418] border-zinc-600 text-white placeholder-zinc-500 focus:border-emerald-400'
                }`}
              />
            </div>
            <button
              type="submit"
              disabled={redeeming || !redeemInput.trim()}
              className="px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shrink-0 transition active:scale-95 disabled:opacity-50"
            >
              {redeeming ? 'Checking...' : 'Redeem'}
            </button>
          </form>

          {statusMessage && (
            <div
              className={`text-[11px] font-bold px-2.5 py-1.5 rounded-md border ${
                statusMessage.type === 'ok'
                  ? isLight
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                    : 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                  : isLight
                  ? 'bg-red-50 border-red-400 text-red-700'
                  : 'bg-red-950/60 border-red-500/40 text-red-200'
              }`}
            >
              {statusMessage.text}
            </div>
          )}

          {/* Your Invite Keys List */}
          {keys.length === 0 ? (
            <div className={emptyCls}>
              No invite keys yet. Click <strong>Create Invite Key</strong> above to share access with friends!
            </div>
          ) : (
            <div className={`space-y-1.5 ${compact ? 'max-h-36' : 'max-h-56'} overflow-y-auto pr-0.5`}>
              {keys.map(k => {
                const isFull = k.uses >= k.maxUses;
                const isHighlighted = latestCreatedCode === k.code;
                const rowCls = isLight
                  ? isHighlighted
                    ? 'bg-amber-50 border-amber-400'
                    : 'bg-white border-zinc-200'
                  : isHighlighted
                  ? 'bg-amber-950/30 border-amber-500/60'
                  : 'bg-[#181b22] border-zinc-700';

                return (
                  <div key={k.code} className={`rounded-lg px-2.5 py-2 border space-y-1.5 ${rowCls}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`font-mono text-xs font-black tracking-wide ${
                              isLight ? 'text-[#003b73]' : 'text-amber-300'
                            }`}
                          >
                            {k.code}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                              isFull
                                ? isLight
                                  ? 'bg-red-50 text-red-700 border-red-300'
                                  : 'bg-red-900/40 text-red-300 border-red-500/40'
                                : isLight
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                                : 'bg-emerald-900/40 text-emerald-300 border-emerald-500/40'
                            }`}
                          >
                            {k.uses}/{k.maxUses} {isFull ? 'used' : 'uses'}
                          </span>
                          {k.label && (
                            <span
                              className={`text-[10px] px-1.5 py-0.5 rounded border truncate max-w-[140px] ${
                                isLight
                                  ? 'text-zinc-700 bg-zinc-100 border-zinc-300'
                                  : 'text-zinc-300 bg-zinc-800 border-zinc-700'
                              }`}
                            >
                              {k.label}
                            </span>
                          )}
                        </div>
                        {k.redeemedBy.length > 0 && (
                          <div className={`text-[10px] mt-0.5 truncate ${isLight ? 'text-zinc-600' : 'text-zinc-400'}`}>
                            Redeemed by:{' '}
                            <span className={isLight ? 'text-zinc-900 font-semibold' : 'text-zinc-200'}>
                              {k.redeemedBy.join(', ')}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => copyValue(k.code, `code:${k.code}`)}
                          className={`px-2 py-1 rounded text-[10px] font-bold flex items-center gap-1 transition ${
                            isLight
                              ? 'bg-zinc-200 hover:bg-zinc-300 text-zinc-900'
                              : 'bg-zinc-700 hover:bg-zinc-600 text-white'
                          }`}
                          title="Copy invite key"
                        >
                          {copiedKey === `code:${k.code}` ? <Check size={11} /> : <Copy size={11} />}
                          <span>{copiedKey === `code:${k.code}` ? 'Copied' : 'Key'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => copyValue(buildInviteKeyUrl(k.code), `link:${k.code}`)}
                          className="px-2 py-1 rounded bg-[#0070d6] hover:bg-[#005fb8] text-white text-[10px] font-bold flex items-center gap-1 transition"
                          title="Copy shareable invite link"
                        >
                          {copiedKey === `link:${k.code}` ? <Check size={11} /> : <Link2 size={11} />}
                          <span>{copiedKey === `link:${k.code}` ? 'Copied' : 'Link'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRevoke(k.code)}
                          className={`p-1 rounded border transition ${
                            isLight
                              ? 'bg-red-50 hover:bg-red-600 text-red-700 hover:text-white border-red-300'
                              : 'bg-red-900/40 hover:bg-red-700 text-red-200 hover:text-white border-red-500/40'
                          }`}
                          title="Revoke invite key"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};

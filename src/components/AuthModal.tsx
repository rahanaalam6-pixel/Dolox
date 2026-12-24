import React, { useState, useEffect } from 'react';
import {
  AccountSession,
  AvatarColors,
  MembershipTier,
  RobloxYear
} from '../types/roblox';
import {
  loginAccount,
  signUpAccount,
  listSavedUsernames,
  updateCurrentUserProfile,
  claimFreeTixAndRobux
} from '../utils/authStorage';
import { isGuestSupportedYear, getDefaultHeadTypeForYear } from '../data/robloxHistory';
import {
  X,
  User,
  UserPlus,
  LogIn,
  LogOut,
  Eye,
  EyeOff,
  ShieldCheck,
  Sparkles,
  Check,
  KeyRound
} from 'lucide-react';
import { InviteKeysPanel } from './InviteKeysPanel';
import { normalizeInviteCode, redeemInviteKey, verifyInviteKey } from '../utils/inviteKeysStorage';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  year: RobloxYear;
  currentUser: AccountSession | null;
  guestTag: string;
  currentAvatarColors: AvatarColors;
  initialTab?: 'login' | 'signup';
  forceForm?: boolean;
  onAuthSuccess: (user: AccountSession, isNewSignup?: boolean) => void;
  onLogout: () => void;
  onSelectGuestPreset?: (presetId: 'guest' | 'guest_wife') => void;
}

type StarterLookId = 'boy' | 'girl' | 'boy_guest' | 'girl_wife_guest';

const MEMBERSHIP_OPTIONS: { id: MembershipTier; badge: string; colorClass: string; hatId?: string }[] = [
  { id: 'None', badge: 'Free', colorClass: 'bg-zinc-700 text-zinc-200 border-zinc-600' },
  { id: 'Builders Club', badge: 'BC', colorClass: 'bg-amber-600 text-white border-amber-400', hatId: 'bc_hardhat' },
  { id: 'Turbo BC', badge: 'TBC', colorClass: 'bg-orange-600 text-white border-orange-400', hatId: 'tbc_hardhat' },
  { id: 'Outrageous BC', badge: 'OBC', colorClass: 'bg-zinc-900 text-red-400 border-red-500', hatId: 'obc_hardhat' }
];

function buildStarterAvatar(
  look: StarterLookId,
  membership: MembershipTier,
  year: RobloxYear
): AvatarColors {
  const allowCatalog = year >= 2007;
  const starterHeadType = getDefaultHeadTypeForYear(year);
  const bcHatId =
    membership === 'Builders Club'
      ? 'bc_hardhat'
      : membership === 'Turbo BC'
      ? 'tbc_hardhat'
      : membership === 'Outrageous BC'
      ? 'obc_hardhat'
      : undefined;

  if (look === 'boy_guest') {
    return {
      head: '#f2f3f2',
      torso: '#1b2a34',
      leftArm: '#f2f3f2',
      rightArm: '#f2f3f2',
      leftLeg: '#1b2a34',
      rightLeg: '#1b2a34',
      faceType: 'defaultSmile',
      headType: starterHeadType,
      torsoType: 'classic',
      tshirtId: allowCatalog ? 'guest_tee' : undefined,
      equippedHatId: allowCatalog ? 'guest_cap' : undefined
    };
  }

  if (look === 'girl_wife_guest') {
    return {
      head: '#f2f3f2',
      torso: '#1b2a34',
      leftArm: '#f2f3f2',
      rightArm: '#f2f3f2',
      leftLeg: '#ff66cc',
      rightLeg: '#ff66cc',
      faceType: 'chill',
      headType: starterHeadType,
      torsoType: 'girl',
      shirtId: allowCatalog ? 'girl_guest_shirt' : undefined,
      tshirtId: allowCatalog ? 'girl_guest_tee' : undefined,
      equippedHatId: allowCatalog ? 'girl_guest_cap' : undefined
    };
  }

  if (look === 'girl') {
    return {
      head: '#f5cd2f',
      torso: '#ff66cc',
      leftArm: '#f5cd2f',
      rightArm: '#f5cd2f',
      leftLeg: '#8b5cf6',
      rightLeg: '#8b5cf6',
      faceType: 'chill',
      headType: starterHeadType,
      torsoType: 'girl',
      equippedHatId: allowCatalog ? bcHatId : undefined
    };
  }

  // Default: Classic Boy
  return {
    head: '#f5cd2f',
    torso: '#0d69ac',
    leftArm: '#f5cd2f',
    rightArm: '#f5cd2f',
    leftLeg: '#4b974b',
    rightLeg: '#4b974b',
    faceType: 'defaultSmile',
    headType: starterHeadType,
    torsoType: 'classic',
    equippedHatId: allowCatalog ? bcHatId : undefined
  };
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  year,
  currentUser,
  guestTag,
  currentAvatarColors,
  initialTab = 'login',
  forceForm = false,
  onAuthSuccess,
  onLogout,
  onSelectGuestPreset
}) => {
  const [tab, setTab] = useState<'login' | 'signup'>(initialTab);

  // Form fields
  const [loginId, setLoginId] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [signupUsername, setSignupUsername] = useState('');
  const [signupPass, setSignupPass] = useState('');
  const [signupConfirm, setSignupConfirm] = useState('');
  const [signupBirthMonth, setSignupBirthMonth] = useState('January');
  const [signupBirthDay, setSignupBirthDay] = useState('1');
  const [signupBirthYear, setSignupBirthYear] = useState('2000');
  const [signupGender, setSignupGender] = useState<'boy' | 'girl'>('boy');
  const [signupLook, setSignupLook] = useState<StarterLookId>('boy');
  const [signupMembership, setSignupMembership] = useState<MembershipTier>('Builders Club');
  const [signupInviteKey, setSignupInviteKey] = useState('');
  const [signupInviteInfo, setSignupInviteInfo] = useState<{ code: string; creator: string } | null>(null);
  const [signupCompleteUser, setSignupCompleteUser] = useState<AccountSession | null>(null);

  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [savedUsernames, setSavedUsernames] = useState<string[]>([]);

  // Logged-in profile edit state
  const [blurbDraft, setBlurbDraft] = useState('');
  const [blurbSaved, setBlurbSaved] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setErrorMsg(null);
      setSignupCompleteUser(null);
      setSignupInviteInfo(null);
      setSavedUsernames(listSavedUsernames());
      setBlurbDraft(currentUser?.blurb ?? '');
      setBlurbSaved(false);
      if (typeof window !== 'undefined') {
        const inviteParam = new URLSearchParams(window.location.search).get('invite');
        if (inviteParam) {
          setSignupInviteKey(normalizeInviteCode(inviteParam));
        }
      }
      if (!isGuestSupportedYear(year)) {
        setSignupLook(prev =>
          prev === 'boy_guest' ? 'boy' : prev === 'girl_wife_guest' ? 'girl' : prev
        );
      }
    }
  }, [isOpen, initialTab, forceForm, currentUser, year]);

  if (!isOpen) return null;

  const isClassicBlue = year >= 2005 && year <= 2009;
  const isNavy2010 = year >= 2010 && year <= 2012;
  const isModern2013 = year >= 2013;
  const is2010To2015 = year >= 2010 && year <= 2015;
  const isFreeCurrencyEra2011To2014 = year >= 2011 && year <= 2014;
  const supportsGuest = isGuestSupportedYear(year);
  const isDyna = year === 2004;

  const headerClasses = isDyna
    ? 'bg-[#1f262e] border-b border-emerald-500/60 text-emerald-300'
    : isClassicBlue
    ? 'bg-gradient-to-b from-[#006bd6] to-[#004c99] border-b border-[#003468] text-white'
    : isNavy2010
    ? 'bg-gradient-to-b from-[#004d99] to-[#002c5c] border-b-2 border-[#001d3d] text-white'
    : 'bg-[#0074bd] border-b-2 border-[#00558a] text-white';

  const handleSelectGender = (nextGender: 'boy' | 'girl') => {
    setSignupGender(nextGender);
    if (nextGender === 'boy') {
      setSignupLook(prev => (prev === 'girl_wife_guest' ? 'boy_guest' : 'boy'));
    } else {
      setSignupLook(prev => (prev === 'boy_guest' ? 'girl_wife_guest' : 'girl'));
    }
  };

  const handleSelectStarterLook = (look: StarterLookId) => {
    setSignupLook(look);
    setSignupGender(look === 'girl' || look === 'girl_wife_guest' ? 'girl' : 'boy');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const user = await loginAccount(loginId, loginPass);
      setLoginPass('');
      onAuthSuccess(user, false);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (signupPass !== signupConfirm) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const cleanedInviteKey = normalizeInviteCode(signupInviteKey);
      if (cleanedInviteKey) {
        const check = await verifyInviteKey({
          code: cleanedInviteKey,
          username: signupUsername
        });
        if (!check.ok) {
          setErrorMsg(check.error || 'Invalid invite key.');
          setSubmitting(false);
          return;
        }
      }

      const starterAvatar = buildStarterAvatar(signupLook, signupMembership, year);
      const user = await signUpAccount({
        username: signupUsername,
        password: signupPass,
        joinYear: year,
        avatarColors: starterAvatar ?? currentAvatarColors,
        membership: signupMembership,
        gender: signupGender,
        birthday: is2010To2015
          ? `${signupBirthMonth} ${signupBirthDay}, ${signupBirthYear}`
          : undefined
      });

      if (cleanedInviteKey) {
        const redeemed = await redeemInviteKey({
          code: cleanedInviteKey,
          username: user.username
        });
        if (redeemed.key) {
          setSignupInviteInfo({ code: redeemed.key.code, creator: redeemed.key.creator });
        }
      } else {
        setSignupInviteInfo(null);
      }

      setSignupPass('');
      setSignupConfirm('');
      setSignupInviteKey('');
      onAuthSuccess(user, true);
      setSignupCompleteUser(user);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveProfileBlurb = () => {
    const updated = updateCurrentUserProfile({ blurb: blurbDraft.trim() || 'Classic Doloxian!' });
    if (updated) {
      onAuthSuccess(updated, false);
      setBlurbSaved(true);
      setTimeout(() => setBlurbSaved(false), 1800);
    }
  };

  const handleChangeMembership = (tier: MembershipTier) => {
    if (!currentUser) return;
    const allowCatalog = year >= 2007;
    const matchedOpt = MEMBERSHIP_OPTIONS.find(o => o.id === tier);
    const currentHat = currentUser.avatarColors.equippedHatId;
    const isWearingBcHatOrNone =
      !currentHat ||
      currentHat === 'bc_hardhat' ||
      currentHat === 'tbc_hardhat' ||
      currentHat === 'obc_hardhat';

    const nextAvatar =
      allowCatalog && isWearingBcHatOrNone
        ? { ...currentUser.avatarColors, equippedHatId: matchedOpt?.hatId }
        : currentUser.avatarColors;

    const updated = updateCurrentUserProfile({
      membership: tier,
      avatarColors: nextAvatar
    });
    if (updated) {
      onAuthSuccess(updated, false);
    }
  };

  const handleChangeProfileGender = (gender: 'boy' | 'girl') => {
    const updated = updateCurrentUserProfile({ gender });
    if (updated) {
      onAuthSuccess(updated, false);
    }
  };

  const previewAvatar = buildStarterAvatar(signupLook, signupMembership, year);
  const showSignupFinish = Boolean(signupCompleteUser);
  const showProfileView = Boolean(currentUser && !forceForm && !showSignupFinish);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3 sm:p-4 select-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#1a1d24] border border-[#323846] rounded-xl shadow-2xl overflow-hidden text-zinc-100 max-h-[92vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Era-Adaptive Header */}
        <div className={`px-4 py-3 flex items-center justify-between ${headerClasses}`}>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-black/25 border border-white/20 flex items-center justify-center">
              {showSignupFinish ? (
                <Check size={17} />
              ) : showProfileView ? (
                <User size={17} />
              ) : tab === 'signup' ? (
                <UserPlus size={17} />
              ) : (
                <LogIn size={17} />
              )}
            </div>
            <div>
              <div className="font-black text-sm tracking-wide uppercase">
                {showSignupFinish
                  ? 'DOLOX Sign Up Finished!'
                  : showProfileView
                  ? `${currentUser?.username} • Account`
                  : isDyna
                  ? 'DynaBlocks Alpha Account'
                  : isModern2013 && tab === 'signup'
                  ? 'Sign up and start having fun!'
                  : `DOLOX ${year} ${tab === 'signup' ? 'Sign Up' : 'Login'}`}
              </div>
              <div className="text-[11px] opacity-85">
                {showSignupFinish
                  ? `Welcome to DOLOX ${signupCompleteUser?.joinYear}!`
                  : showProfileView
                  ? `Member since DOLOX ${currentUser?.joinYear}`
                  : tab === 'signup'
                  ? 'Pick Boy or Girl & create your classic DOLOX account'
                  : supportsGuest
                  ? `Currently browsing as ${guestTag}`
                  : 'Sign in with your classic DOLOX account'}
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-black/25 transition text-white/90"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        {showSignupFinish && signupCompleteUser ? (
          <div className="p-4 space-y-4">
            <div className="bg-emerald-950/50 border border-emerald-500/50 rounded-xl p-4 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-600 text-white mx-auto flex items-center justify-center shadow-lg">
                <Check size={24} />
              </div>
              <div>
                <h3 className="text-base font-black text-white">
                  Account Created: {signupCompleteUser.username}
                </h3>
                <p className="text-xs text-emerald-200/90 mt-1">
                  Starter Avatar equipped with{' '}
                  <span className="font-bold">
                    {signupCompleteUser.gender === 'girl' ? 'Girl' : 'Boy'}
                  </span>{' '}
                  style &{' '}
                  <span className="font-bold">
                    {signupCompleteUser.membership === 'None'
                      ? 'Free Account'
                      : signupCompleteUser.membership}
                  </span>
                  !
                </p>
                {signupInviteInfo && (
                  <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/15 border border-amber-400/50 text-[11px] font-bold text-amber-200">
                    <KeyRound size={12} className="text-amber-300" />
                    <span>
                      Invite key <span className="font-mono">{signupInviteInfo.code}</span> redeemed
                      (from {signupInviteInfo.creator})
                    </span>
                  </div>
                )}
              </div>

              {/* Starter Mini Avatar Preview */}
              <div className="flex items-center justify-center gap-4 bg-[#12141a] border border-[#2a2f3a] rounded-lg p-3">
                <div className="flex flex-col items-center">
                  <div
                    className="w-6 h-5 rounded-t-md border border-black/40"
                    style={{ backgroundColor: signupCompleteUser.avatarColors.head }}
                  />
                  <div
                    className="w-9 h-6 border border-black/40"
                    style={{ backgroundColor: signupCompleteUser.avatarColors.torso }}
                  />
                  <div className="flex gap-0.5">
                    <div
                      className="w-4 h-5 border border-black/40"
                      style={{ backgroundColor: signupCompleteUser.avatarColors.leftLeg }}
                    />
                    <div
                      className="w-4 h-5 border border-black/40"
                      style={{ backgroundColor: signupCompleteUser.avatarColors.rightLeg }}
                    />
                  </div>
                </div>
                <div className="text-left text-xs space-y-1">
                  <div className="font-bold text-amber-400">{signupCompleteUser.robux} Free Robux</div>
                  <div className="font-bold text-emerald-400">{signupCompleteUser.tix} Free Tix</div>
                  <div className="text-[11px] text-zinc-400">
                    Joined DOLOX {signupCompleteUser.joinYear}
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm shadow transition flex items-center justify-center gap-2"
            >
              <ShieldCheck size={16} />
              <span>Finish & Enter DOLOX</span>
            </button>

            {supportsGuest && onSelectGuestPreset && (
              <div className="pt-2 border-t border-[#2a2f3a]">
                <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 text-center mb-2">
                  Or Play Without Account as Guest
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectGuestPreset('guest');
                      onClose();
                    }}
                    className="py-1.5 px-2 rounded-lg bg-[#12141a] hover:bg-zinc-800 border border-[#2d3340] text-xs font-bold text-sky-300 transition"
                  >
                    Boy Guest
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectGuestPreset('guest_wife');
                      onClose();
                    }}
                    className="py-1.5 px-2 rounded-lg bg-[#12141a] hover:bg-zinc-800 border border-[#2d3340] text-xs font-bold text-pink-300 transition"
                  >
                    Girl Wife Guest
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : showProfileView && currentUser ? (
          <div className="p-4 space-y-4 max-h-[80vh] overflow-y-auto">
            {/* User Summary Card */}
            <div className="bg-[#12141a] border border-[#2a2f3a] rounded-lg p-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {/* Mini Avatar Swatch */}
                <div className="w-12 h-12 rounded-lg border border-zinc-700 bg-[#1f242e] flex flex-col items-center justify-center shrink-0 overflow-hidden">
                  <div
                    className="w-4 h-3 rounded-t-md border border-black/30"
                    style={{ backgroundColor: currentUser.avatarColors.head }}
                  />
                  <div
                    className="w-6 h-4 border border-black/30"
                    style={{ backgroundColor: currentUser.avatarColors.torso }}
                  />
                </div>
                <div className="min-w-0">
                  <div className="font-black text-base text-white truncate">{currentUser.username}</div>
                  <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 border border-amber-500/50 text-amber-300">
                      {currentUser.membership === 'None' ? 'Standard Member' : currentUser.membership}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                        currentUser.gender === 'girl'
                          ? 'bg-pink-500/20 border-pink-400/50 text-pink-300'
                          : 'bg-sky-500/20 border-sky-400/50 text-sky-300'
                      }`}
                    >
                      {currentUser.gender === 'girl' ? 'Girl' : 'Boy'}
                    </span>
                    <span className="text-[11px] text-zinc-400">
                      {currentUser.stats.knockouts} KOs
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-right text-xs font-bold shrink-0 space-y-0.5">
                <div className="text-amber-400">{currentUser.robux} R$</div>
                <div className="text-emerald-400">{currentUser.tix} Tix</div>
              </div>
            </div>

            {isFreeCurrencyEra2011To2014 && (
              <div className="bg-gradient-to-r from-emerald-950/70 to-amber-950/60 border border-emerald-500/40 rounded-lg p-2.5 flex items-center justify-between gap-2">
                <div className="text-[11px]">
                  <div className="font-black text-emerald-300">2011–2014 Free Tix &amp; Free Robux</div>
                  <div className="text-zinc-300">Claim instant +500 Tix &amp; +100 Robux anytime</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const updated = claimFreeTixAndRobux(500, 100);
                    if (updated) onAuthSuccess(updated, false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[11px] shrink-0 shadow transition"
                >
                  +500 Tix &amp; +100 R$
                </button>
              </div>
            )}

            {/* Gender Switcher */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                Gender
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => handleChangeProfileGender('boy')}
                  className={`py-1.5 px-2 rounded text-xs font-bold border transition ${
                    (currentUser.gender ?? 'boy') === 'boy'
                      ? 'bg-[#0070d6] text-white border-sky-400'
                      : 'bg-[#12141a] text-zinc-400 border-[#2a2f3a] hover:text-white'
                  }`}
                >
                  Boy
                </button>
                <button
                  type="button"
                  onClick={() => handleChangeProfileGender('girl')}
                  className={`py-1.5 px-2 rounded text-xs font-bold border transition ${
                    currentUser.gender === 'girl'
                      ? 'bg-pink-600 text-white border-pink-400'
                      : 'bg-[#12141a] text-zinc-400 border-[#2a2f3a] hover:text-white'
                  }`}
                >
                  Girl
                </button>
              </div>
            </div>

            {/* Builders Club Tier Selector */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                Builders Club Status (Includes Hardhat)
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {MEMBERSHIP_OPTIONS.map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleChangeMembership(opt.id)}
                    className={`py-1.5 px-2 rounded text-[11px] font-bold border transition ${
                      currentUser.membership === opt.id
                        ? `${opt.colorClass} ring-2 ring-white/40`
                        : 'bg-[#12141a] text-zinc-400 border-[#2a2f3a] hover:text-white'
                    }`}
                  >
                    {opt.badge}
                  </button>
                ))}
              </div>
            </div>

            {/* Blurb Editor */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                Profile Blurb
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={120}
                  value={blurbDraft}
                  onChange={e => setBlurbDraft(e.target.value)}
                  className="flex-1 bg-[#12141a] border border-[#2d3340] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#0070d6]"
                  placeholder="Write your classic DOLOX status..."
                />
                <button
                  type="button"
                  onClick={handleSaveProfileBlurb}
                  className="px-3 py-1.5 rounded-lg bg-[#0070d6] hover:bg-[#005fb8] text-white text-xs font-bold flex items-center gap-1 transition"
                >
                  {blurbSaved ? <Check size={14} /> : null}
                  <span>{blurbSaved ? 'Saved' : 'Save'}</span>
                </button>
              </div>
            </div>

            {/* Player-Created Invite Keys */}
            <InviteKeysPanel
              username={currentUser.username}
              creatorId={currentUser.id}
              compact
            />

            {/* Footer Actions */}
            <div className="flex items-center justify-end pt-2 border-t border-[#2a2f3a] gap-2">
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  onClose();
                }}
                className="px-3 py-2 rounded-lg bg-red-600/90 hover:bg-red-600 text-white text-xs font-bold flex items-center gap-1.5 transition"
              >
                <LogOut size={14} />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="p-4 space-y-4 max-h-[80vh] overflow-y-auto">
            {/* Login / Sign Up Tabs */}
            <div className="grid grid-cols-2 bg-[#12141a] p-1 rounded-lg border border-[#2a2f3a]">
              <button
                type="button"
                onClick={() => {
                  setTab('login');
                  setErrorMsg(null);
                }}
                className={`py-1.5 rounded-md text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                  tab === 'login'
                    ? 'bg-[#0070d6] text-white shadow'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <LogIn size={14} />
                <span>Log In</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('signup');
                  setErrorMsg(null);
                }}
                className={`py-1.5 rounded-md text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                  tab === 'signup'
                    ? 'bg-emerald-600 text-white shadow'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <UserPlus size={14} />
                <span>Sign Up</span>
              </button>
            </div>

            {errorMsg && (
              <div className="bg-red-950/70 border border-red-500/60 text-red-200 text-xs px-3 py-2 rounded-lg">
                {errorMsg}
              </div>
            )}

            {tab === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-3">
                {savedUsernames.length > 0 && (
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                      Saved Accounts on This Device
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {savedUsernames.map(name => (
                        <button
                          key={name}
                          type="button"
                          onClick={() => setLoginId(name)}
                          className={`px-2 py-0.5 rounded text-[11px] font-bold border transition ${
                            loginId === name
                              ? 'bg-[#0070d6] text-white border-blue-400'
                              : 'bg-[#12141a] text-zinc-300 border-[#2d3340] hover:border-zinc-500'
                          }`}
                        >
                          {name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">
                    Username
                  </label>
                  <input
                    type="text"
                    required
                    autoComplete="username"
                    value={loginId}
                    onChange={e => setLoginId(e.target.value)}
                    placeholder="e.g. Bloxxer2007"
                    className="w-full bg-[#12141a] border border-[#2d3340] rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#0070d6]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={loginPass}
                      onChange={e => setLoginPass(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full bg-[#12141a] border border-[#2d3340] rounded-lg px-3 py-2 pr-9 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#0070d6]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 rounded-lg bg-[#0070d6] hover:bg-[#005fb8] disabled:opacity-60 text-white font-black text-sm shadow transition flex items-center justify-center gap-2"
                >
                  <LogIn size={16} />
                  <span>{submitting ? 'Signing In...' : 'Log In to DOLOX'}</span>
                </button>

                {/* Quick Guest Mode Picker: Boy Guest or Girl Wife Guest */}
                {supportsGuest && onSelectGuestPreset && (
                  <div className="pt-2 border-t border-[#2a2f3a] space-y-1.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 text-center">
                      Quick Guest Play
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectGuestPreset('guest');
                          onClose();
                        }}
                        className="py-1.5 px-2 rounded-lg bg-[#12141a] hover:bg-zinc-800 border border-[#2d3340] text-xs font-bold text-sky-300 transition"
                      >
                        Boy Guest
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectGuestPreset('guest_wife');
                          onClose();
                        }}
                        className="py-1.5 px-2 rounded-lg bg-[#12141a] hover:bg-zinc-800 border border-[#2d3340] text-xs font-bold text-pink-300 transition"
                      >
                        Girl Wife Guest
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-1 text-[11px] text-zinc-400">
                  <button
                    type="button"
                    onClick={() => setTab('signup')}
                    className="text-sky-400 hover:underline font-semibold"
                  >
                    Need an account? Sign Up
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="text-zinc-400 hover:text-white font-semibold"
                  >
                    {supportsGuest ? `Play as ${guestTag}` : 'Continue'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSignupSubmit} className="space-y-3">
                {isFreeCurrencyEra2011To2014 && (
                  <div className="bg-gradient-to-r from-emerald-950/80 to-amber-950/70 border border-emerald-500/50 rounded-lg px-3 py-2 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-black text-emerald-300">2011–2014 Free Tix &amp; Free Robux!</div>
                      <div className="text-[11px] text-zinc-200">
                        Sign up now to receive 5,000 Free Tix &amp; 1,000 Free Robux.
                      </div>
                    </div>
                    <span className="px-2 py-1 rounded bg-amber-500/20 border border-amber-400/50 text-amber-300 font-black text-[10px] shrink-0">
                      FREE
                    </span>
                  </div>
                )}

                {/* Classic Roblox Gender Picker: Boy / Girl */}
                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">
                    Gender *
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectGender('boy')}
                      className={`py-2 px-3 rounded-lg border text-xs font-black flex items-center justify-center gap-2 transition ${
                        signupGender === 'boy'
                          ? 'bg-[#0070d6] border-sky-400 text-white shadow'
                          : 'bg-[#12141a] border-[#2d3340] text-zinc-400 hover:text-white'
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-sky-300" />
                      <span>Boy</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectGender('girl')}
                      className={`py-2 px-3 rounded-lg border text-xs font-black flex items-center justify-center gap-2 transition ${
                        signupGender === 'girl'
                          ? 'bg-pink-600 border-pink-400 text-white shadow'
                          : 'bg-[#12141a] border-[#2d3340] text-zinc-400 hover:text-white'
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-pink-200" />
                      <span>Girl</span>
                    </button>
                  </div>
                </div>

                {/* Starter Avatar Look */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-zinc-300">
                      Starter Avatar Look
                    </label>
                    <div className="flex items-center gap-1.5 text-[10px] text-zinc-400">
                      <span
                        className="w-2.5 h-2.5 rounded-xs border border-black/40"
                        style={{ backgroundColor: previewAvatar.head }}
                      />
                      <span
                        className="w-2.5 h-2.5 rounded-xs border border-black/40"
                        style={{ backgroundColor: previewAvatar.torso }}
                      />
                      <span
                        className="w-2.5 h-2.5 rounded-xs border border-black/40"
                        style={{ backgroundColor: previewAvatar.leftLeg }}
                      />
                    </div>
                  </div>
                  <div className={`grid gap-1.5 ${supportsGuest ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-2'}`}>
                    {(
                      [
                        { id: 'boy', label: 'Boy', ring: 'border-sky-400 bg-sky-950/60 text-sky-200' },
                        { id: 'girl', label: 'Girl', ring: 'border-pink-400 bg-pink-950/60 text-pink-200' },
                        ...(supportsGuest
                          ? [
                              { id: 'boy_guest' as const, label: 'Boy Guest', ring: 'border-zinc-400 bg-zinc-800 text-white' },
                              { id: 'girl_wife_guest' as const, label: 'Girl Wife Guest', ring: 'border-pink-400 bg-pink-950/60 text-pink-200' }
                            ]
                          : [])
                      ] as { id: StarterLookId; label: string; ring: string }[]
                    ).map(opt => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectStarterLook(opt.id)}
                        className={`py-1.5 px-2 rounded-md border text-[11px] font-bold transition truncate ${
                          signupLook === opt.id
                            ? opt.ring
                            : 'bg-[#12141a] border-[#2d3340] text-zinc-400 hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {is2010To2015 && (
                  <div>
                    <label className="block text-xs font-bold text-zinc-300 mb-1">
                      Birthday ({year} Sign Up)
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      <select
                        value={signupBirthMonth}
                        onChange={e => setSignupBirthMonth(e.target.value)}
                        className="bg-[#12141a] border border-[#2d3340] rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                      >
                        {[
                          'January', 'February', 'March', 'April', 'May', 'June',
                          'July', 'August', 'September', 'October', 'November', 'December'
                        ].map(m => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                      <select
                        value={signupBirthDay}
                        onChange={e => setSignupBirthDay(e.target.value)}
                        className="bg-[#12141a] border border-[#2d3340] rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                      >
                        {Array.from({ length: 31 }, (_, i) => String(i + 1)).map(d => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                      <select
                        value={signupBirthYear}
                        onChange={e => setSignupBirthYear(e.target.value)}
                        className="bg-[#12141a] border border-[#2d3340] rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                      >
                        {Array.from({ length: 22 }, (_, i) => String(2009 - i)).map(y => (
                          <option key={y} value={y}>{y}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">
                    Username *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    maxLength={20}
                    autoComplete="username"
                    value={signupUsername}
                    onChange={e => setSignupUsername(e.target.value)}
                    placeholder={is2010To2015 ? 'DontUseRealName2012' : 'Bloxxer2007'}
                    className="w-full bg-[#12141a] border border-[#2d3340] rounded-lg px-3 py-1.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-bold text-zinc-300 mb-1">
                      Password *
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={4}
                        autoComplete="new-password"
                        value={signupPass}
                        onChange={e => setSignupPass(e.target.value)}
                        placeholder="Min 4 chars"
                        className="w-full bg-[#12141a] border border-[#2d3340] rounded-lg px-3 py-1.5 pr-8 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                        tabIndex={-1}
                      >
                        {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-300 mb-1">
                      Confirm Password *
                    </label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={4}
                      autoComplete="new-password"
                      value={signupConfirm}
                      onChange={e => setSignupConfirm(e.target.value)}
                      placeholder="Repeat password"
                      className="w-full bg-[#12141a] border border-[#2d3340] rounded-lg px-3 py-1.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Starter Membership */}
                <div className="flex items-center justify-between gap-2 bg-[#12141a] border border-[#2a2f3a] rounded-lg px-2.5 py-2 text-xs">
                  <div className="flex items-center gap-1.5 text-amber-300 font-bold">
                    <Sparkles size={14} />
                    <span>Builders Club:</span>
                  </div>
                  <select
                    value={signupMembership}
                    onChange={e => setSignupMembership(e.target.value as MembershipTier)}
                    className="bg-[#1c2028] border border-[#323846] rounded px-2 py-1 text-xs font-bold text-white focus:outline-none"
                  >
                    {MEMBERSHIP_OPTIONS.map(m => (
                      <option key={m.id} value={m.id}>
                        {m.id}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Sign Up Invite Key */}
                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">
                    Invite Key <span className="text-zinc-500 font-normal">(optional)</span>
                  </label>
                  <div className="relative">
                    <KeyRound
                      size={14}
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 text-amber-400 pointer-events-none"
                    />
                    <input
                      type="text"
                      maxLength={15}
                      value={signupInviteKey}
                      onChange={e => setSignupInviteKey(normalizeInviteCode(e.target.value))}
                      placeholder="DOLOX-XXXX-XXXX"
                      className="w-full bg-[#12141a] border border-[#2d3340] rounded-lg pl-8 pr-3 py-1.5 text-sm font-mono uppercase text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <div className="text-[10px] text-zinc-400 mt-1">
                    Have a key from a friend? Enter it here to redeem it when your account is created.
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-black text-sm shadow transition flex items-center justify-center gap-2"
                >
                  <ShieldCheck size={16} />
                  <span>{submitting ? 'Creating Account...' : 'Finish Sign Up & Play'}</span>
                </button>

                {supportsGuest && onSelectGuestPreset && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectGuestPreset('guest');
                        onClose();
                      }}
                      className="py-1.5 px-2 rounded-lg bg-[#12141a] hover:bg-zinc-800 border border-[#2d3340] text-[11px] font-bold text-sky-300 transition"
                    >
                      Play Boy Guest
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectGuestPreset('guest_wife');
                        onClose();
                      }}
                      className="py-1.5 px-2 rounded-lg bg-[#12141a] hover:bg-zinc-800 border border-[#2d3340] text-[11px] font-bold text-pink-300 transition"
                    >
                      Play Girl Wife Guest
                    </button>
                  </div>
                )}

                <div className="text-[11px] text-zinc-400 text-center">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => setTab('login')}
                    className="text-sky-400 hover:underline font-semibold"
                  >
                    Log In
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

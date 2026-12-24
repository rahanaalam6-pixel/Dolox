import React, { useEffect, useRef, useState } from 'react';
import { Camera, RotateCcw, ImagePlus, Check, AlertCircle } from 'lucide-react';
import { AccountSession, AvatarColors } from '../types/roblox';
import { updateCurrentUserProfile } from '../utils/authStorage';
import {
  isSafeBannerDataUrl,
  loadGuestProfileBanner,
  processBannerImageFile,
  saveGuestProfileBanner
} from '../utils/profileBannerStorage';
import { syncMyPublicProfile } from '../utils/publicProfilesStorage';

interface ProfileBanner2015Props {
  currentUser?: AccountSession | null;
  guestTag?: string;
  avatarColors?: AvatarColors;
  robuxBalance?: number;
  tixBalance?: number;
  onAuthSuccess?: (user: AccountSession, isNewSignup?: boolean) => void;
  onOpenWardrobe?: () => void;
  onOpenAuth?: (tab?: 'login' | 'signup') => void;
}

export const ProfileBanner2015: React.FC<ProfileBanner2015Props> = ({
  currentUser,
  guestTag = 'Guest',
  avatarColors,
  robuxBalance = 0,
  tixBalance = 0,
  onAuthSuccess,
  onOpenWardrobe,
  onOpenAuth
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [guestBannerUrl, setGuestBannerUrl] = useState<string | null>(() => loadGuestProfileBanner());
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    setGuestBannerUrl(loadGuestProfileBanner());
  }, [currentUser?.id]);

  const activeBannerUrl =
    currentUser && isSafeBannerDataUrl(currentUser.profileBannerUrl)
      ? currentUser.profileBannerUrl
      : guestBannerUrl;

  const displayName = currentUser?.username || guestTag || 'Guest';
  const avatar = currentUser?.avatarColors || avatarColors;
  const headColor = avatar?.head || '#f5cd2f';
  const torsoColor = avatar?.torso || '#0d69ab';
  const leftArmColor = avatar?.leftArm || headColor;
  const rightArmColor = avatar?.rightArm || headColor;
  const displayRobux = currentUser ? currentUser.robux : robuxBalance;
  const displayTix = currentUser ? currentUser.tix : tixBalance;

  useEffect(() => {
    if (!displayName || !avatar) return;
    syncMyPublicProfile({
      username: displayName,
      userId: currentUser?.id,
      bio: currentUser?.blurb,
      profileBannerUrl: activeBannerUrl || null,
      membership: currentUser?.membership,
      joinYear: currentUser?.joinYear ?? 2015,
      avatarColors: avatar,
      knockouts: currentUser?.stats?.knockouts ?? 0,
      wipes: currentUser?.stats?.wipes ?? 0
    });
  }, [displayName, currentUser?.id, currentUser?.blurb, currentUser?.membership, activeBannerUrl]);

  const showFeedback = (type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => {
      setFeedback(prev => (prev?.text === text ? null : prev));
    }, 3000);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    setFeedback(null);
    try {
      const dataUrl = await processBannerImageFile(file);
      if (currentUser) {
        const updated = updateCurrentUserProfile({ profileBannerUrl: dataUrl });
        if (!updated) {
          throw new Error('Could not save banner to your account.');
        }
        onAuthSuccess?.(updated, false);
        void syncMyPublicProfile({
          username: updated.username,
          userId: updated.id,
          bio: updated.blurb,
          profileBannerUrl: dataUrl,
          membership: updated.membership,
          joinYear: updated.joinYear,
          avatarColors: updated.avatarColors,
          knockouts: updated.stats.knockouts,
          wipes: updated.stats.wipes
        });
      } else {
        saveGuestProfileBanner(dataUrl);
        setGuestBannerUrl(dataUrl);
        if (avatar) {
          void syncMyPublicProfile({
            username: displayName,
            profileBannerUrl: dataUrl,
            joinYear: 2015,
            avatarColors: avatar
          });
        }
      }
      showFeedback('ok', 'Profile banner updated!');
    } catch (err) {
      showFeedback('err', err instanceof Error ? err.message : 'Could not update profile banner.');
    } finally {
      setUploading(false);
    }
  };

  const handleResetBanner = () => {
    try {
      if (currentUser) {
        const updated = updateCurrentUserProfile({ profileBannerUrl: undefined });
        if (updated) {
          onAuthSuccess?.(updated, false);
          void syncMyPublicProfile({
            username: updated.username,
            userId: updated.id,
            bio: updated.blurb,
            profileBannerUrl: null,
            membership: updated.membership,
            joinYear: updated.joinYear,
            avatarColors: updated.avatarColors,
            knockouts: updated.stats.knockouts,
            wipes: updated.stats.wipes
          });
        }
      } else {
        saveGuestProfileBanner(null);
        setGuestBannerUrl(null);
        if (avatar) {
          void syncMyPublicProfile({
            username: displayName,
            profileBannerUrl: null,
            joinYear: 2015,
            avatarColors: avatar
          });
        }
      }
      showFeedback('ok', 'Reset to default 2015 banner.');
    } catch {
      showFeedback('err', 'Could not reset banner.');
    }
  };

  return (
    <div className="mb-3 rounded-lg overflow-hidden border border-[#b8c6d4] bg-white shadow-sm">
      {/* Hidden PC & Mobile file picker */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* 2015 Profile Banner Canvas */}
      <div className="relative h-36 sm:h-44 w-full overflow-hidden bg-gradient-to-r from-[#0055a5] via-[#0074bd] to-[#34a2e3]">
        {activeBannerUrl ? (
          <img
            src={activeBannerUrl}
            alt={`${displayName}'s profile banner`}
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_25%,rgba(255,255,255,0.22),transparent_45%),radial-gradient(circle_at_85%_75%,rgba(255,255,255,0.16),transparent_40%)]" />
            <div className="absolute -right-8 -top-8 w-44 h-44 rounded-full border-[18px] border-white/10" />
            <div className="absolute left-1/3 bottom-0 w-56 h-24 rounded-t-full bg-white/10" />
          </>
        )}

        {/* Readability Scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/15" />

        {/* Top-Right Upload / Reset Controls (PC & Mobile friendly tap targets) */}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 z-10">
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="px-2.5 sm:px-3 py-1.5 rounded-md bg-white/95 hover:bg-white text-[#0055a5] font-bold text-[11px] sm:text-xs shadow flex items-center gap-1.5 transition active:scale-95 disabled:opacity-60"
            title="Upload a profile banner image from PC or mobile"
          >
            {uploading ? <ImagePlus size={13} className="animate-pulse" /> : <Camera size={13} />}
            <span>{uploading ? 'Updating...' : 'Change Banner'}</span>
          </button>
          {activeBannerUrl && (
            <button
              type="button"
              onClick={handleResetBanner}
              className="px-2 py-1.5 rounded-md bg-black/60 hover:bg-black/80 text-white font-bold text-[11px] border border-white/30 flex items-center gap-1 transition"
              title="Reset to default 2015 banner"
            >
              <RotateCcw size={12} />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}
        </div>

        {/* Bottom-Left 2015 Profile Summary */}
        <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4 flex items-end justify-between gap-3">
          <div className="flex items-end gap-3 min-w-0">
            {/* 2015 Circular Avatar Bust Badge */}
            <button
              type="button"
              onClick={onOpenWardrobe}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 border-white bg-[#eef3f8] shadow-md flex flex-col items-center justify-end overflow-hidden shrink-0 hover:scale-105 transition"
              title="Customize avatar"
            >
              <div
                className="w-6 h-6 sm:w-7 sm:h-7 rounded-md border border-black/20 mb-0.5"
                style={{ backgroundColor: headColor }}
              />
              <div className="flex items-start justify-center -mb-1">
                <div
                  className="w-2.5 h-6 sm:w-3 sm:h-7 rounded-tl-sm border border-black/15"
                  style={{ backgroundColor: leftArmColor }}
                />
                <div
                  className="w-7 h-7 sm:w-8 sm:h-8 border-y border-black/15"
                  style={{ backgroundColor: torsoColor }}
                />
                <div
                  className="w-2.5 h-6 sm:w-3 sm:h-7 rounded-tr-sm border border-black/15"
                  style={{ backgroundColor: rightArmColor }}
                />
              </div>
            </button>

            <div className="min-w-0 pb-0.5 text-white">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-2xl font-black leading-tight drop-shadow truncate">
                  {displayName}
                </h2>
                <span className="px-2 py-0.5 rounded bg-[#0074bd]/90 border border-sky-300/60 text-[10px] font-bold uppercase tracking-wide">
                  {currentUser
                    ? currentUser.membership === 'None'
                      ? '2015 Member'
                      : currentUser.membership
                    : 'Guest'}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-white/90 truncate max-w-md drop-shadow">
                {currentUser?.blurb || 'DOLOX 2015 Profile Banner — tap Change Banner to upload from PC or mobile!'}
              </p>
            </div>
          </div>

          {/* Right Quick Actions / Stats */}
          <div className="hidden sm:flex items-center gap-2 shrink-0 pb-0.5">
            <div className="px-2.5 py-1 rounded-md bg-black/50 border border-white/20 text-[11px] font-bold text-amber-300">
              {displayRobux.toLocaleString()} R$
            </div>
            <div className="px-2.5 py-1 rounded-md bg-black/50 border border-white/20 text-[11px] font-bold text-emerald-300">
              {displayTix.toLocaleString()} Tix
            </div>
            {!currentUser && onOpenAuth && (
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="px-3 py-1 rounded-md bg-[#00a2ff] hover:bg-[#008de0] text-white font-bold text-xs shadow transition"
              >
                Sign Up
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Inline Status Strip */}
      {feedback && (
        <div
          className={`px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 border-t ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-red-50 text-red-700 border-red-200'
          }`}
        >
          {feedback.type === 'ok' ? <Check size={13} /> : <AlertCircle size={13} />}
          <span>{feedback.text}</span>
        </div>
      )}
    </div>
  );
};

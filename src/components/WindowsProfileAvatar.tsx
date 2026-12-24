import React, { useEffect, useRef, useState } from 'react';
import { Camera } from 'lucide-react';
import {
  WIN_PFP_EVENT,
  loadWindowsProfilePic,
  processWindowsProfilePicFile,
  saveWindowsProfilePic,
  type WindowsOsKind
} from '../utils/windowsProfilePicStorage';

interface WindowsProfileAvatarProps {
  os: WindowsOsKind;
  className: string;
  imgClassName?: string;
  fallback?: React.ReactNode;
  title?: string;
  onChanged?: (dataUrl: string | null) => void;
  onError?: (msg: string) => void;
}

export const WindowsProfileAvatar: React.FC<WindowsProfileAvatarProps> = ({
  os,
  className,
  imgClassName = 'w-full h-full object-cover',
  fallback = ':)',
  title = 'Click to change profile picture (PC or mobile)',
  onChanged,
  onError
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [picUrl, setPicUrl] = useState<string | null>(() => loadWindowsProfilePic(os));

  useEffect(() => {
    setPicUrl(loadWindowsProfilePic(os));
    const handleSync = (e: Event) => {
      const detail = (e as CustomEvent<{ os: WindowsOsKind; dataUrl: string | null }>).detail;
      if (detail?.os === os) {
        setPicUrl(detail.dataUrl);
      }
    };
    window.addEventListener(WIN_PFP_EVENT, handleSync);
    return () => window.removeEventListener(WIN_PFP_EVENT, handleSync);
  }, [os]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await processWindowsProfilePicFile(file);
      saveWindowsProfilePic(os, dataUrl);
      setPicUrl(dataUrl);
      onChanged?.(dataUrl);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : 'Could not update profile picture.');
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      <button
        type="button"
        onClick={e => {
          e.stopPropagation();
          inputRef.current?.click();
        }}
        title={title}
        className={`relative overflow-hidden group cursor-pointer ${className}`}
      >
        {picUrl ? (
          <img src={picUrl} alt="Profile picture" className={imgClassName} />
        ) : (
          fallback
        )}
        <span className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity flex items-center justify-center text-white">
          <Camera size={14} className="drop-shadow" />
        </span>
      </button>
    </>
  );
};

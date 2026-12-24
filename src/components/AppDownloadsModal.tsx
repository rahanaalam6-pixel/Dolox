import React, { useState } from 'react';
import {
  Smartphone,
  Monitor,
  Download,
  X,
  Check,
  Info,
  ExternalLink,
  Copy,
  AlertTriangle,
  Wrench,
  FileCode2
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface AppDownloadsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'mobile' | 'pc' | 'studio';
  defaultYear?: number;
}

const SAFE_ORIGIN_RE = /^https?:\/\/[A-Za-z0-9.-]+(?::\d{1,5})?$/;

function getInitialOriginUrl(): string {
  if (typeof window === 'undefined') return 'http://localhost:3000';
  try {
    const url = new URL(window.location.origin);
    if ((url.protocol === 'https:' || url.protocol === 'http:') && SAFE_ORIGIN_RE.test(url.origin)) {
      return url.origin;
    }
  } catch {
    // Fallback below
  }
  return 'http://localhost:3000';
}

function normalizeSafeOrigin(raw: string): string | null {
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    if ((url.protocol === 'https:' || url.protocol === 'http:') && SAFE_ORIGIN_RE.test(url.origin)) {
      return url.origin;
    }
  } catch {
    return null;
  }
  return null;
}

export const AppDownloadsModal: React.FC<AppDownloadsModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'mobile',
  defaultYear = 2015
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [tab, setTab] = useState<'mobile' | 'pc' | 'studio'>(initialTab);
  const [mobileEraYear, setMobileEraYear] = useState<2012 | 2013 | 2014 | 2015>(
    defaultYear >= 2012 && defaultYear <= 2015 ? (defaultYear as 2012 | 2013 | 2014 | 2015) : 2015
  );
  const [studioEraYear, setStudioEraYear] = useState<number>(
    defaultYear >= 2006 && defaultYear <= 2015 ? defaultYear : 2015
  );
  const [appUrlInput, setAppUrlInput] = useState<string>(() => getInitialOriginUrl());
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [statusKind, setStatusKind] = useState<'ok' | 'warn'>('ok');

  const isMobileSupportedEra = defaultYear >= 2012;

  React.useEffect(() => {
    if (isOpen) {
      setTab(!isMobileSupportedEra && initialTab === 'mobile' ? 'pc' : initialTab);
      setMobileEraYear(
        defaultYear >= 2012 && defaultYear <= 2015 ? (defaultYear as 2012 | 2013 | 2014 | 2015) : 2015
      );
      setStudioEraYear(defaultYear >= 2006 && defaultYear <= 2015 ? defaultYear : 2015);
      setAppUrlInput(getInitialOriginUrl());
      setStatusMsg(null);
    }
  }, [isOpen, initialTab, defaultYear, isMobileSupportedEra]);

  if (!isOpen) return null;

  const safeOrigin = normalizeSafeOrigin(appUrlInput);
  const effectiveOrigin = safeOrigin ?? getInitialOriginUrl();
  const effectiveHost = (() => {
    try {
      return new URL(effectiveOrigin).host;
    } catch {
      return 'localhost:3000';
    }
  })();
  const mobileLaunchUrl = `${effectiveOrigin}/?year=${mobileEraYear}&view=website`;
  const studioLaunchUrl = `${effectiveOrigin}/?view=studio&year=${studioEraYear}`;
  const isPreviewHost = effectiveOrigin.includes('ais-dev-');
  const isInsideIframe = typeof window !== 'undefined' && window.self !== window.top;

  const oneLineWinCommand = `powershell -NoProfile -Command "$u='${effectiveOrigin}'; $d='$env:LOCALAPPDATA\\DOLOXLauncher'; mkdir $d -Force|Out-Null; Invoke-WebRequest ($u+'/api/downloads/launcher.bat?origin='+[uri]::EscapeDataString($u)) -OutFile ($d+'\\DOLOX-Launcher.bat'); Start-Process ($d+'\\DOLOX-Launcher.bat')"`;
  const oneLineStudioWinCommand = `powershell -NoProfile -Command "$u='${effectiveOrigin}'; $d='$env:LOCALAPPDATA\\DOLOXStudio'; mkdir $d -Force|Out-Null; Invoke-WebRequest ($u+'/api/downloads/studio-launcher.bat?origin='+[uri]::EscapeDataString($u)+'&year=${studioEraYear}') -OutFile ($d+'\\DOLOX-Studio-Launcher.bat'); Start-Process ($d+'\\DOLOX-Studio-Launcher.bat')"`;

  const showStatus = (msg: string, kind: 'ok' | 'warn' = 'ok') => {
    setStatusMsg(msg);
    setStatusKind(kind);
  };

  const handleInstallApp = async () => {
    const ok = await install();
    if (ok) {
      showStatus('DOLOX has been installed to your home screen / desktop!');
    }
  };

  const handleCopyText = async (text: string, okMsg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showStatus(okMsg);
    } catch {
      showStatus(text, 'warn');
    }
  };

  const triggerClientFileDownload = (filename: string, content: string, mimeType: string, msg: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    showStatus(msg);
  };

  const handleDownloadTwaManifest = () => {
    const twaManifest = {
      packageId: 'com.dolox.timemachine',
      host: effectiveHost,
      name: `DOLOX ${mobileEraYear}`,
      launcherName: 'DOLOX',
      display: 'standalone',
      themeColor: '#0074bd',
      navigationColor: '#121418',
      backgroundColor: '#121418',
      enableNotifications: false,
      startUrl: `/?year=${mobileEraYear}&view=website`,
      iconUrl: `${effectiveOrigin}/pwa-512x512.png`,
      maskableIconUrl: `${effectiveOrigin}/pwa-maskable-512x512.png`,
      splashScreenFadeOutDuration: 300,
      signingKey: {
        path: './android.keystore',
        alias: 'dolox'
      },
      appVersionName: '1.0.0',
      appVersionCode: 1,
      shortcuts: [],
      generatorApp: 'bubblewrap-cli',
      webManifestUrl: `${effectiveOrigin}/manifest.webmanifest`,
      fallbackType: 'customtabs',
      orientation: 'default',
      minSdkVersion: 21
    };
    triggerClientFileDownload(
      'twa-manifest.json',
      JSON.stringify(twaManifest, null, 2),
      'application/json',
      `Downloaded twa-manifest.json for ${mobileLaunchUrl}.`
    );
  };

  const handleDownloadApkBuilderBat = () => {
    const escapedManifestUrl = `${effectiveOrigin}/manifest.webmanifest`;
    const lines = [
      '@echo off',
      'setlocal',
      `title DOLOX ${mobileEraYear} APK Builder (from URL)`,
      'echo ===============================================',
      `echo   DOLOX ${mobileEraYear} Android APK Builder`,
      `echo   URL: ${mobileLaunchUrl}`,
      'echo ===============================================',
      'echo.',
      'where node >nul 2>nul',
      'if errorlevel 1 (',
      '  echo ERROR: Node.js is required. Install it from https://nodejs.org/ and run again.',
      '  pause',
      '  exit /b 1',
      ')',
      'echo Installing Google Bubblewrap CLI (official TWA APK builder)...',
      'call npm install -g @bubblewrap/cli',
      'if not exist "DOLOX-APK" mkdir "DOLOX-APK"',
      'cd /d "DOLOX-APK"',
      `echo Initializing Android APK project from ${escapedManifestUrl}...`,
      `call bubblewrap init --manifest="${escapedManifestUrl}"`,
      'echo.',
      'echo Building signed Android APK (app-release-signed.apk)...',
      'call bubblewrap build',
      'echo.',
      'echo Done! Look for app-release-signed.apk inside the DOLOX-APK folder.',
      'pause',
      'endlocal',
      'exit /b 0',
      ''
    ];
    triggerClientFileDownload(
      'DOLOX-Build-APK.bat',
      lines.join('\r\n'),
      'application/octet-stream',
      `Downloaded DOLOX-Build-APK.bat — double-click it on Windows (with Node.js) to compile a real APK for ${effectiveOrigin}.`
    );
  };

  const handleDownloadApkBuilderSh = () => {
    const manifestUrl = `${effectiveOrigin}/manifest.webmanifest`;
    const lines = [
      '#!/usr/bin/env bash',
      'set -euo pipefail',
      `echo "=== DOLOX ${mobileEraYear} Android APK Builder ==="`,
      `echo "URL: ${mobileLaunchUrl}"`,
      'if ! command -v node >/dev/null 2>&1; then',
      '  echo "ERROR: Node.js is required. Install from https://nodejs.org/"',
      '  exit 1',
      'fi',
      'npm install -g @bubblewrap/cli',
      'mkdir -p DOLOX-APK && cd DOLOX-APK',
      `bubblewrap init --manifest="${manifestUrl}"`,
      'bubblewrap build',
      'echo "Done! Find app-release-signed.apk inside ./DOLOX-APK"',
      ''
    ];
    triggerClientFileDownload(
      'build-dolox-apk.sh',
      lines.join('\n'),
      'application/x-sh',
      `Downloaded build-dolox-apk.sh — run "bash build-dolox-apk.sh" to build a real signed APK for ${effectiveOrigin}.`
    );
  };

  const handleDownloadSetupBat = () => {
    const lines = [
      '@echo off',
      'setlocal',
      'title DOLOX Time Machine Windows Setup',
      'echo Installing DOLOX Time Machine Launcher...',
      'set "INSTALL_DIR=%LOCALAPPDATA%\\DOLOXLauncher"',
      'if not exist "%INSTALL_DIR%" mkdir "%INSTALL_DIR%"',
      'set "LAUNCHER=%INSTALL_DIR%\\DOLOX-Launcher.bat"',
      '> "%LAUNCHER%" echo @echo off',
      '>> "%LAUNCHER%" echo title DOLOX Time Machine Launcher',
      `>> "%LAUNCHER%" echo set "APP_URL=${effectiveOrigin}"`,
      '>> "%LAUNCHER%" echo where msedge ^>nul 2^>nul',
      '>> "%LAUNCHER%" echo if %%errorlevel%%==0 ( start "" msedge --app="%%APP_URL%%" ^& exit /b 0 )',
      '>> "%LAUNCHER%" echo if exist "%%ProgramFiles(x86)%%\\Microsoft\\Edge\\Application\\msedge.exe" ( start "" "%%ProgramFiles(x86)%%\\Microsoft\\Edge\\Application\\msedge.exe" --app="%%APP_URL%%" ^& exit /b 0 )',
      '>> "%LAUNCHER%" echo if exist "%%ProgramFiles%%\\Google\\Chrome\\Application\\chrome.exe" ( start "" "%%ProgramFiles%%\\Google\\Chrome\\Application\\chrome.exe" --app="%%APP_URL%%" ^& exit /b 0 )',
      '>> "%LAUNCHER%" echo if exist "%%ProgramFiles(x86)%%\\Google\\Chrome\\Application\\chrome.exe" ( start "" "%%ProgramFiles(x86)%%\\Google\\Chrome\\Application\\chrome.exe" --app="%%APP_URL%%" ^& exit /b 0 )',
      '>> "%LAUNCHER%" echo start "" "%%APP_URL%%"',
      '>> "%LAUNCHER%" echo exit /b 0',
      'set "VBS=%TEMP%\\dolox_make_shortcuts.vbs"',
      '> "%VBS%" echo Set WshShell = CreateObject("WScript.Shell")',
      '>> "%VBS%" echo DesktopPath = WshShell.SpecialFolders("Desktop")',
      '>> "%VBS%" echo ProgramsPath = WshShell.SpecialFolders("Programs")',
      '>> "%VBS%" echo Set L1 = WshShell.CreateShortcut(DesktopPath ^& "\\DOLOX.lnk")',
      '>> "%VBS%" echo L1.TargetPath = "%LAUNCHER%"',
      '>> "%VBS%" echo L1.WorkingDirectory = "%INSTALL_DIR%"',
      '>> "%VBS%" echo L1.Description = "Launch DOLOX Time Machine"',
      '>> "%VBS%" echo L1.Save',
      '>> "%VBS%" echo Set L2 = WshShell.CreateShortcut(ProgramsPath ^& "\\DOLOX.lnk")',
      '>> "%VBS%" echo L2.TargetPath = "%LAUNCHER%"',
      '>> "%VBS%" echo L2.WorkingDirectory = "%INSTALL_DIR%"',
      '>> "%VBS%" echo L2.Description = "Launch DOLOX Time Machine"',
      '>> "%VBS%" echo L2.Save',
      'cscript //nologo "%VBS%"',
      'del /q "%VBS%" >nul 2>nul',
      'echo Done! Shortcuts created on your Desktop and Start Menu.',
      'start "" "%LAUNCHER%"',
      'endlocal',
      'exit /b 0',
      ''
    ];
    triggerClientFileDownload(
      'DOLOX-Setup.bat',
      lines.join('\r\n'),
      'application/octet-stream',
      'Downloaded DOLOX-Setup.bat — double-click it on Windows to install Desktop & Start Menu shortcuts.'
    );
  };

  const handleDownloadLauncherBat = () => {
    const lines = [
      '@echo off',
      'title DOLOX Time Machine Launcher',
      `set "APP_URL=${effectiveOrigin}"`,
      'where msedge >nul 2>nul',
      'if %errorlevel%==0 ( start "" msedge --app="%APP_URL%" & exit /b 0 )',
      'if exist "%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe" ( start "" "%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe" --app="%APP_URL%" & exit /b 0 )',
      'if exist "%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe" ( start "" "%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe" --app="%APP_URL%" & exit /b 0 )',
      'if exist "%ProgramFiles(x86)%\\Google\\Chrome\\Application\\chrome.exe" ( start "" "%ProgramFiles(x86)%\\Google\\Chrome\\Application\\chrome.exe" --app="%APP_URL%" & exit /b 0 )',
      'start "" "%APP_URL%"',
      'exit /b 0',
      ''
    ];
    triggerClientFileDownload(
      'DOLOX-Launcher.bat',
      lines.join('\r\n'),
      'application/octet-stream',
      'Downloaded DOLOX-Launcher.bat — double-click to launch DOLOX in standalone app mode.'
    );
  };

  const handleDownloadShortcutUrl = () => {
    triggerClientFileDownload(
      'DOLOX.url',
      ['[InternetShortcut]', `URL=${effectiveOrigin}`, 'IconIndex=0', ''].join('\r\n'),
      'application/internet-shortcut',
      'Downloaded DOLOX.url shortcut — drag it onto your Windows desktop.'
    );
  };

  const handleDownloadStudioSetupBat = () => {
    const escapedStudioUrl = `${effectiveOrigin}/?view=studio^&year=${studioEraYear}`;
    const lines = [
      '@echo off',
      'setlocal',
      `title DOLOX Studio (${studioEraYear}) Windows Setup`,
      `echo Installing DOLOX Studio (${studioEraYear}) PC Launcher...`,
      'set "INSTALL_DIR=%LOCALAPPDATA%\\DOLOXStudio"',
      'if not exist "%INSTALL_DIR%" mkdir "%INSTALL_DIR%"',
      'set "LAUNCHER=%INSTALL_DIR%\\DOLOX-Studio-Launcher.bat"',
      '> "%LAUNCHER%" echo @echo off',
      `>> "%LAUNCHER%" echo title DOLOX Studio (${studioEraYear}) Launcher`,
      `>> "%LAUNCHER%" echo set "STUDIO_URL=${escapedStudioUrl}"`,
      '>> "%LAUNCHER%" echo where msedge ^>nul 2^>nul',
      '>> "%LAUNCHER%" echo if %%errorlevel%%==0 ( start "" msedge --app="%%STUDIO_URL%%" ^& exit /b 0 )',
      '>> "%LAUNCHER%" echo if exist "%%ProgramFiles(x86)%%\\Microsoft\\Edge\\Application\\msedge.exe" ( start "" "%%ProgramFiles(x86)%%\\Microsoft\\Edge\\Application\\msedge.exe" --app="%%STUDIO_URL%%" ^& exit /b 0 )',
      '>> "%LAUNCHER%" echo if exist "%%ProgramFiles%%\\Google\\Chrome\\Application\\chrome.exe" ( start "" "%%ProgramFiles%%\\Google\\Chrome\\Application\\chrome.exe" --app="%%STUDIO_URL%%" ^& exit /b 0 )',
      '>> "%LAUNCHER%" echo if exist "%%ProgramFiles(x86)%%\\Google\\Chrome\\Application\\chrome.exe" ( start "" "%%ProgramFiles(x86)%%\\Google\\Chrome\\Application\\chrome.exe" --app="%%STUDIO_URL%%" ^& exit /b 0 )',
      '>> "%LAUNCHER%" echo start "" "%%STUDIO_URL%%"',
      '>> "%LAUNCHER%" echo exit /b 0',
      'set "VBS=%TEMP%\\dolox_studio_shortcuts.vbs"',
      '> "%VBS%" echo Set WshShell = CreateObject("WScript.Shell")',
      '>> "%VBS%" echo DesktopPath = WshShell.SpecialFolders("Desktop")',
      '>> "%VBS%" echo ProgramsPath = WshShell.SpecialFolders("Programs")',
      '>> "%VBS%" echo Set L1 = WshShell.CreateShortcut(DesktopPath ^& "\\DOLOX Studio.lnk")',
      '>> "%VBS%" echo L1.TargetPath = "%LAUNCHER%"',
      '>> "%VBS%" echo L1.WorkingDirectory = "%INSTALL_DIR%"',
      `>> "%VBS%" echo L1.Description = "Launch DOLOX Studio (${studioEraYear})"`,
      '>> "%VBS%" echo L1.Save',
      '>> "%VBS%" echo Set L2 = WshShell.CreateShortcut(ProgramsPath ^& "\\DOLOX Studio.lnk")',
      '>> "%VBS%" echo L2.TargetPath = "%LAUNCHER%"',
      '>> "%VBS%" echo L2.WorkingDirectory = "%INSTALL_DIR%"',
      `>> "%VBS%" echo L2.Description = "Launch DOLOX Studio (${studioEraYear})"`,
      '>> "%VBS%" echo L2.Save',
      'cscript //nologo "%VBS%"',
      'del /q "%VBS%" >nul 2>nul',
      'echo Done! DOLOX Studio shortcuts created on your Desktop and Start Menu.',
      'start "" "%LAUNCHER%"',
      'endlocal',
      'exit /b 0',
      ''
    ];
    triggerClientFileDownload(
      'DOLOX-Studio-Setup.bat',
      lines.join('\r\n'),
      'application/octet-stream',
      `Downloaded DOLOX-Studio-Setup.bat (${studioEraYear}) — double-click it on Windows to install Studio shortcuts.`
    );
  };

  const handleDownloadStudioLauncherBat = () => {
    const lines = [
      '@echo off',
      `title DOLOX Studio (${studioEraYear}) Launcher`,
      `set "STUDIO_URL=${studioLaunchUrl}"`,
      'where msedge >nul 2>nul',
      'if %errorlevel%==0 ( start "" msedge --app="%STUDIO_URL%" & exit /b 0 )',
      'if exist "%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe" ( start "" "%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe" --app="%STUDIO_URL%" & exit /b 0 )',
      'if exist "%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe" ( start "" "%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe" --app="%STUDIO_URL%" & exit /b 0 )',
      'if exist "%ProgramFiles(x86)%\\Google\\Chrome\\Application\\chrome.exe" ( start "" "%ProgramFiles(x86)%\\Google\\Chrome\\Application\\chrome.exe" --app="%STUDIO_URL%" & exit /b 0 )',
      'start "" "%STUDIO_URL%"',
      'exit /b 0',
      ''
    ];
    triggerClientFileDownload(
      'DOLOX-Studio-Launcher.bat',
      lines.join('\r\n'),
      'application/octet-stream',
      `Downloaded DOLOX-Studio-Launcher.bat (${studioEraYear}) — double-click to launch DOLOX Studio directly.`
    );
  };

  const handleDownloadStudioShortcutUrl = () => {
    triggerClientFileDownload(
      'DOLOX-Studio.url',
      ['[InternetShortcut]', `URL=${studioLaunchUrl}`, 'IconIndex=0', ''].join('\r\n'),
      'application/internet-shortcut',
      `Downloaded DOLOX-Studio.url (${studioEraYear}) — drag it onto your Windows desktop.`
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3">
      <div className="w-full max-w-lg rounded-xl overflow-hidden bg-[#1a1e26] border border-zinc-700 text-white shadow-2xl max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-4 py-3 bg-[#0074bd] border-b border-[#00558a] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Download size={18} className="shrink-0" />
            <div className="min-w-0">
              <div className="font-black text-sm truncate">Download DOLOX</div>
              <div className="text-[11px] text-sky-100 truncate">
                APK from URL, Mobile App &amp; Windows PC Launcher
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded hover:bg-black/20 transition cursor-pointer"
            title="Close"
          >
            <X size={17} />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-3 bg-[#12151b] p-1 border-b border-zinc-700 gap-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              setTab('mobile');
              setStatusMsg(null);
            }}
            className={`py-2 px-2 rounded-lg text-[11px] font-black flex items-center justify-center gap-1 transition cursor-pointer ${
              tab === 'mobile' ? 'bg-emerald-600 text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Smartphone size={13} className="shrink-0" />
            <span className="truncate">APK &amp; Mobile</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('pc');
              setStatusMsg(null);
            }}
            className={`py-2 px-2 rounded-lg text-[11px] font-black flex items-center justify-center gap-1 transition cursor-pointer ${
              tab === 'pc' ? 'bg-[#0074bd] text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Monitor size={13} className="shrink-0" />
            <span className="truncate">PC Launcher</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('studio');
              setStatusMsg(null);
            }}
            className={`py-2 px-2 rounded-lg text-[11px] font-black flex items-center justify-center gap-1 transition cursor-pointer ${
              tab === 'studio' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Wrench size={13} className="shrink-0" />
            <span className="truncate">Studio PC</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-3 text-xs overflow-y-auto">
          {/* Shared Target App URL Input */}
          <div className="rounded-lg bg-[#12151b] border border-zinc-700 p-2.5 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="dolox-download-url" className="text-[11px] font-bold text-zinc-200">
                App URL for APK &amp; Launchers:
              </label>
              <a
                href={effectiveOrigin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[10px] text-sky-400 hover:text-sky-300 underline inline-flex items-center gap-0.5 shrink-0"
              >
                Open in full tab <ExternalLink size={10} />
              </a>
            </div>
            <div className="flex items-center gap-1.5">
              <input
                id="dolox-download-url"
                type="url"
                value={appUrlInput}
                onChange={e => setAppUrlInput(e.target.value)}
                placeholder="https://your-published-app-url"
                className="flex-1 min-w-0 px-2.5 py-1.5 rounded bg-[#1f2430] border border-zinc-600 text-white text-[11px] font-mono outline-none focus:border-sky-500"
              />
              <button
                type="button"
                onClick={() =>
                  void handleCopyText(effectiveOrigin, 'Copied App URL to clipboard!')
                }
                className="px-2.5 py-1.5 rounded bg-zinc-700 hover:bg-zinc-600 text-white font-bold text-[11px] flex items-center gap-1 shrink-0 cursor-pointer"
                title="Copy URL"
              >
                <Copy size={12} />
                <span>Copy</span>
              </button>
            </div>
            {!safeOrigin && (
              <div className="text-[10px] text-red-400 font-semibold">
                Enter a valid http:// or https:// base URL (no spaces or special characters).
              </div>
            )}
            {(isPreviewHost || isInsideIframe) && (
              <div className="text-[10px] text-amber-300 flex items-start gap-1 pt-0.5">
                <AlertTriangle size={12} className="shrink-0 mt-0.5" />
                <span>
                  {isInsideIframe
                    ? 'You are inside the preview frame — paste your published URL above or click "Open in full tab" first.'
                    : 'This is a private dev preview URL. Paste your published URL above so the APK & launcher work without signing in.'}
                </span>
              </div>
            )}
          </div>

          {tab === 'mobile' ? (
            !isMobileSupportedEra ? (
              <div className="rounded-lg bg-[#232833] border border-amber-500/50 p-4 space-y-3 text-center">
                <div className="w-12 h-12 rounded-xl bg-zinc-800 border border-zinc-600 flex items-center justify-center mx-auto text-zinc-400">
                  <Smartphone size={24} />
                </div>
                <div className="space-y-1">
                  <div className="font-black text-sm text-white">
                    Mobile Not Supported in {defaultYear}
                  </div>
                  <p className="text-[11px] text-zinc-300 leading-relaxed">
                    <strong>2004–2011</strong> eras are <strong>PC only</strong>. Mobile &amp; APK support starts in <strong>2012–2015</strong>. Switch the Time Machine year to 2012–2015 for Android APK, or download the Windows PC Launcher.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTab('pc')}
                  className="px-4 py-2 rounded-lg bg-[#0074bd] hover:bg-[#008ae0] text-white font-black text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Monitor size={14} />
                  <span>Go to Windows PC Launcher</span>
                </button>
              </div>
            ) : (
              <>
                <div className="rounded-lg bg-[#232833] border border-zinc-700 p-3 space-y-2.5">
                  <div className="flex items-start gap-2.5">
                    <img
                      src="/pwa-192x192.png"
                      alt="DOLOX App Icon"
                      className="w-12 h-12 rounded-xl border border-white/20 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-black text-sm text-white">Android App &amp; APK from URL (2012–2015)</div>
                      <div className="text-[11px] text-zinc-300 mt-0.5">
                        Pick your era and install directly from your App URL as a fullscreen Android/iOS app (WebAPK), or download the standalone APK builder below.
                      </div>
                    </div>
                  </div>

                  {/* 2012-2015 Era Selector */}
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-wide text-zinc-400">
                      Launch Era:
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {([2012, 2013, 2014, 2015] as const).map(yr => (
                        <button
                          key={yr}
                          type="button"
                          onClick={() => setMobileEraYear(yr)}
                          className={`py-1.5 rounded-md text-xs font-black border transition cursor-pointer ${
                            mobileEraYear === yr
                              ? 'bg-[#0074bd] border-[#40a9ff] text-white'
                              : 'bg-[#151820] border-zinc-700 text-zinc-300 hover:bg-zinc-800'
                          }`}
                        >
                          {yr}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Live Launch URL */}
                  <div className="rounded bg-[#151820] border border-zinc-700 p-2 space-y-1">
                    <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">
                      APK Launch URL:
                    </div>
                    <div className="flex items-center gap-1.5">
                      <code className="flex-1 min-w-0 text-[11px] text-emerald-300 font-mono truncate">
                        {mobileLaunchUrl}
                      </code>
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopyText(mobileLaunchUrl, 'Copied APK Launch URL!')
                        }
                        className="px-2 py-1 rounded bg-zinc-700 hover:bg-zinc-600 text-white font-bold text-[10px] flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        <Copy size={11} />
                        <span>Copy</span>
                      </button>
                    </div>
                  </div>

                  {isInstalled ? (
                    <div className="px-3 py-2 rounded-lg bg-emerald-950/60 border border-emerald-500/50 text-emerald-200 font-bold flex items-center gap-2">
                      <Check size={14} />
                      <span>DOLOX is already installed as an app on this device!</span>
                    </div>
                  ) : isInstallable ? (
                    <button
                      type="button"
                      onClick={handleInstallApp}
                      className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm flex items-center justify-center gap-2 shadow transition active:scale-95 cursor-pointer"
                    >
                      <Download size={16} />
                      <span>Install DOLOX {mobileEraYear} Android App</span>
                    </button>
                  ) : (
                    <div className="space-y-2">
                      <a
                        href={mobileLaunchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow transition"
                      >
                        <ExternalLink size={15} />
                        <span>Open URL to Install DOLOX {mobileEraYear} App</span>
                      </a>
                      <div className="bg-[#151820] border border-zinc-700 rounded-lg p-2.5 space-y-1 text-[11px] text-zinc-300">
                        <div className="font-bold text-white">
                          {isIOS ? 'Install on iPhone / iPad (Safari):' : '1-Tap Install on Android (Chrome WebAPK):'}
                        </div>
                        {isIOS ? (
                          <ol className="list-decimal list-inside space-y-0.5">
                            <li>Tap the button above to open in Safari.</li>
                            <li>Tap <strong>Share</strong> → <strong>Add to Home Screen</strong> → <strong>Add</strong>.</li>
                          </ol>
                        ) : (
                          <ol className="list-decimal list-inside space-y-0.5">
                            <li>Tap the button above to open in Chrome.</li>
                            <li>Tap the <strong>⋮ Menu</strong> → <strong>Install app</strong> (Chrome builds and installs a real WebAPK from this URL!).</li>
                          </ol>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Build Standalone .APK from URL (No GitHub Needed) */}
                <div className="rounded-lg bg-[#232833] border border-emerald-500/40 p-3 space-y-2.5">
                  <div className="flex items-start gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center shrink-0">
                      <FileCode2 size={18} className="text-white" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-black text-xs sm:text-sm text-white">Build Standalone .APK from URL</div>
                      <div className="text-[11px] text-zinc-300 leading-snug">
                        Generate a real signed Android <code className="font-mono">app-release-signed.apk</code> pointing to your URL using Google&apos;s official <strong>Bubblewrap CLI</strong> — no account or third-party site required.
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadApkBuilderBat}
                      className="py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow transition active:scale-95 cursor-pointer"
                    >
                      <Download size={14} />
                      <span>APK Builder (.bat)</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadApkBuilderSh}
                      className="py-2 px-3 rounded-lg bg-[#0074bd] hover:bg-[#008ae0] text-white font-black text-xs flex items-center justify-center gap-1.5 shadow transition active:scale-95 cursor-pointer"
                    >
                      <Download size={14} />
                      <span>APK Builder (.sh)</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleDownloadTwaManifest}
                    className="w-full py-2 px-3 rounded-lg bg-zinc-700 hover:bg-zinc-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <FileCode2 size={13} />
                    <span>Download TWA Config (twa-manifest.json)</span>
                  </button>
                </div>

                <div className="rounded-lg bg-amber-950/40 border border-amber-500/40 p-2.5 flex items-start gap-2 text-[11px] text-amber-100">
                  <Info size={14} className="text-amber-300 shrink-0 mt-0.5" />
                  <div>
                    <strong>No fake .APK files:</strong> This web server has no Java/Android SDK compiler, so it cannot create a raw <code className="font-mono">.apk</code> file directly. On Android, tap <strong>Open URL to Install</strong> for Chrome&apos;s built-in WebAPK, or run <strong>APK Builder (.bat / .sh)</strong> on a computer with Node.js to compile a standalone signed <code className="font-mono">.apk</code>.
                  </div>
                </div>
              </>
            )
          ) : tab === 'pc' ? (
            <>
              <div className="rounded-lg bg-[#232833] border border-zinc-700 p-3 space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <img
                    src="/pwa-192x192.png"
                    alt="DOLOX Launcher Icon"
                    className="w-12 h-12 rounded-xl border border-white/20 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="font-black text-sm text-white">DOLOX Windows PC Launcher</div>
                    <div className="text-[11px] text-zinc-300 mt-0.5">
                      Real direct downloads for Windows 7, 10, and 11 — double-click to install Desktop &amp; Start Menu shortcuts or run portably.
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadSetupBat}
                    className="py-2.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow transition active:scale-95 cursor-pointer"
                  >
                    <Download size={14} />
                    <span>Windows Setup (.bat)</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadLauncherBat}
                    className="py-2.5 px-3 rounded-lg bg-[#0074bd] hover:bg-[#008ae0] text-white font-black text-xs flex items-center justify-center gap-1.5 shadow transition active:scale-95 cursor-pointer"
                  >
                    <Download size={14} />
                    <span>Portable Launcher (.bat)</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadShortcutUrl}
                  className="w-full py-2 px-3 rounded-lg bg-zinc-700 hover:bg-zinc-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Monitor size={13} />
                  <span>Desktop Shortcut (.url)</span>
                </button>

                {isInstallable && !isInstalled && (
                  <button
                    type="button"
                    onClick={handleInstallApp}
                    className="w-full py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer"
                  >
                    <Download size={13} />
                    <span>Or 1-Click Install Desktop App (Chrome / Edge)</span>
                  </button>
                )}

                <div className="bg-[#151820] border border-zinc-700 rounded-lg p-2.5 text-[11px] text-zinc-300 space-y-1.5">
                  <div className="font-bold text-white">If your browser blocks the download inside the preview:</div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopyText(
                          oneLineWinCommand,
                          'Copied Windows Win+R command! Press Win+R, paste, and press Enter.'
                        )
                      }
                      className="px-2.5 py-1.5 rounded bg-zinc-700 hover:bg-zinc-600 text-white font-bold text-[11px] flex items-center gap-1.5 cursor-pointer"
                    >
                      <Copy size={12} />
                      <span>Copy Win+R Launcher Command</span>
                    </button>
                    <span className="text-[10px] text-zinc-400">
                      Or click <strong>Open in full tab</strong> above and retry.
                    </span>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="rounded-lg bg-[#232833] border border-zinc-700 p-3 space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <div className="w-12 h-12 rounded-xl bg-indigo-600 border border-indigo-400/50 flex items-center justify-center shrink-0">
                    <Wrench size={24} className="text-white" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-black text-sm text-white">DOLOX Studio PC Launcher</div>
                    <div className="text-[11px] text-zinc-300 mt-0.5">
                      Launch DOLOX Studio directly in a standalone Windows app window with Explorer, Toolbox (20K Lua Scripts), and Place Publishing.
                    </div>
                  </div>
                </div>

                {/* Studio Era Selector */}
                <div className="space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wide text-zinc-400">
                    Default Studio Era:
                  </div>
                  <div className="grid grid-cols-5 gap-1">
                    {[2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015].map(yr => (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => setStudioEraYear(yr)}
                        className={`py-1 rounded text-[11px] font-black border transition cursor-pointer ${
                          studioEraYear === yr
                            ? 'bg-indigo-600 border-indigo-400 text-white'
                            : 'bg-[#151820] border-zinc-700 text-zinc-300 hover:bg-zinc-800'
                        }`}
                      >
                        {yr}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Instant Direct Downloads */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadStudioSetupBat}
                    className="py-2.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow transition active:scale-95 cursor-pointer"
                  >
                    <Download size={14} />
                    <span>Studio Setup (.bat)</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadStudioLauncherBat}
                    className="py-2.5 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow transition active:scale-95 cursor-pointer"
                  >
                    <Download size={14} />
                    <span>Studio Launcher (.bat)</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadStudioShortcutUrl}
                    className="py-2 px-3 rounded-lg bg-zinc-700 hover:bg-zinc-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Monitor size={13} />
                    <span>Studio Shortcut (.url)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void handleCopyText(
                        oneLineStudioWinCommand,
                        `Copied DOLOX Studio (${studioEraYear}) Win+R command! Press Win+R, paste, and press Enter.`
                      )
                    }
                    className="py-2 px-3 rounded-lg bg-zinc-700 hover:bg-zinc-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Copy size={12} />
                    <span>Copy Win+R Command</span>
                  </button>
                </div>
              </div>

              <div className="rounded-lg bg-amber-950/40 border border-amber-500/40 p-2.5 flex items-start gap-2 text-[11px] text-amber-100">
                <Info size={14} className="text-amber-300 shrink-0 mt-0.5" />
                <div>
                  <strong>Instant Windows setup:</strong> This Linux server has no WiX/MSBuild compiler for raw <code className="font-mono">.msi</code> binaries, so <strong>Studio Setup (.bat)</strong> installs the real Desktop &amp; Start Menu launcher shortcuts directly on Windows with zero extra tools.
                </div>
              </div>
            </>
          )}

          {statusMsg && (
            <div
              className={`px-3 py-2 rounded-lg border text-[11px] font-bold flex items-start gap-1.5 break-all ${
                statusKind === 'warn'
                  ? 'bg-amber-950/70 border-amber-500/50 text-amber-200'
                  : 'bg-emerald-950/70 border-emerald-500/50 text-emerald-200'
              }`}
            >
              <Check size={13} className="shrink-0 mt-0.5" />
              <span>{statusMsg}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

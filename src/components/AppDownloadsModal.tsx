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
  AlertTriangle
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface AppDownloadsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'mobile' | 'pc';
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
  const [tab, setTab] = useState<'mobile' | 'pc'>(initialTab);
  const [mobileEraYear, setMobileEraYear] = useState<2012 | 2013 | 2014 | 2015>(
    defaultYear >= 2012 && defaultYear <= 2015 ? (defaultYear as 2012 | 2013 | 2014 | 2015) : 2015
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
      setAppUrlInput(getInitialOriginUrl());
      setStatusMsg(null);
    }
  }, [isOpen, initialTab, defaultYear, isMobileSupportedEra]);

  if (!isOpen) return null;

  const safeOrigin = normalizeSafeOrigin(appUrlInput);
  const effectiveOrigin = safeOrigin ?? getInitialOriginUrl();
  const mobileLaunchUrl = `${effectiveOrigin}/?year=${mobileEraYear}&view=website`;
  const isPreviewHost = effectiveOrigin.includes('ais-dev-');
  const isInsideIframe = typeof window !== 'undefined' && window.self !== window.top;
  const originParam = encodeURIComponent(effectiveOrigin);

  const setupBatHref = `/api/downloads/setup.bat?origin=${originParam}`;
  const launcherBatHref = `/api/downloads/launcher.bat?origin=${originParam}`;
  const shortcutUrlHref = `/api/downloads/shortcut.url?origin=${originParam}`;

  const oneLineWinCommand = `powershell -NoProfile -Command "$u='${effectiveOrigin}'; $d='$env:LOCALAPPDATA\\DOLOXLauncher'; mkdir $d -Force|Out-Null; Invoke-WebRequest ($u+'/api/downloads/launcher.bat?origin='+[uri]::EscapeDataString($u)) -OutFile ($d+'\\DOLOX-Launcher.bat'); Start-Process ($d+'\\DOLOX-Launcher.bat')"`;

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

  const triggerClientFileDownload = (filename: string, lines: string[], mimeType: string, msg: string) => {
    const blob = new Blob([lines.join('\r\n')], { type: mimeType });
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
      lines,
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
      lines,
      'application/octet-stream',
      'Downloaded DOLOX-Launcher.bat — double-click to launch DOLOX in standalone app mode.'
    );
  };

  const handleDownloadShortcutUrl = () => {
    triggerClientFileDownload(
      'DOLOX.url',
      ['[InternetShortcut]', `URL=${effectiveOrigin}`, 'IconIndex=0', ''],
      'application/internet-shortcut',
      'Downloaded DOLOX.url shortcut — drag it onto your Windows desktop.'
    );
  };

  void setupBatHref;
  void launcherBatHref;
  void shortcutUrlHref;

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
                Mobile App (Android / iOS) &amp; Windows PC Launcher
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
        <div className="grid grid-cols-2 bg-[#12151b] p-1 border-b border-zinc-700 gap-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              setTab('mobile');
              setStatusMsg(null);
            }}
            className={`py-2 px-3 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 transition cursor-pointer ${
              tab === 'mobile' ? 'bg-emerald-600 text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Smartphone size={14} />
            <span>Mobile App (Android / iOS)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('pc');
              setStatusMsg(null);
            }}
            className={`py-2 px-3 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 transition cursor-pointer ${
              tab === 'pc' ? 'bg-[#0074bd] text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Monitor size={14} />
            <span>PC Launcher (Windows)</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-3 text-xs overflow-y-auto">
          {/* Shared Target App URL Input */}
          <div className="rounded-lg bg-[#12151b] border border-zinc-700 p-2.5 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="dolox-download-url" className="text-[11px] font-bold text-zinc-200">
                App URL used by launcher &amp; APK packager:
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
                    ? 'You are inside the preview frame — if downloads or Install App are blocked here, click "Open in full tab" above first.'
                    : 'This is a private dev preview URL. Paste your Published/Shared App URL above so the Windows launcher works without signing in.'}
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
                    <strong>2004–2011</strong> eras are <strong>PC only</strong>. Mobile support starts in <strong>2012–2015</strong>. Switch the Time Machine year to 2012–2015 to use the Mobile App, or download the Windows PC Launcher instead.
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
                    <div className="font-black text-sm text-white">DOLOX Mobile App (2012–2015)</div>
                    <div className="text-[11px] text-zinc-300 mt-0.5">
                      Pick your 2012–2015 era below and install DOLOX as a fullscreen app on Android or iPhone/iPad.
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
                    <span>Install DOLOX {mobileEraYear} Mobile App</span>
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
                      <span>Open DOLOX {mobileEraYear} Mobile App to Install</span>
                    </a>
                    <div className="bg-[#151820] border border-zinc-700 rounded-lg p-3 space-y-1.5 text-[11px] text-zinc-300">
                      <div className="font-bold text-white">
                        {isIOS ? 'Install on iPhone / iPad (Safari):' : 'Install on Android (Chrome):'}
                      </div>
                      {isIOS ? (
                        <ol className="list-decimal list-inside space-y-1">
                          <li>Tap the button above to open in Safari.</li>
                          <li>Tap the <strong>Share</strong> button, then <strong>Add to Home Screen</strong>.</li>
                          <li>Tap <strong>Add</strong> to launch DOLOX {mobileEraYear} fullscreen.</li>
                        </ol>
                      ) : (
                        <ol className="list-decimal list-inside space-y-1">
                          <li>Tap the button above to open in Chrome.</li>
                          <li>Tap the <strong>⋮ Menu</strong> button at the top right.</li>
                          <li>Tap <strong>Install app</strong> (or <strong>Add to Home screen</strong>).</li>
                        </ol>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-lg bg-amber-950/40 border border-amber-500/40 p-2.5 flex items-start gap-2 text-[11px] text-amber-100">
                <Info size={14} className="text-amber-300 shrink-0 mt-0.5" />
                <div>
                  <strong>About Android .APK files:</strong> Signed binary <code className="font-mono">.apk</code> files require the Android SDK and Java keystore, which are not installed on this Linux web server (and a fake renamed file would fail to install on Android). Install DOLOX directly using the steps above for a fullscreen mobile app right away.
                </div>
              </div>
            </>
            )
          ) : (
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
                  <div className="flex items-center gap-2">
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

              <div className="rounded-lg bg-amber-950/40 border border-amber-500/40 p-2.5 flex items-start gap-2 text-[11px] text-amber-100">
                <Info size={14} className="text-amber-300 shrink-0 mt-0.5" />
                <div>
                  <strong>Why there is no direct .MSI file download:</strong> Compiled Windows <code className="font-mono">.msi</code> installers require WiX/MSBuild, which are not installed on this Linux server (and a renamed script would fail to install on Windows). <strong>Windows Setup (.bat)</strong> double-clicks directly with zero PowerShell warnings and creates real Desktop &amp; Start Menu shortcuts.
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

import React from 'react';
import { VehicleHudState } from '../types/roblox';
import { Car, Plane, Rocket, ArrowUp, ArrowDown, LogOut, Zap } from 'lucide-react';

interface VehicleDriveHUDProps {
  status: VehicleHudState;
  isTouchVisible: boolean;
  onEnterOrExit: () => void;
  onBoost: () => void;
  onVerticalChange: (up: boolean, down: boolean) => void;
}

export const VehicleDriveHUD: React.FC<VehicleDriveHUDProps> = ({
  status,
  isTouchVisible,
  onEnterOrExit,
  onBoost,
  onVerticalChange
}) => {
  const isDriving = Boolean(status.drivingVehicleId && status.drivingKind);
  const isNearby = !isDriving && Boolean(status.nearbyVehicleId && status.nearbyKind);

  if (!isDriving && !isNearby) return null;

  const isAircraft = status.drivingKind === 'plane' || status.drivingKind === 'rocket';
  const verbFor = (kind: VehicleHudState['nearbyKind']) => {
    if (kind === 'plane') return 'Fly';
    if (kind === 'rocket') return 'Launch';
    return 'Drive';
  };
  const renderIcon = (kind: VehicleHudState['nearbyKind'], size = 18) => {
    if (kind === 'plane') return <Plane size={size} />;
    if (kind === 'rocket') return <Rocket size={size} />;
    return <Car size={size} />;
  };

  if (isNearby) {
    return (
      <div
        className={`absolute left-1/2 -translate-x-1/2 z-30 pointer-events-auto ${
          isTouchVisible ? 'bottom-38' : 'bottom-20'
        }`}
      >
        <button
          type="button"
          onClick={onEnterOrExit}
          onTouchStart={(e) => {
            e.preventDefault();
            onEnterOrExit();
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-black text-sm shadow-2xl border-2 border-emerald-200 transition"
        >
          {renderIcon(status.nearbyKind, 18)}
          <span>
            {verbFor(status.nearbyKind)} {status.nearbyLabel}
          </span>
          <span className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-black/30 text-[10px] font-mono">
            E
          </span>
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Bottom-center compact dashboard */}
      <div
        className={`absolute left-1/2 -translate-x-1/2 z-30 pointer-events-auto ${
          isTouchVisible ? 'bottom-24' : 'bottom-16'
        }`}
      >
        <div className="flex items-center gap-3 px-3.5 py-1.5 rounded-lg bg-zinc-950/90 border border-white/20 text-white shadow-2xl">
          <div className="flex items-center gap-1.5 text-amber-300 font-black text-xs">
            {renderIcon(status.drivingKind, 16)}
            <span>{status.drivingLabel}</span>
          </div>
          <div className="h-4 w-px bg-white/20" />
          <div className="font-mono text-xs font-bold text-emerald-300">
            {status.speedMph} MPH
          </div>
          {isAircraft && (
            <>
              <div className="h-4 w-px bg-white/20" />
              <div className="font-mono text-xs font-bold text-cyan-300">
                ALT {status.altitude}m
              </div>
            </>
          )}
          <div className="hidden sm:block text-[10px] text-white/60 font-mono">
            {isAircraft ? 'WASD • Space Up • C Down • E Exit' : 'WASD • H Boost • E Exit'}
          </div>
        </div>
      </div>

      {/* Right-side Drive Controls (PC click & Mobile touch) */}
      <div
        className={`absolute z-30 flex flex-col items-end gap-2 pointer-events-auto touch-none ${
          isTouchVisible ? 'right-22 bottom-24 sm:right-28 sm:bottom-26' : 'right-4 bottom-20'
        }`}
      >
        {isAircraft ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onMouseDown={() => onVerticalChange(false, true)}
              onMouseUp={() => onVerticalChange(false, false)}
              onMouseLeave={() => onVerticalChange(false, false)}
              onTouchStart={(e) => {
                e.preventDefault();
                onVerticalChange(false, true);
              }}
              onTouchEnd={(e) => {
                e.preventDefault();
                onVerticalChange(false, false);
              }}
              onTouchCancel={() => onVerticalChange(false, false)}
              className="w-13 h-13 rounded-full bg-sky-600/90 active:bg-sky-500 border-2 border-white/80 text-white shadow-xl flex flex-col items-center justify-center active:scale-95"
              title="Descend (C)"
            >
              <ArrowDown size={18} />
              <span className="text-[8px] font-black">DOWN</span>
            </button>
            <button
              type="button"
              onMouseDown={() => onVerticalChange(true, false)}
              onMouseUp={() => onVerticalChange(false, false)}
              onMouseLeave={() => onVerticalChange(false, false)}
              onTouchStart={(e) => {
                e.preventDefault();
                onVerticalChange(true, false);
              }}
              onTouchEnd={(e) => {
                e.preventDefault();
                onVerticalChange(false, false);
              }}
              onTouchCancel={() => onVerticalChange(false, false)}
              className="w-14 h-14 rounded-full bg-cyan-500/90 active:bg-cyan-400 border-2 border-white/90 text-white shadow-xl flex flex-col items-center justify-center active:scale-95"
              title={status.drivingKind === 'rocket' ? 'Launch Up (Space)' : 'Fly Up (Space)'}
            >
              <ArrowUp size={20} />
              <span className="text-[8px] font-black">
                {status.drivingKind === 'rocket' ? 'LAUNCH' : 'UP'}
              </span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onBoost}
            onTouchStart={(e) => {
              e.preventDefault();
              onBoost();
            }}
            className="w-13 h-13 rounded-full bg-amber-500/90 active:bg-amber-400 border-2 border-white/80 text-white shadow-xl flex flex-col items-center justify-center active:scale-95"
            title="Boost / Horn (H)"
          >
            <Zap size={18} />
            <span className="text-[8px] font-black">BOOST</span>
          </button>
        )}

        <button
          type="button"
          onClick={onEnterOrExit}
          onTouchStart={(e) => {
            e.preventDefault();
            onEnterOrExit();
          }}
          className="px-3.5 py-2 rounded-full bg-red-600/90 hover:bg-red-500 active:scale-95 border-2 border-white/80 text-white font-black text-xs shadow-xl flex items-center gap-1.5"
          title="Exit Vehicle (E)"
        >
          <LogOut size={14} />
          <span>EXIT</span>
        </button>
      </div>
    </>
  );
};

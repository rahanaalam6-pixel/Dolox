import React from 'react';
import { ToolType } from '../types/roblox';
import { playToolEquipSound } from '../audio/retroSounds';
import {
  Sword,
  Flame,
  CircleDot,
  Bomb,
  Wrench,
  X,
  Check,
  Hand
} from 'lucide-react';

interface GearToolboxHUDProps {
  visible: boolean;
  isOpen: boolean;
  onToggleOpen: () => void;
  activeTool: ToolType;
  unlockedGears: ToolType[];
  onPickGear: (gear: ToolType) => void;
  onUnequip: () => void;
  isTouchVisible?: boolean;
}

const TOOLBOX_GEARS: {
  id: ToolType;
  label: string;
  desc: string;
  badgeClass: string;
  icon: (size?: number) => React.ReactNode;
}[] = [
  {
    id: 'sword',
    label: 'Linked Sword',
    desc: 'Melee slash & lunge',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
    icon: (size = 18) => <Sword size={size} className="text-amber-300" />
  },
  {
    id: 'rocket',
    label: 'Rocket Launcher',
    desc: 'Explosive blast projectile',
    badgeClass: 'bg-orange-500/20 text-orange-300 border-orange-400/40',
    icon: (size = 18) => <Flame size={size} className="text-orange-300" />
  },
  {
    id: 'superball',
    label: 'Superball',
    desc: 'Bouncing physics orb',
    badgeClass: 'bg-red-500/20 text-red-300 border-red-400/40',
    icon: (size = 18) => <CircleDot size={size} className="text-red-300" />
  },
  {
    id: 'timebomb',
    label: 'Timebomb',
    desc: '3-second fuse bomb',
    badgeClass: 'bg-yellow-500/20 text-yellow-300 border-yellow-400/40',
    icon: (size = 18) => <Bomb size={size} className="text-yellow-300" />
  }
];

export const GearToolboxHUD: React.FC<GearToolboxHUDProps> = ({
  visible,
  isOpen,
  onToggleOpen,
  activeTool,
  unlockedGears,
  onPickGear,
  onUnequip,
  isTouchVisible = false
}) => {
  if (!visible) return null;

  return (
    <div
      className={`fixed z-30 pointer-events-auto select-none ${
        isTouchVisible
          ? 'top-14 right-2 sm:right-3'
          : 'bottom-12 right-3 sm:bottom-14 sm:right-4'
      }`}
    >
      {/* Toggle Button (visible to PC & Mobile players) */}
      <button
        type="button"
        onClick={onToggleOpen}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-bold shadow-lg transition active:scale-95 ${
          isOpen
            ? 'bg-amber-500 text-zinc-950 border-amber-200'
            : 'bg-[#1a1f28]/95 hover:bg-[#252c39] text-zinc-100 border-[#3a4354]'
        }`}
        title="Open Gear Toolbox to equip Sword, Rocket, Superball, or Bomb"
      >
        <Wrench size={14} className={isOpen ? 'text-zinc-950' : 'text-amber-400'} />
        <span>Gear Toolbox</span>
        {unlockedGears.length > 0 && (
          <span
            className={`px-1 rounded text-[10px] font-black tabular-nums ${
              isOpen ? 'bg-black/20 text-zinc-950' : 'bg-amber-500/25 text-amber-300'
            }`}
          >
            {unlockedGears.length}
          </span>
        )}
      </button>

      {/* Clickable Gear Toolbox Panel */}
      {isOpen && (
        <div
          className={`w-64 sm:w-72 rounded-xl bg-[#161b23]/98 border border-[#3a4354] shadow-2xl overflow-hidden text-zinc-100 ${
            isTouchVisible ? 'mt-1.5' : 'mb-1.5 absolute bottom-full right-0'
          }`}
        >
          <div className="px-3 py-2 bg-[#1f2632] border-b border-[#323b4a] flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Wrench size={14} className="text-amber-400" />
              <span className="text-xs font-black tracking-wide">Gear Toolbox (2007–2015)</span>
            </div>
            <button
              type="button"
              onClick={onToggleOpen}
              className="p-0.5 rounded hover:bg-white/10 text-zinc-400 hover:text-white"
              title="Close Gear Toolbox"
            >
              <X size={14} />
            </button>
          </div>

          <div className="p-2 space-y-1.5">
            <div className="text-[10px] text-zinc-400 px-1">
              Click or tap a gear to equip it on PC or Mobile.
            </div>

            <div className="grid grid-cols-1 gap-1.5">
              {TOOLBOX_GEARS.map(gear => {
                const isEquipped = activeTool === gear.id;
                const isUnlocked = unlockedGears.includes(gear.id);
                return (
                  <button
                    key={gear.id}
                    type="button"
                    onClick={() => {
                      playToolEquipSound();
                      if (isEquipped) {
                        onUnequip();
                      } else {
                        onPickGear(gear.id);
                      }
                    }}
                    className={`w-full flex items-center justify-between gap-2 p-2 rounded-lg border text-left transition active:scale-[0.98] ${
                      isEquipped
                        ? 'bg-amber-500/20 border-amber-400 shadow-md'
                        : 'bg-[#1c222d] hover:bg-[#252d3c] border-[#2e3645]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`w-8 h-8 rounded-md border flex items-center justify-center shrink-0 ${gear.badgeClass}`}>
                        {gear.icon(17)}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{gear.label}</div>
                        <div className="text-[10px] text-zinc-400 truncate">{gear.desc}</div>
                      </div>
                    </div>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-black shrink-0 flex items-center gap-0.5 ${
                        isEquipped
                          ? 'bg-amber-400 text-zinc-950'
                          : isUnlocked
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                          : 'bg-[#0070d6] text-white'
                      }`}
                    >
                      {isEquipped ? (
                        <>
                          <Check size={9} />
                          <span>ON</span>
                        </>
                      ) : isUnlocked ? (
                        'USE'
                      ) : (
                        'GET'
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {unlockedGears.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  playToolEquipSound();
                  onUnequip();
                }}
                className="w-full mt-1 py-1.5 px-2 rounded-lg bg-[#11151b] hover:bg-[#1e2430] border border-[#2d3545] text-[10px] font-bold text-zinc-300 flex items-center justify-center gap-1"
              >
                <Hand size={12} />
                <span>Put Away Gear</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

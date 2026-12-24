import React, { useRef, useState } from 'react';
import { RobloxYear, ToolType } from '../types/roblox';
import { isGearSupportedYear, isDefaultPlayerGearYear, isGearTool } from '../data/robloxHistory';
import { playToolEquipSound } from '../audio/retroSounds';
import {
  Sword,
  Flame,
  CircleDot,
  Bomb,
  Hammer,
  Paintbrush,
  Trash2,
  MousePointer,
  ArrowUp,
  Wrench
} from 'lucide-react';

interface MobileTouchControlsProps {
  year?: RobloxYear;
  activeTool: ToolType;
  onSelectTool?: (tool: ToolType) => void;
  unlockedGears?: ToolType[];
  onOpenGearToolbox?: () => void;
  onMove: (x: number, z: number) => void;
  onJump: () => void;
  onAction: () => void;
}

const MOBILE_TOOL_SLOTS: {
  id: ToolType;
  num: string;
  label: string;
  actionLabel: string;
  accentClass: string;
  icon: (size?: number) => React.ReactNode;
}[] = [
  {
    id: 'sword',
    num: '1',
    label: 'Sword',
    actionLabel: 'SLASH',
    accentClass: 'bg-amber-500/85 active:bg-amber-600',
    icon: (size = 16) => <Sword size={size} className="text-white drop-shadow" />
  },
  {
    id: 'rocket',
    num: '2',
    label: 'Rocket',
    actionLabel: 'FIRE',
    accentClass: 'bg-orange-500/85 active:bg-orange-600',
    icon: (size = 16) => <Flame size={size} className="text-amber-300 drop-shadow" />
  },
  {
    id: 'superball',
    num: '3',
    label: 'Ball',
    actionLabel: 'THROW',
    accentClass: 'bg-red-500/85 active:bg-red-600',
    icon: (size = 16) => <CircleDot size={size} className="text-red-200 drop-shadow" />
  },
  {
    id: 'timebomb',
    num: '4',
    label: 'Bomb',
    actionLabel: 'PLANT',
    accentClass: 'bg-amber-600/85 active:bg-amber-700',
    icon: (size = 16) => <Bomb size={size} className="text-amber-200 drop-shadow" />
  },
  {
    id: 'trowel',
    num: '5',
    label: 'Trowel',
    actionLabel: 'BUILD',
    accentClass: 'bg-emerald-600/85 active:bg-emerald-700',
    icon: (size = 16) => <Hammer size={size} className="text-emerald-200 drop-shadow" />
  },
  {
    id: 'paint',
    num: '6',
    label: 'Paint',
    actionLabel: 'PAINT',
    accentClass: 'bg-sky-600/85 active:bg-sky-700',
    icon: (size = 16) => <Paintbrush size={size} className="text-sky-200 drop-shadow" />
  },
  {
    id: 'delete',
    num: '7',
    label: 'Delete',
    actionLabel: 'DELETE',
    accentClass: 'bg-rose-600/85 active:bg-rose-700',
    icon: (size = 16) => <Trash2 size={size} className="text-rose-200 drop-shadow" />
  },
  {
    id: 'cursor',
    num: '8',
    label: 'Select',
    actionLabel: 'SELECT',
    accentClass: 'bg-zinc-600/85 active:bg-zinc-700',
    icon: (size = 16) => <MousePointer size={size} className="text-zinc-100 drop-shadow" />
  }
];

export const MobileTouchControls: React.FC<MobileTouchControlsProps> = ({
  year,
  activeTool,
  onSelectTool,
  unlockedGears = [],
  onOpenGearToolbox,
  onMove,
  onJump,
  onAction
}) => {
  const joystickBaseRef = useRef<HTMLDivElement>(null);
  const [knobPos, setKnobPos] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const touchIdRef = useRef<number | null>(null);

  const maxRadius = 38; // Max pixel distance from center

  const handleTouchStart = (e: React.TouchEvent) => {
    if (touchIdRef.current !== null) return;
    const touch = e.changedTouches[0];
    touchIdRef.current = touch.identifier;
    setIsDragging(true);
    updateKnob(touch.clientX, touch.clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier === touchIdRef.current) {
        updateKnob(touch.clientX, touch.clientY);
        break;
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier === touchIdRef.current) {
        touchIdRef.current = null;
        setIsDragging(false);
        setKnobPos({ x: 0, y: 0 });
        onMove(0, 0);
        break;
      }
    }
  };

  const updateKnob = (clientX: number, clientY: number) => {
    if (!joystickBaseRef.current) return;
    const rect = joystickBaseRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const dx = clientX - centerX;
    const dy = clientY - centerY;
    const dist = Math.hypot(dx, dy);

    let normX = dx;
    let normY = dy;

    if (dist > maxRadius) {
      normX = (dx / dist) * maxRadius;
      normY = (dy / dist) * maxRadius;
    }

    setKnobPos({ x: normX, y: normY });

    const joyX = normX / maxRadius;
    const joyZ = normY / maxRadius;
    onMove(joyX, joyZ);
  };

  const supportsGear = year === undefined || isGearSupportedYear(year);
  const hasDefaultGear = year !== undefined && isDefaultPlayerGearYear(year);
  const visibleSlots = MOBILE_TOOL_SLOTS.filter(s => {
    if (!isGearTool(s.id)) return true;
    if (!supportsGear) return false;
    return hasDefaultGear || unlockedGears.includes(s.id);
  });

  const currentSlot =
    visibleSlots.find(s => s.id === activeTool) || visibleSlots[0];

  const handlePickTool = (tool: ToolType) => {
    if (!onSelectTool) return;
    playToolEquipSound();
    onSelectTool(tool);
  };

  return (
    <div className="absolute inset-0 pointer-events-none select-none z-20 overflow-hidden">
      {/* 1. Virtual Joystick on Bottom-Left (cleanly above quick-hotbar) */}
      <div
        className="absolute bottom-24 left-3 sm:bottom-26 sm:left-8 pointer-events-auto touch-none"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
      >
        <div
          ref={joystickBaseRef}
          className="relative w-24 h-24 sm:w-30 sm:h-30 rounded-full bg-black/45 border-2 border-white/25 flex items-center justify-center shadow-xl"
        >
          <span className="absolute top-1 text-[10px] text-white/40 font-bold">▲</span>
          <span className="absolute bottom-1 text-[10px] text-white/40 font-bold">▼</span>
          <span className="absolute left-1.5 text-[10px] text-white/40 font-bold">◄</span>
          <span className="absolute right-1.5 text-[10px] text-white/40 font-bold">►</span>

          <div
            className={`w-11 h-11 sm:w-13 sm:h-13 rounded-full border-2 border-white/60 shadow-lg flex items-center justify-center transition-transform ${
              isDragging ? 'bg-amber-500/80 scale-105' : 'bg-white/40'
            }`}
            style={{
              transform: `translate(${knobPos.x}px, ${knobPos.y}px)`,
              transition: isDragging ? 'none' : 'transform 0.15s ease-out'
            }}
          >
            <div className="w-3.5 h-3.5 rounded-full bg-white/75" />
          </div>
        </div>
      </div>

      {/* 2. Action & Jump Buttons on Bottom-Right */}
      <div className="absolute bottom-24 right-3 sm:bottom-26 sm:right-8 flex flex-col items-center gap-2.5 pointer-events-auto touch-none">
        {/* Tool Action Button (Slash / Fire / Throw / Plant / Build / Paint / Delete / Select) */}
        <button
          type="button"
          onTouchStart={(e) => {
            e.preventDefault();
            onAction();
          }}
          onClick={(e) => {
            e.preventDefault();
            onAction();
          }}
          className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full ${currentSlot.accentClass} border-2 border-white/80 shadow-2xl flex flex-col items-center justify-center text-white active:scale-90 transition-transform`}
          title={`${currentSlot.label} Action (${currentSlot.actionLabel})`}
        >
          {currentSlot.icon(21)}
          <span className="text-[9px] font-black tracking-tight uppercase mt-0.5 text-white drop-shadow">
            {currentSlot.actionLabel}
          </span>
        </button>

        {/* Jump Button */}
        <button
          type="button"
          onTouchStart={(e) => {
            e.preventDefault();
            onJump();
          }}
          onClick={(e) => {
            e.preventDefault();
            onJump();
          }}
          className="w-15 h-15 sm:w-17 sm:h-17 rounded-full bg-blue-600/85 active:bg-blue-700 border-2 border-white/80 shadow-2xl flex flex-col items-center justify-center text-white active:scale-90 transition-transform"
          title="Jump (Space)"
        >
          <ArrowUp size={24} className="text-white drop-shadow stroke-[3]" />
          <span className="text-[9px] font-black tracking-wider uppercase mt-0.5 text-white drop-shadow">
            JUMP
          </span>
        </button>
      </div>

      {/* 3. Mobile Weapon & Tool Quick-Hotbar (Slots 1-8, cleanly above DockControls tab) */}
      {onSelectTool && (
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 max-w-[96%] pointer-events-auto">
          <div className="flex items-center gap-1 bg-[#141820]/90 border border-[#3a4252] rounded-lg px-1.5 py-1 shadow-xl overflow-x-auto no-scrollbar">
            {visibleSlots.map(slot => {
              const isSelected = activeTool === slot.id;
              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => handlePickTool(slot.id)}
                  className={`relative flex flex-col items-center justify-center min-w-[38px] sm:min-w-[44px] h-10 sm:h-11 px-1 rounded-md border transition active:scale-95 shrink-0 ${
                    isSelected
                      ? 'bg-[#0070d6] border-amber-300 text-white shadow-md'
                      : 'bg-[#1e2430] border-[#313949] text-zinc-300 hover:bg-[#272f3f]'
                  }`}
                  title={`${slot.num}. ${slot.label}`}
                >
                  <span className="absolute top-0.5 left-1 text-[8px] font-mono font-bold opacity-75 leading-none">
                    {slot.num}
                  </span>
                  <div className="mt-1">{slot.icon(14)}</div>
                  <span className="text-[8px] font-bold leading-none mt-0.5 tracking-tight">
                    {slot.label}
                  </span>
                </button>
              );
            })}
            {supportsGear && !hasDefaultGear && onOpenGearToolbox && (
              <button
                type="button"
                onClick={onOpenGearToolbox}
                className="relative flex flex-col items-center justify-center min-w-[42px] sm:min-w-[48px] h-10 sm:h-11 px-1.5 rounded-md border border-amber-400/70 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30 transition active:scale-95 shrink-0"
                title="Open Gear Toolbox"
              >
                <Wrench size={14} className="text-amber-300" />
                <span className="text-[8px] font-black leading-none mt-0.5 tracking-tight">
                  Gear
                </span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Touch helper banner on larger screens */}
      <div className="absolute top-14 left-1/2 -translate-x-1/2 pointer-events-none text-center">
        <span className="bg-black/60 text-white/80 text-[10px] px-2.5 py-0.5 rounded-full border border-white/10 hidden sm:inline-block">
          Swipe screen to orbit camera • Pinch to zoom
        </span>
      </div>
    </div>
  );
};

import React, { useState, useEffect, useRef } from 'react';
import { RobloxYear } from '../../types/roblox';
import {
  playBlockSnapSound,
  playJumpSound,
  playOofSound,
  playRocketFireSound,
  playSwordSlashSound,
  playToolEquipSound,
  playXpDingSound,
  playXpErrorSound,
  playXpStartupSound
} from '../../audio/retroSounds';
import {
  Flag,
  Bomb,
  Smile,
  Frown,
  Trophy,
  Pencil,
  PaintBucket,
  Eraser,
  Square,
  Circle,
  Minus,
  Trash2,
  Download,
  Save,
  Play,
  Pause,
  Volume2,
  Folder,
  Image as ImageIcon,
  Music,
  FileText,
  Monitor,
  Sliders,
  User,
  Cpu,
  HardDrive,
  Lock,
  KeyRound,
  Globe
} from 'lucide-react';

export interface SavedPaintDrawing {
  id: string;
  name: string;
  dataUrl: string;
  createdAt: string;
}

/* ============================================================================
 * 1. WINDOWS XP MINESWEEPER (9x9 Classic, 10 Mines)
 * ============================================================================ */
interface MineCell {
  isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  adjacent: number;
}

function createMineBoard(rows = 9, cols = 9, mines = 10): MineCell[][] {
  const board: MineCell[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      isMine: false,
      isRevealed: false,
      isFlagged: false,
      adjacent: 0
    }))
  );

  let placed = 0;
  while (placed < mines) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);
    if (!board[r][c].isMine) {
      board[r][c].isMine = true;
      placed++;
    }
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (board[r][c].isMine) continue;
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && board[nr][nc].isMine) {
            count++;
          }
        }
      }
      board[r][c].adjacent = count;
    }
  }

  return board;
}

export const MinesweeperApp: React.FC = () => {
  const ROWS = 9;
  const COLS = 9;
  const MINES = 10;

  const [board, setBoard] = useState<MineCell[][]>(() => createMineBoard(ROWS, COLS, MINES));
  const [status, setStatus] = useState<'ready' | 'playing' | 'won' | 'lost'>('ready');
  const [seconds, setSeconds] = useState(0);
  const [flagMode, setFlagMode] = useState(false);

  useEffect(() => {
    if (status !== 'playing') return;
    const id = window.setInterval(() => setSeconds(s => Math.min(999, s + 1)), 1000);
    return () => window.clearInterval(id);
  }, [status]);

  const resetGame = () => {
    setBoard(createMineBoard(ROWS, COLS, MINES));
    setStatus('ready');
    setSeconds(0);
    playToolEquipSound();
  };

  const revealCell = (r: number, c: number) => {
    if (status === 'won' || status === 'lost') return;
    const next = board.map(row => row.map(cell => ({ ...cell })));
    const target = next[r][c];
    if (target.isRevealed || target.isFlagged) return;

    if (target.isMine) {
      for (let i = 0; i < ROWS; i++) {
        for (let j = 0; j < COLS; j++) {
          if (next[i][j].isMine) next[i][j].isRevealed = true;
        }
      }
      setBoard(next);
      setStatus('lost');
      playXpErrorSound();
      return;
    }

    const queue: [number, number][] = [[r, c]];
    while (queue.length > 0) {
      const [cr, cc] = queue.shift()!;
      const cell = next[cr][cc];
      if (cell.isRevealed || cell.isFlagged || cell.isMine) continue;
      cell.isRevealed = true;
      if (cell.adjacent === 0) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = cr + dr;
            const nc = cc + dc;
            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && !next[nr][nc].isRevealed) {
              queue.push([nr, nc]);
            }
          }
        }
      }
    }

    let safeLeft = 0;
    for (let i = 0; i < ROWS; i++) {
      for (let j = 0; j < COLS; j++) {
        if (!next[i][j].isMine && !next[i][j].isRevealed) safeLeft++;
      }
    }

    setBoard(next);
    if (safeLeft === 0) {
      setStatus('won');
      playXpDingSound();
    } else {
      setStatus('playing');
      playBlockSnapSound();
    }
  };

  const toggleFlag = (r: number, c: number) => {
    if (status === 'won' || status === 'lost') return;
    const next = board.map(row => row.map(cell => ({ ...cell })));
    const cell = next[r][c];
    if (cell.isRevealed) return;
    cell.isFlagged = !cell.isFlagged;
    setBoard(next);
    if (status === 'ready') setStatus('playing');
    playToolEquipSound();
  };

  const flaggedCount = board.flat().filter(c => c.isFlagged).length;
  const remainingMines = MINES - flaggedCount;

  const numColors: Record<number, string> = {
    1: 'text-blue-700',
    2: 'text-green-700',
    3: 'text-red-600',
    4: 'text-indigo-900',
    5: 'text-red-900',
    6: 'text-teal-700',
    7: 'text-black',
    8: 'text-zinc-600'
  };

  return (
    <div className="w-full h-full bg-[#c0c0c0] p-2.5 flex flex-col items-center justify-center select-none overflow-y-auto">
      <div className="bg-[#c0c0c0] border-2 border-t-white border-l-white border-r-[#7b7b7b] border-b-[#7b7b7b] p-2 shadow-md">
        {/* Top LED Status Bar */}
        <div className="border-2 border-t-[#7b7b7b] border-l-[#7b7b7b] border-r-white border-b-white p-1.5 mb-2 flex items-center justify-between gap-3 bg-[#c0c0c0]">
          <div className="bg-black text-red-500 font-mono font-black text-lg px-2 py-0.5 rounded-xs border border-[#7b7b7b] tabular-nums min-w-[48px] text-center">
            {String(Math.max(-99, remainingMines)).padStart(3, '0')}
          </div>

          <button
            onClick={resetGame}
            className="w-8 h-8 bg-[#c0c0c0] border-2 border-t-white border-l-white border-r-[#7b7b7b] border-b-[#7b7b7b] active:border-t-[#7b7b7b] active:border-l-[#7b7b7b] flex items-center justify-center"
            title="New Game"
          >
            {status === 'lost' ? (
              <Frown size={18} className="text-amber-700" />
            ) : status === 'won' ? (
              <Trophy size={18} className="text-amber-600" />
            ) : (
              <Smile size={18} className="text-amber-600" />
            )}
          </button>

          <div className="bg-black text-red-500 font-mono font-black text-lg px-2 py-0.5 rounded-xs border border-[#7b7b7b] tabular-nums min-w-[48px] text-center">
            {String(seconds).padStart(3, '0')}
          </div>
        </div>

        {/* 9x9 Grid */}
        <div className="border-2 border-t-[#7b7b7b] border-l-[#7b7b7b] border-r-white border-b-white grid grid-cols-9 bg-[#7b7b7b]">
          {board.map((row, r) =>
            row.map((cell, c) => (
              <button
                key={`${r}-${c}`}
                onClick={() => (flagMode ? toggleFlag(r, c) : revealCell(r, c))}
                onContextMenu={e => {
                  e.preventDefault();
                  toggleFlag(r, c);
                }}
                className={`w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center text-xs font-black ${
                  cell.isRevealed
                    ? cell.isMine
                      ? 'bg-red-500 border border-[#7b7b7b]'
                      : 'bg-[#d0d0d0] border border-[#9e9e9e]'
                    : 'bg-[#c0c0c0] border-2 border-t-white border-l-white border-r-[#7b7b7b] border-b-[#7b7b7b] hover:brightness-105'
                }`}
              >
                {cell.isRevealed ? (
                  cell.isMine ? (
                    <Bomb size={14} className="text-black" />
                  ) : cell.adjacent > 0 ? (
                    <span className={numColors[cell.adjacent]}>{cell.adjacent}</span>
                  ) : null
                ) : cell.isFlagged ? (
                  <Flag size={13} className="text-red-600 fill-red-600" />
                ) : null}
              </button>
            ))
          )}
        </div>

        {/* Bottom Controls */}
        <div className="mt-2 flex items-center justify-between gap-2 text-[11px]">
          <button
            onClick={() => setFlagMode(m => !m)}
            className={`px-2 py-1 border-2 flex items-center gap-1 font-bold ${
              flagMode
                ? 'bg-[#316ac5] text-white border-[#0a246a]'
                : 'bg-[#c0c0c0] text-zinc-900 border-t-white border-l-white border-r-[#7b7b7b] border-b-[#7b7b7b]'
            }`}
          >
            <Flag size={12} />
            <span>{flagMode ? 'Flag Mode: ON' : 'Flag Mode: OFF'}</span>
          </button>
          <span className="text-zinc-800 font-semibold">
            {status === 'won' ? 'You Win!' : status === 'lost' ? 'Boom!' : 'Right-click to flag'}
          </span>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. MICROSOFT PAINT (XP Canvas Editor)
 * ============================================================================ */
type PaintTool = 'pencil' | 'brush' | 'eraser' | 'fill' | 'line' | 'rect' | 'circle';

const PAINT_COLORS = [
  '#000000', '#7f7f7f', '#880015', '#ed1c24', '#ff7f27', '#fff200', '#22b14c',
  '#00a2e8', '#3f48cc', '#a349a4', '#ffffff', '#c3c3c3', '#b97a57', '#ffaec9',
  '#ffc90e', '#efe4b0', '#b5e61d', '#99d9ea', '#7092be', '#c8bfe7'
];

export const MSPaintApp: React.FC<{
  onSavePicture?: (drawing: SavedPaintDrawing) => void;
}> = ({ onSavePicture }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const snapshotRef = useRef<ImageData | null>(null);
  const startPtRef = useRef<{ x: number; y: number } | null>(null);
  const isDrawingRef = useRef(false);

  const [tool, setTool] = useState<PaintTool>('brush');
  const [color, setColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(4);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.round(((e.clientX - rect.left) / rect.width) * canvas.width),
      y: Math.round(((e.clientY - rect.top) / rect.height) * canvas.height)
    };
  };

  const floodFill = (ctx: CanvasRenderingContext2D, sx: number, sy: number, hex: string) => {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    const img = ctx.getImageData(0, 0, w, h);
    const data = img.data;

    const rNew = parseInt(hex.slice(1, 3), 16);
    const gNew = parseInt(hex.slice(3, 5), 16);
    const bNew = parseInt(hex.slice(5, 7), 16);

    const startIdx = (sy * w + sx) * 4;
    const r0 = data[startIdx];
    const g0 = data[startIdx + 1];
    const b0 = data[startIdx + 2];
    if (r0 === rNew && g0 === gNew && b0 === bNew) return;

    const stack: number[] = [sx, sy];
    while (stack.length > 0) {
      const y = stack.pop()!;
      const x = stack.pop()!;
      if (x < 0 || x >= w || y < 0 || y >= h) continue;
      const idx = (y * w + x) * 4;
      if (
        Math.abs(data[idx] - r0) < 12 &&
        Math.abs(data[idx + 1] - g0) < 12 &&
        Math.abs(data[idx + 2] - b0) < 12
      ) {
        data[idx] = rNew;
        data[idx + 1] = gNew;
        data[idx + 2] = bNew;
        data[idx + 3] = 255;
        stack.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1);
      }
    }
    ctx.putImageData(img, 0, 0);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pt = getCoords(e);

    if (tool === 'fill') {
      floodFill(ctx, pt.x, pt.y, color);
      return;
    }

    isDrawingRef.current = true;
    startPtRef.current = pt;
    snapshotRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
    ctx.lineWidth = tool === 'pencil' ? 2 : tool === 'eraser' ? brushSize * 3 : brushSize;

    if (tool === 'pencil' || tool === 'brush' || tool === 'eraser') {
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineTo(pt.x + 0.01, pt.y);
      ctx.stroke();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pt = getCoords(e);

    if (tool === 'pencil' || tool === 'brush' || tool === 'eraser') {
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
    } else if (snapshotRef.current && startPtRef.current) {
      ctx.putImageData(snapshotRef.current, 0, 0);
      const s = startPtRef.current;
      ctx.strokeStyle = color;
      ctx.lineWidth = brushSize;
      ctx.beginPath();
      if (tool === 'line') {
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(pt.x, pt.y);
        ctx.stroke();
      } else if (tool === 'rect') {
        ctx.strokeRect(s.x, s.y, pt.x - s.x, pt.y - s.y);
      } else if (tool === 'circle') {
        const rx = Math.abs(pt.x - s.x) / 2;
        const ry = Math.abs(pt.y - s.y) / 2;
        const cx = (s.x + pt.x) / 2;
        const cy = (s.y + pt.y) / 2;
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    startPtRef.current = null;
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    playToolEquipSound();
  };

  const handleSaveToPictures = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    onSavePicture?.({
      id: `paint_${Date.now()}`,
      name: `Painting_${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }).replace(':', '')}.png`,
      dataUrl,
      createdAt: new Date().toLocaleTimeString()
    });
    setSavedNotice(true);
    playBlockSnapSound();
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'xp_painting.png';
    a.click();
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#ece9d8] text-[#111] text-xs select-none">
      {/* Top Action Strip */}
      <div className="px-2 py-1 border-b border-[#aca899] flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1">
          <button
            onClick={handleClear}
            className="px-2 py-0.5 bg-[#f5f4ee] hover:bg-white border border-[#aca899] rounded-xs flex items-center gap-1"
          >
            <Trash2 size={11} />
            <span>Clear</span>
          </button>
          <button
            onClick={handleSaveToPictures}
            className="px-2 py-0.5 bg-[#f5f4ee] hover:bg-white border border-[#aca899] rounded-xs flex items-center gap-1 font-semibold text-blue-800"
          >
            <Save size={11} />
            <span>{savedNotice ? 'Saved to My Pictures!' : 'Save to Pictures'}</span>
          </button>
          <button
            onClick={handleDownload}
            className="px-2 py-0.5 bg-[#f5f4ee] hover:bg-white border border-[#aca899] rounded-xs flex items-center gap-1"
          >
            <Download size={11} />
            <span>PNG</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-zinc-600">Size:</span>
          {[2, 4, 8, 14].map(sz => (
            <button
              key={sz}
              onClick={() => setBrushSize(sz)}
              className={`w-6 h-5 border rounded-xs text-[10px] font-bold ${
                brushSize === sz ? 'bg-[#316ac5] text-white border-[#0a246a]' : 'bg-white border-[#aca899]'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      {/* Main Workspace: Left Toolbox + Canvas */}
      <div className="flex-1 min-h-0 flex">
        <div className="w-12 bg-[#ece9d8] border-r border-[#aca899] p-1 flex flex-col gap-1 shrink-0">
          {(
            [
              { id: 'pencil', icon: <Pencil size={13} />, title: 'Pencil' },
              { id: 'brush', icon: <PaintBucket size={13} className="rotate-45" />, title: 'Brush' },
              { id: 'fill', icon: <PaintBucket size={13} />, title: 'Fill Bucket' },
              { id: 'eraser', icon: <Eraser size={13} />, title: 'Eraser' },
              { id: 'line', icon: <Minus size={13} />, title: 'Line' },
              { id: 'rect', icon: <Square size={13} />, title: 'Rectangle' },
              { id: 'circle', icon: <Circle size={13} />, title: 'Ellipse' }
            ] as { id: PaintTool; icon: React.ReactNode; title: string }[]
          ).map(t => (
            <button
              key={t.id}
              onClick={() => setTool(t.id)}
              title={t.title}
              className={`w-9 h-7 flex items-center justify-center border rounded-xs ${
                tool === t.id
                  ? 'bg-white border-[#316ac5] text-[#316ac5] shadow-inner'
                  : 'bg-[#f5f4ee] border-[#aca899] hover:bg-white'
              }`}
            >
              {t.icon}
            </button>
          ))}
        </div>

        <div className="flex-1 bg-[#808080] p-2 overflow-auto flex items-center justify-center">
          <canvas
            ref={canvasRef}
            width={560}
            height={340}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className="bg-white shadow-md cursor-crosshair max-w-full max-h-full touch-none"
          />
        </div>
      </div>

      {/* Bottom 20-Color XP Palette */}
      <div className="p-1.5 border-t border-[#aca899] flex items-center gap-2 bg-[#ece9d8]">
        <div
          className="w-7 h-7 border-2 border-[#7b7b7b] shrink-0 shadow-inner"
          style={{ backgroundColor: color }}
          title={`Active Color: ${color}`}
        />
        <div className="grid grid-cols-10 gap-1">
          {PAINT_COLORS.map(c => (
            <button
              key={c}
              onClick={() => setColor(c)}
              className={`w-4 h-4 border ${
                color === c ? 'border-black ring-1 ring-blue-600' : 'border-[#7b7b7b]'
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. WINDOWS XP CALCULATOR
 * ============================================================================ */
export const CalculatorApp: React.FC = () => {
  const [display, setDisplay] = useState('0');
  const [stored, setStored] = useState<number | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [overwrite, setOverwrite] = useState(true);

  const pressDigit = (d: string) => {
    if (overwrite) {
      setDisplay(d === '.' ? '0.' : d);
      setOverwrite(false);
    } else {
      if (d === '.' && display.includes('.')) return;
      setDisplay(display === '0' && d !== '.' ? d : display + d);
    }
  };

  const compute = (a: number, b: number, operator: string): number => {
    if (operator === '+') return a + b;
    if (operator === '-') return a - b;
    if (operator === '*') return a * b;
    if (operator === '/') return b === 0 ? 0 : a / b;
    return b;
  };

  const pressOp = (nextOp: string) => {
    const val = parseFloat(display) || 0;
    if (stored !== null && op && !overwrite) {
      const res = compute(stored, val, op);
      setDisplay(String(Number(res.toFixed(10))));
      setStored(res);
    } else {
      setStored(val);
    }
    setOp(nextOp);
    setOverwrite(true);
  };

  const pressEquals = () => {
    if (stored === null || !op) return;
    const val = parseFloat(display) || 0;
    const res = compute(stored, val, op);
    setDisplay(String(Number(res.toFixed(10))));
    setStored(null);
    setOp(null);
    setOverwrite(true);
  };

  const pressSqrt = () => {
    const val = parseFloat(display) || 0;
    setDisplay(val < 0 ? 'Invalid' : String(Number(Math.sqrt(val).toFixed(10))));
    setOverwrite(true);
  };

  const pressInv = () => {
    const val = parseFloat(display) || 0;
    setDisplay(val === 0 ? 'Cannot divide by zero' : String(Number((1 / val).toFixed(10))));
    setOverwrite(true);
  };

  const buttons = [
    ['7', '8', '9', '/', 'sqrt'],
    ['4', '5', '6', '*', '%'],
    ['1', '2', '3', '-', '1/x'],
    ['0', '+/-', '.', '+', '=']
  ];

  return (
    <div className="w-full h-full bg-[#ece9d8] p-3 flex flex-col justify-between select-none text-xs">
      <div>
        <div className="bg-white border-2 border-t-[#7b7b7b] border-l-[#7b7b7b] border-r-white border-b-white px-2.5 py-2 text-right font-mono text-lg font-bold text-black mb-2.5 truncate">
          {display}
        </div>
        <div className="grid grid-cols-3 gap-1.5 mb-2">
          <button
            onClick={() => setDisplay(prev => (prev.length > 1 ? prev.slice(0, -1) : '0'))}
            className="py-1.5 bg-[#f5f4ee] border border-[#aca899] hover:bg-white rounded-xs font-bold text-red-700"
          >
            Backspace
          </button>
          <button
            onClick={() => {
              setDisplay('0');
              setOverwrite(true);
            }}
            className="py-1.5 bg-[#f5f4ee] border border-[#aca899] hover:bg-white rounded-xs font-bold text-red-700"
          >
            CE
          </button>
          <button
            onClick={() => {
              setDisplay('0');
              setStored(null);
              setOp(null);
              setOverwrite(true);
            }}
            className="py-1.5 bg-[#f5f4ee] border border-[#aca899] hover:bg-white rounded-xs font-bold text-red-700"
          >
            C
          </button>
        </div>

        <div className="space-y-1.5">
          {buttons.map((row, idx) => (
            <div key={idx} className="grid grid-cols-5 gap-1.5">
              {row.map(btn => {
                const isOp = ['/', '*', '-', '+', '='].includes(btn);
                return (
                  <button
                    key={btn}
                    onClick={() => {
                      if (btn >= '0' && btn <= '9') pressDigit(btn);
                      else if (btn === '.') pressDigit('.');
                      else if (btn === '+/-') setDisplay(String(-(parseFloat(display) || 0)));
                      else if (btn === 'sqrt') pressSqrt();
                      else if (btn === '1/x') pressInv();
                      else if (btn === '%') {
                        const cur = parseFloat(display) || 0;
                        setDisplay(String((stored ?? 1) * (cur / 100)));
                        setOverwrite(true);
                      } else if (btn === '=') pressEquals();
                      else pressOp(btn);
                    }}
                    className={`py-2 border border-[#aca899] rounded-xs font-bold shadow-xs active:translate-y-px ${
                      btn === '='
                        ? 'bg-[#316ac5] text-white border-[#0a246a]'
                        : isOp
                        ? 'bg-[#f5f4ee] hover:bg-white text-red-700'
                        : 'bg-[#f5f4ee] hover:bg-white text-[#0a246a]'
                    }`}
                  >
                    {btn}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. WINDOWS XP COMMAND PROMPT (cmd.exe)
 * ============================================================================ */
export const CmdPromptApp: React.FC<{
  year: RobloxYear;
  username: string;
  onLaunchApp: (app: string) => void;
  onCloseSelf: () => void;
}> = ({ year, username, onLaunchApp, onCloseSelf }) => {
  const [lines, setLines] = useState<string[]>([
    'Microsoft Windows XP [Version 5.1.2600]',
    '(C) Copyright 1985-2001 Microsoft Corp.',
    '',
    'Type "help" for available commands.'
  ]);
  const [input, setInput] = useState('');
  const [fgColor, setFgColor] = useState('#e4e4e7');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  const runCmd = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = input.trim();
    const promptLine = `C:\\Documents and Settings\\${username}>${raw}`;
    setInput('');
    if (!raw) {
      setLines(prev => [...prev, promptLine]);
      return;
    }

    const parts = raw.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ');

    if (cmd === 'cls') {
      setLines([]);
      return;
    }
    if (cmd === 'exit') {
      onCloseSelf();
      return;
    }

    let out: string[] = [];
    if (cmd === 'help') {
      out = [
        'Available commands:',
        '  DIR         List files in C:\\Program Files\\DOLOX',
        '  VER         Display Windows XP & DOLOX version',
        '  WHOAMI      Display active user account',
        '  IPCONFIG    Show network configuration',
        '  PING <host> Ping dolox.com server',
        '  TASKLIST    List running XP processes',
        '  START <app> Launch (dolox, studio, ie, paint, calc, winmine, notepad)',
        '  COLOR 0A    Switch terminal text to classic green (or 07 default)',
        '  CLS / EXIT  Clear screen or close cmd.exe'
      ];
    } else if (cmd === 'ver') {
      out = [`Microsoft Windows XP Professional SP2 [Version 5.1.2600] — DOLOX ${year}`];
    } else if (cmd === 'whoami') {
      out = [`XP-DESKTOP\\${username}`];
    } else if (cmd === 'date') {
      out = [`The current date is: ${new Date().toLocaleDateString()}`];
    } else if (cmd === 'time') {
      out = [`The current time is: ${new Date().toLocaleTimeString()}`];
    } else if (cmd === 'echo') {
      out = [arg || 'ECHO is on.'];
    } else if (cmd === 'color') {
      if (arg.toLowerCase() === '0a') {
        setFgColor('#4ade80');
        out = ['Terminal color set to Matrix Green (0A).'];
      } else if (arg.toLowerCase() === '0e') {
        setFgColor('#facc15');
        out = ['Terminal color set to Yellow (0E).'];
      } else {
        setFgColor('#e4e4e7');
        out = ['Terminal color reset to Classic Gray (07).'];
      }
    } else if (cmd === 'dir') {
      out = [
        ' Volume in drive C has no label.',
        ` Directory of C:\\Program Files\\DOLOX (${year})`,
        '',
        '05/14/2007  02:15 PM    <DIR>          content',
        '05/14/2007  02:15 PM         4,820,992 DoloxApp.exe',
        '05/14/2007  02:15 PM         6,112,256 DoloxStudio.exe',
        '05/14/2007  02:15 PM            44,100 uuhhh.wav',
        '05/14/2007  02:15 PM             2,048 Crossroads.rbxl',
        '05/14/2007  02:15 PM             8,192 100StageObby.rbxl'
      ];
    } else if (cmd === 'ipconfig') {
      out = [
        'Windows IP Configuration',
        '',
        'Ethernet adapter Local Area Connection:',
        '   IP Address. . . . . . . . . . . . : 192.168.1.104',
        '   Subnet Mask . . . . . . . . . . . : 255.255.255.0',
        '   Default Gateway . . . . . . . . . : 192.168.1.1'
      ];
    } else if (cmd === 'ping') {
      const host = arg || 'www.dolox.com';
      out = [
        `Pinging ${host} [208.67.222.222] with 32 bytes of data:`,
        'Reply from 208.67.222.222: bytes=32 time=18ms TTL=56',
        'Reply from 208.67.222.222: bytes=32 time=16ms TTL=56',
        'Reply from 208.67.222.222: bytes=32 time=17ms TTL=56',
        'Ping statistics: Packets: Sent = 3, Received = 3, Lost = 0 (0% loss)'
      ];
    } else if (cmd === 'tasklist') {
      out = [
        'Image Name                   PID Session Name     Mem Usage',
        '========================= ====== ================ =========',
        'System Idle Process            0 Console               24 K',
        'explorer.exe                1420 Console           24,812 K',
        'DoloxApp.exe                2048 Console           68,420 K',
        'iexplore.exe                2310 Console           31,104 K',
        'cmd.exe                     3096 Console            2,840 K'
      ];
    } else if (cmd === 'start') {
      const target = arg.toLowerCase();
      if (target) {
        onLaunchApp(target);
        out = [`Launching "${target}"...`];
      } else {
        out = ['Usage: start <dolox|studio|ie|paint|calc|winmine|notepad|taskmgr>'];
      }
    } else {
      out = [`'${raw}' is not recognized as an internal or external command.`];
    }

    setLines(prev => [...prev.slice(-120), promptLine, ...out]);
  };

  return (
    <div className="w-full h-full bg-black font-mono text-xs p-2.5 flex flex-col overflow-hidden" style={{ color: fgColor }}>
      <div className="flex-1 overflow-y-auto space-y-0.5 leading-snug">
        {lines.map((line, i) => (
          <div key={i} className="whitespace-pre-wrap break-words">{line}</div>
        ))}
        <div ref={endRef} />
      </div>
      <form onSubmit={runCmd} className="flex items-center gap-1 pt-1 border-t border-zinc-800">
        <span className="shrink-0">C:\Users\{username}&gt;</span>
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          autoFocus
          className="flex-1 bg-transparent outline-none font-mono text-xs"
          style={{ color: fgColor }}
          placeholder="Type command..."
        />
      </form>
    </div>
  );
};

/* ============================================================================
 * 5. WINDOWS MEDIA PLAYER (Classic XP Soundboard & Visualizer)
 * ============================================================================ */
export const MediaPlayerApp: React.FC<{ volume: number; isMuted: boolean }> = ({
  volume,
  isMuted
}) => {
  const [playingTrack, setPlayingTrack] = useState<string | null>(null);
  const [bars, setBars] = useState<number[]>([30, 55, 40, 75, 50, 65, 35, 80, 45, 60, 35, 50]);

  useEffect(() => {
    if (!playingTrack) {
      setBars([12, 16, 12, 18, 14, 16, 12, 18, 14, 16, 12, 14]);
      return;
    }
    const id = window.setInterval(() => {
      setBars(Array.from({ length: 12 }, () => 18 + Math.floor(Math.random() * 78)));
    }, 140);
    return () => window.clearInterval(id);
  }, [playingTrack]);

  const effectiveVol = isMuted ? 0 : volume / 100;

  const tracks = [
    {
      id: 'xp_startup',
      title: 'Windows XP Startup.wav',
      artist: 'Microsoft XP',
      play: () => playXpStartupSound(Math.max(0.15, effectiveVol))
    },
    {
      id: 'oof',
      title: 'uuhhh.wav (Classic OOF)',
      artist: 'DOLOX 2006–2015',
      play: () => playOofSound(Math.max(0.15, effectiveVol))
    },
    {
      id: 'rocket',
      title: 'Rocket Launcher.wav',
      artist: 'Crossroads SFX',
      play: () => playRocketFireSound()
    },
    {
      id: 'sword',
      title: 'LinkedSword Slash.wav',
      artist: 'SFOTH SFX',
      play: () => playSwordSlashSound()
    },
    {
      id: 'jump',
      title: 'Classic Swoosh Jump.wav',
      artist: 'DOLOX Physics',
      play: () => playJumpSound(2008)
    },
    {
      id: 'ding',
      title: 'Windows XP Ding.wav',
      artist: 'System Alert',
      play: () => playXpDingSound(Math.max(0.15, effectiveVol))
    }
  ];

  const handlePlay = (track: (typeof tracks)[number]) => {
    setPlayingTrack(track.title);
    if (!isMuted) track.play();
    window.setTimeout(() => {
      setPlayingTrack(prev => (prev === track.title ? null : prev));
    }, 1100);
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#162238] text-white text-xs select-none">
      {/* Visualizer Screen */}
      <div className="p-3 bg-gradient-to-b from-[#0b1322] to-[#13294b] border-b border-[#3a6ea5] flex flex-col justify-between h-36">
        <div className="flex items-center justify-between text-[11px] text-sky-300">
          <span className="font-bold">Windows Media Player 9 Series</span>
          <span>{isMuted ? 'Muted' : `Vol ${volume}%`}</span>
        </div>

        <div className="flex items-end justify-center gap-1.5 h-16 px-4">
          {bars.map((h, i) => (
            <div
              key={i}
              className="w-3 rounded-t-xs transition-all duration-150"
              style={{
                height: `${h}%`,
                background: 'linear-gradient(180deg, #38bdf8 0%, #22c55e 65%, #15803d 100%)'
              }}
            />
          ))}
        </div>

        <div className="text-center text-[11px] text-emerald-300 font-semibold truncate">
          {playingTrack ? `Now Playing: ${playingTrack}` : 'Ready — Click any classic XP / DOLOX sound below'}
        </div>
      </div>

      {/* Playlist */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1 bg-[#1e3354]">
        {tracks.map(t => (
          <button
            key={t.id}
            onClick={() => handlePlay(t)}
            className={`w-full px-2.5 py-1.5 rounded flex items-center justify-between text-left border transition ${
              playingTrack === t.title
                ? 'bg-[#2962ff] border-sky-300 text-white'
                : 'bg-[#122036] hover:bg-[#1a2f4f] border-[#2d4870] text-sky-100'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              {playingTrack === t.title ? <Pause size={13} /> : <Play size={13} />}
              <div className="min-w-0">
                <div className="font-bold truncate">{t.title}</div>
                <div className="text-[10px] text-sky-300/80">{t.artist}</div>
              </div>
            </div>
            <Volume2 size={13} className="shrink-0 opacity-75" />
          </button>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
 * 6. WINDOWS TASK MANAGER
 * ============================================================================ */
export const TaskManagerApp: React.FC<{
  openWindows: { id: string; title: string; isMinimized: boolean }[];
  onSwitchTo: (id: string) => void;
  onEndTask: (id: string) => void;
}> = ({ openWindows, onSwitchTo, onEndTask }) => {
  const [tab, setTab] = useState<'apps' | 'processes' | 'perf'>('apps');
  const [cpuHistory, setCpuHistory] = useState<number[]>([18, 22, 19, 25, 31, 24, 28, 22, 26, 20]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setCpuHistory(prev => [...prev.slice(-17), 12 + Math.floor(Math.random() * 32)]);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const currentCpu = cpuHistory[cpuHistory.length - 1] ?? 22;

  return (
    <div className="w-full h-full bg-[#ece9d8] text-[#111] p-2.5 flex flex-col gap-2 text-xs select-none">
      <div className="flex items-center gap-1 border-b border-[#aca899] pb-1.5">
        {(
          [
            { id: 'apps', label: 'Applications' },
            { id: 'processes', label: 'Processes' },
            { id: 'perf', label: 'Performance' }
          ] as const
        ).map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-2.5 py-1 rounded-t border text-[11px] font-bold ${
              tab === t.id
                ? 'bg-white border-[#aca899] text-[#0a246a]'
                : 'bg-[#e1decb] border-transparent text-zinc-700 hover:bg-white/60'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'apps' && (
        <div className="flex-1 bg-white border border-[#7f9db9] p-2 overflow-y-auto space-y-1">
          <div className="grid grid-cols-[1fr_80px_110px] font-bold text-[11px] text-zinc-600 border-b border-zinc-200 pb-1">
            <span>Task</span>
            <span>Status</span>
            <span className="text-right">Action</span>
          </div>
          {openWindows.map(w => (
            <div
              key={w.id}
              className="grid grid-cols-[1fr_80px_110px] items-center py-1 border-b border-zinc-100 text-[11px]"
            >
              <span className="font-semibold truncate pr-2">{w.title}</span>
              <span className="text-emerald-700">{w.isMinimized ? 'Minimized' : 'Running'}</span>
              <div className="flex items-center justify-end gap-1">
                <button
                  onClick={() => onSwitchTo(w.id)}
                  className="px-1.5 py-0.5 bg-[#ece9d8] hover:bg-blue-50 border border-[#aca899] rounded-xs text-[10px]"
                >
                  Switch
                </button>
                <button
                  onClick={() => onEndTask(w.id)}
                  className="px-1.5 py-0.5 bg-[#ece9d8] hover:bg-red-50 border border-[#aca899] rounded-xs text-[10px] text-red-700"
                >
                  End
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'processes' && (
        <div className="flex-1 bg-white border border-[#7f9db9] p-2 overflow-y-auto font-mono text-[11px] space-y-1">
          {[
            { name: 'DoloxApp.exe', cpu: '14%', mem: '68,420 K' },
            { name: 'explorer.exe', cpu: '02%', mem: '24,812 K' },
            { name: 'iexplore.exe', cpu: '04%', mem: '31,104 K' },
            { name: 'taskmgr.exe', cpu: '01%', mem: '5,410 K' },
            { name: 'svchost.exe', cpu: '00%', mem: '12,080 K' },
            { name: 'System Idle Process', cpu: `${100 - currentCpu}%`, mem: '24 K' }
          ].map(p => (
            <div key={p.name} className="grid grid-cols-[1fr_50px_80px] border-b border-zinc-100 py-0.5">
              <span>{p.name}</span>
              <span className="text-right">{p.cpu}</span>
              <span className="text-right text-zinc-600">{p.mem}</span>
            </div>
          ))}
        </div>
      )}

      {tab === 'perf' && (
        <div className="flex-1 bg-white border border-[#7f9db9] p-3 flex flex-col justify-between gap-2">
          <div>
            <div className="flex items-center justify-between font-bold text-[11px] mb-1">
              <span className="flex items-center gap-1">
                <Cpu size={13} className="text-emerald-700" />
                <span>CPU Usage History</span>
              </span>
              <span className="font-mono text-emerald-700">{currentCpu}%</span>
            </div>
            <div className="h-28 bg-black border border-[#7f9db9] p-1.5 flex items-end gap-1">
              {cpuHistory.map((v, i) => (
                <div
                  key={i}
                  className="flex-1 bg-emerald-500 transition-all duration-300"
                  style={{ height: `${v}%` }}
                />
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px] bg-[#f8fafc] border border-zinc-200 p-2 rounded">
            <div>
              <div className="text-zinc-500">Physical Memory</div>
              <div className="font-mono font-bold">1024 MB DDR</div>
            </div>
            <div>
              <div className="text-zinc-500">Running Tasks</div>
              <div className="font-mono font-bold">{openWindows.length}</div>
            </div>
          </div>
        </div>
      )}

      <div className="text-[10px] text-zinc-700 flex items-center justify-between px-1">
        <span>Processes: {openWindows.length + 18}</span>
        <span>CPU Usage: {currentCpu}%</span>
        <span>Commit Charge: 342M / 2048M</span>
      </div>
    </div>
  );
};

/* ============================================================================
 * 7. CONTROL PANEL & MY DOCUMENTS
 * ============================================================================ */
export const ControlPanelApp: React.FC<{
  year: RobloxYear;
  username: string;
  xpPassword: string;
  xpPasswordHint: string;
  onSaveXpPassword: (nextPass: string, nextHint: string) => void;
  onLockComputer: () => void;
  onOpenGoogle: () => void;
  onOpenDisplay: () => void;
  onOpenAuth?: () => void;
  onOpenMedia: () => void;
  onOpenTaskMgr: () => void;
  onOpenComputer: () => void;
}> = ({
  year,
  username,
  xpPassword,
  xpPasswordHint,
  onSaveXpPassword,
  onLockComputer,
  onOpenGoogle,
  onOpenDisplay,
  onOpenAuth,
  onOpenMedia,
  onOpenTaskMgr,
  onOpenComputer
}) => {
  const [view, setView] = useState<'categories' | 'accounts'>('categories');
  const [currentDraft, setCurrentDraft] = useState('');
  const [newPassDraft, setNewPassDraft] = useState('');
  const [confirmPassDraft, setConfirmPassDraft] = useState('');
  const [hintDraft, setHintDraft] = useState(xpPasswordHint);
  const [accountMsg, setAccountMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAccountMsg(null);

    if (xpPassword && currentDraft !== xpPassword) {
      playXpErrorSound();
      setAccountMsg({ type: 'err', text: 'Current Windows XP password does not match.' });
      return;
    }
    if (!newPassDraft.trim()) {
      playXpErrorSound();
      setAccountMsg({ type: 'err', text: 'Please type a new password (or click Remove Password).' });
      return;
    }
    if (newPassDraft !== confirmPassDraft) {
      playXpErrorSound();
      setAccountMsg({ type: 'err', text: 'New password and confirmation do not match.' });
      return;
    }

    onSaveXpPassword(newPassDraft, hintDraft.trim());
    playXpDingSound();
    setCurrentDraft('');
    setNewPassDraft('');
    setConfirmPassDraft('');
    setAccountMsg({ type: 'ok', text: 'Windows XP logon password updated!' });
  };

  const handleRemovePassword = () => {
    setAccountMsg(null);
    if (xpPassword && currentDraft !== xpPassword) {
      playXpErrorSound();
      setAccountMsg({ type: 'err', text: 'Enter your current password before removing it.' });
      return;
    }
    onSaveXpPassword('', '');
    playXpDingSound();
    setCurrentDraft('');
    setNewPassDraft('');
    setConfirmPassDraft('');
    setHintDraft('');
    setAccountMsg({ type: 'ok', text: 'Windows XP password removed.' });
  };

  if (view === 'accounts') {
    return (
      <div className="w-full h-full bg-white text-[#111] p-3 overflow-y-auto text-xs space-y-3">
        <div className="bg-[#6375d6] text-white font-bold px-3 py-2 rounded-t flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <KeyRound size={14} />
            <span>User Accounts — Windows XP Password</span>
          </span>
          <button
            type="button"
            onClick={() => {
              setAccountMsg(null);
              setView('categories');
            }}
            className="px-2 py-0.5 rounded-xs bg-white/20 hover:bg-white/30 text-[11px]"
          >
            Back
          </button>
        </div>

        <div className="p-2.5 border border-zinc-200 rounded bg-[#f8fafc] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded border-2 border-amber-400 bg-[#f5cd2f] flex items-center justify-center font-black text-black">
              :)
            </div>
            <div>
              <div className="font-bold text-[#0a246a] text-sm">{username}</div>
              <div className="text-[11px] text-zinc-600">
                Computer administrator · {xpPassword ? 'Password protected' : 'No password set'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onLockComputer}
              className="px-2.5 py-1 rounded-xs bg-[#316ac5] hover:bg-[#2457a8] text-white font-bold flex items-center gap-1"
            >
              <Lock size={12} />
              <span>Lock Screen</span>
            </button>
            {onOpenAuth && (
              <button
                type="button"
                onClick={onOpenAuth}
                className="px-2.5 py-1 rounded-xs bg-[#ece9d8] hover:bg-white border border-[#aca899] font-semibold"
              >
                DOLOX Account
              </button>
            )}
          </div>
        </div>

        <form onSubmit={handlePasswordSubmit} className="space-y-2.5 border border-zinc-200 rounded p-3">
          <div className="font-bold text-[#0a246a]">
            {xpPassword ? 'Change or Remove XP Password' : 'Create a Windows XP Password'}
          </div>

          {xpPassword && (
            <div>
              <label className="block text-[11px] font-semibold text-zinc-700 mb-0.5">
                Current password
              </label>
              <input
                type="password"
                value={currentDraft}
                onChange={e => setCurrentDraft(e.target.value)}
                placeholder="Enter current password"
                className="w-full bg-white border border-[#7f9db9] px-2 py-1 text-xs focus:outline-none"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-zinc-700 mb-0.5">
                New password
              </label>
              <input
                type="password"
                value={newPassDraft}
                onChange={e => setNewPassDraft(e.target.value)}
                placeholder="New XP password"
                className="w-full bg-white border border-[#7f9db9] px-2 py-1 text-xs focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-zinc-700 mb-0.5">
                Confirm new password
              </label>
              <input
                type="password"
                value={confirmPassDraft}
                onChange={e => setConfirmPassDraft(e.target.value)}
                placeholder="Re-type password"
                className="w-full bg-white border border-[#7f9db9] px-2 py-1 text-xs focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-zinc-700 mb-0.5">
              Password hint (shown if you click ?)
            </label>
            <input
              type="text"
              value={hintDraft}
              onChange={e => setHintDraft(e.target.value)}
              placeholder="Optional hint to help remember your password"
              className="w-full bg-white border border-[#7f9db9] px-2 py-1 text-xs focus:outline-none"
            />
          </div>

          {accountMsg && (
            <div
              className={`p-2 rounded text-[11px] font-semibold border ${
                accountMsg.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'bg-red-50 border-red-300 text-red-800'
              }`}
            >
              {accountMsg.text}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="submit"
              className="px-3 py-1.5 bg-[#316ac5] hover:bg-[#2457a8] text-white font-bold rounded-xs"
            >
              {xpPassword ? 'Update Password' : 'Create Password'}
            </button>
            {xpPassword && (
              <button
                type="button"
                onClick={handleRemovePassword}
                className="px-3 py-1.5 bg-[#ece9d8] hover:bg-red-50 border border-[#aca899] text-red-700 font-semibold rounded-xs"
              >
                Remove Password
              </button>
            )}
          </div>
        </form>
      </div>
    );
  }

  const items = [
    {
      title: 'User Accounts & Password',
      desc: xpPassword
        ? `Password protected (${username}) — Change, remove, or lock screen`
        : 'Create a Windows XP logon password & manage accounts',
      icon: <KeyRound size={22} className="text-emerald-600" />,
      action: () => setView('accounts')
    },
    {
      title: 'Google Search (IE6)',
      desc: 'Open classic Google Search inside Internet Explorer 6',
      icon: <Globe size={22} className="text-sky-600" />,
      action: onOpenGoogle
    },
    {
      title: 'Display & Themes',
      desc: 'Change XP Wallpapers (Bliss, Azul, Autumn) & Luna / Olive / Silver themes',
      icon: <Monitor size={22} className="text-blue-600" />,
      action: onOpenDisplay
    },
    {
      title: 'DOLOX Member Sign Up',
      desc: 'Sign Up (Boy / Girl), Guest Wife / Boy Guest, and Builders Club profile',
      icon: <User size={22} className="text-pink-600" />,
      action: () => onOpenAuth?.()
    },
    {
      title: 'Sounds & Audio',
      desc: 'Test XP Startup chime, OOF sound, and Media Player audio',
      icon: <Volume2 size={22} className="text-amber-600" />,
      action: onOpenMedia
    },
    {
      title: 'System & Hardware',
      desc: `Windows XP SP2 • DirectX 9.0c • DOLOX ${year}`,
      icon: <HardDrive size={22} className="text-zinc-700" />,
      action: onOpenComputer
    },
    {
      title: 'Task Manager',
      desc: 'Monitor active applications, processes, and CPU graph',
      icon: <Sliders size={22} className="text-purple-600" />,
      action: onOpenTaskMgr
    }
  ];

  return (
    <div className="w-full h-full bg-white text-[#111] p-3 overflow-y-auto text-xs">
      <div className="bg-[#6375d6] text-white font-bold px-3 py-2 rounded-t mb-3 flex items-center justify-between">
        <span>Pick a Control Panel Category</span>
        <span className="text-[10px] opacity-85">Windows XP Professional</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {items.map(item => (
          <button
            key={item.title}
            onClick={item.action}
            className="p-2.5 rounded border border-zinc-200 hover:border-blue-400 hover:bg-blue-50 flex items-start gap-3 text-left transition"
          >
            <div className="p-2 rounded bg-zinc-100 shrink-0">{item.icon}</div>
            <div>
              <div className="font-bold text-[#0a246a]">{item.title}</div>
              <div className="text-[11px] text-zinc-600 mt-0.5">{item.desc}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export const MyDocumentsApp: React.FC<{
  savedDrawings: SavedPaintDrawing[];
  onOpenNotepad: () => void;
  onOpenPaint: () => void;
  onOpenMedia: () => void;
}> = ({ savedDrawings, onOpenNotepad, onOpenPaint, onOpenMedia }) => {
  const [section, setSection] = useState<'docs' | 'pics' | 'music'>('docs');

  return (
    <div className="w-full h-full flex bg-white text-[#111] text-xs">
      <div className="w-36 bg-gradient-to-b from-[#7ba2e7] to-[#6375d6] p-2.5 text-white shrink-0 space-y-1.5">
        <div className="font-bold text-[11px] mb-1">My Folders</div>
        <button
          onClick={() => setSection('docs')}
          className={`w-full text-left px-2 py-1 rounded flex items-center gap-1.5 ${
            section === 'docs' ? 'bg-white text-[#0a246a] font-bold' : 'hover:bg-white/20'
          }`}
        >
          <Folder size={13} />
          <span>My Documents</span>
        </button>
        <button
          onClick={() => setSection('pics')}
          className={`w-full text-left px-2 py-1 rounded flex items-center gap-1.5 ${
            section === 'pics' ? 'bg-white text-[#0a246a] font-bold' : 'hover:bg-white/20'
          }`}
        >
          <ImageIcon size={13} />
          <span>My Pictures</span>
        </button>
        <button
          onClick={() => setSection('music')}
          className={`w-full text-left px-2 py-1 rounded flex items-center gap-1.5 ${
            section === 'music' ? 'bg-white text-[#0a246a] font-bold' : 'hover:bg-white/20'
          }`}
        >
          <Music size={13} />
          <span>My Music</span>
        </button>
      </div>

      <div className="flex-1 p-3 overflow-y-auto">
        {section === 'docs' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <button
              onClick={onOpenNotepad}
              className="p-2 rounded border border-zinc-200 hover:bg-blue-50 flex items-center gap-2 text-left"
            >
              <FileText size={22} className="text-blue-600 shrink-0" />
              <div>
                <div className="font-semibold">Readme.txt</div>
                <div className="text-[10px] text-zinc-500">Open in Notepad</div>
              </div>
            </button>
            <button
              onClick={() => setSection('pics')}
              className="p-2 rounded border border-zinc-200 hover:bg-blue-50 flex items-center gap-2 text-left"
            >
              <ImageIcon size={22} className="text-emerald-600 shrink-0" />
              <div>
                <div className="font-semibold">My Pictures</div>
                <div className="text-[10px] text-zinc-500">{savedDrawings.length} saved</div>
              </div>
            </button>
            <button
              onClick={() => setSection('music')}
              className="p-2 rounded border border-zinc-200 hover:bg-blue-50 flex items-center gap-2 text-left"
            >
              <Music size={22} className="text-amber-600 shrink-0" />
              <div>
                <div className="font-semibold">My Music</div>
                <div className="text-[10px] text-zinc-500">XP Soundtracks</div>
              </div>
            </button>
          </div>
        )}

        {section === 'pics' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-zinc-700">Saved MS Paint Pictures ({savedDrawings.length})</span>
              <button
                onClick={onOpenPaint}
                className="px-2 py-1 bg-[#316ac5] text-white rounded-xs text-[11px] font-bold"
              >
                Open MS Paint
              </button>
            </div>
            {savedDrawings.length === 0 ? (
              <div className="p-6 border border-dashed border-zinc-300 rounded text-center text-zinc-500">
                Draw something in MS Paint and click &quot;Save to Pictures&quot; to see it here!
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {savedDrawings.map(d => (
                  <div key={d.id} className="border border-zinc-200 rounded p-2 bg-zinc-50">
                    <img
                      src={d.dataUrl}
                      alt={d.name}
                      className="w-full h-24 object-contain bg-white border border-zinc-200 mb-1"
                    />
                    <div className="font-semibold truncate">{d.name}</div>
                    <div className="text-[10px] text-zinc-500">{d.createdAt}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {section === 'music' && (
          <div className="space-y-2">
            <div className="font-bold text-zinc-700">Classic Sound Files</div>
            <button
              onClick={onOpenMedia}
              className="w-full p-2.5 rounded border border-zinc-200 hover:bg-blue-50 flex items-center justify-between text-left"
            >
              <div className="flex items-center gap-2">
                <Music size={18} className="text-blue-600" />
                <div>
                  <div className="font-semibold">Open Windows Media Player</div>
                  <div className="text-[10px] text-zinc-500">Play XP Startup, OOF, Rocket & Sword audio</div>
                </div>
              </div>
              <Play size={14} className="text-emerald-600" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

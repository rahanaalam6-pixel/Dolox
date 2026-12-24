import React, { useState } from 'react';
import { CustomAssetItem } from '../types/roblox';
import { clampAssetPrice } from '../utils/customAssetsStorage';
import { Coins, Tag, Check, X } from 'lucide-react';

interface CustomAssetPriceActionsProps {
  asset: CustomAssetItem;
  isEquipped: boolean;
  isOwned: boolean;
  canDelete?: boolean;
  canSetPrice?: boolean;
  compact?: boolean;
  wearLabel?: string;
  accentButtonClass?: string;
  onEquipOrBuy: (asset: CustomAssetItem, payWith?: 'robux' | 'tix') => void;
  onUpdatePrice?: (assetId: string, priceRobux: number, priceTix: number) => Promise<CustomAssetItem | null>;
  onDelete?: (assetId: string) => void;
}

export const CustomAssetPriceActions: React.FC<CustomAssetPriceActionsProps> = ({
  asset,
  isEquipped,
  isOwned,
  canDelete = false,
  canSetPrice = true,
  compact = false,
  wearLabel,
  accentButtonClass = 'bg-[#0070d6] hover:bg-[#005fb8] text-white',
  onEquipOrBuy,
  onUpdatePrice
}) => {
  const [editingPrice, setEditingPrice] = useState(false);
  const [draftRobux, setDraftRobux] = useState<number>(asset.priceRobux || 0);
  const [draftTix, setDraftTix] = useState<number>(asset.priceTix || 0);
  const [savingPrice, setSavingPrice] = useState(false);

  const priceR = Math.max(0, Math.floor(asset.priceRobux || 0));
  const priceT = Math.max(0, Math.floor(asset.priceTix || 0));
  const isFree = priceR === 0 && priceT === 0;

  const openEditor = () => {
    setDraftRobux(priceR);
    setDraftTix(priceT);
    setEditingPrice(true);
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!onUpdatePrice) return;
    setSavingPrice(true);
    try {
      await onUpdatePrice(asset.id, clampAssetPrice(draftRobux), clampAssetPrice(draftTix));
      setEditingPrice(false);
    } finally {
      setSavingPrice(false);
    }
  };

  const handleSetFree = async () => {
    if (!onUpdatePrice) return;
    setSavingPrice(true);
    try {
      await onUpdatePrice(asset.id, 0, 0);
      setDraftRobux(0);
      setDraftTix(0);
      setEditingPrice(false);
    } finally {
      setSavingPrice(false);
    }
  };

  const resolvedWearText = wearLabel || `Wear ${asset.category.toUpperCase()}`;

  return (
    <div className={`${compact ? 'mt-1 pt-1.5' : 'mt-3 pt-2.5'} border-t border-zinc-100 space-y-1.5`}>
      {/* Price Row */}
      <div className="flex items-center justify-between gap-1 flex-wrap">
        <div className="flex items-center gap-1 flex-wrap text-[10px] font-bold">
          {isFree ? (
            <span className="text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded">
              Free
            </span>
          ) : (
            <>
              {priceR > 0 && (
                <span className="text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
                  {priceR} R$
                </span>
              )}
              {priceT > 0 && (
                <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                  {priceT} Tix
                </span>
              )}
            </>
          )}
          {isOwned && !isFree && (
            <span className="text-zinc-600 bg-zinc-100 border border-zinc-200 px-1 py-0.5 rounded text-[9px]">
              Owned
            </span>
          )}
        </div>

        {canSetPrice && onUpdatePrice && !editingPrice && (
          <button
            type="button"
            onClick={openEditor}
            className="text-[10px] font-bold text-[#005fb8] hover:text-[#004488] hover:underline flex items-center gap-0.5 whitespace-nowrap"
            title="Set Robux & Tix Price"
          >
            <Tag size={10} />
            <span>Set Price</span>
          </button>
        )}
      </div>

      {/* Inline Price Editor */}
      {editingPrice && onUpdatePrice && (
        <form
          onSubmit={handleSave}
          className="bg-amber-50/90 border border-amber-300 rounded p-1.5 space-y-1.5 text-[10px]"
        >
          <div className="font-bold text-amber-950 flex items-center gap-1">
            <Coins size={11} className="text-amber-600" />
            <span>Set Robux &amp; Tix Price</span>
          </div>
          <div className="grid grid-cols-2 gap-1">
            <label className="block">
              <span className="text-[9px] font-bold text-amber-800 block">Robux (R$)</span>
              <input
                type="number"
                min={0}
                max={1000000}
                value={draftRobux}
                onChange={(e) => setDraftRobux(clampAssetPrice(e.target.value))}
                className="w-full border border-amber-300 rounded px-1 py-0.5 text-[11px] font-bold bg-white text-zinc-900"
              />
            </label>
            <label className="block">
              <span className="text-[9px] font-bold text-emerald-800 block">Tickets (Tix)</span>
              <input
                type="number"
                min={0}
                max={1000000}
                value={draftTix}
                onChange={(e) => setDraftTix(clampAssetPrice(e.target.value))}
                className="w-full border border-emerald-300 rounded px-1 py-0.5 text-[11px] font-bold bg-white text-zinc-900"
              />
            </label>
          </div>
          <div className="flex items-center gap-1 justify-end">
            <button
              type="button"
              disabled={savingPrice}
              onClick={handleSetFree}
              className="px-1.5 py-0.5 rounded bg-white hover:bg-zinc-100 border border-zinc-300 text-zinc-700 font-bold"
            >
              Free
            </button>
            <button
              type="button"
              disabled={savingPrice}
              onClick={() => setEditingPrice(false)}
              className="p-0.5 rounded bg-white hover:bg-zinc-100 border border-zinc-300 text-zinc-600"
              title="Cancel"
            >
              <X size={11} />
            </button>
            <button
              type="submit"
              disabled={savingPrice}
              className="px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-0.5"
            >
              <Check size={10} />
              <span>Save</span>
            </button>
          </div>
        </form>
      )}

      {/* Action Buttons Row */}
      <div className="flex items-center justify-between gap-1 flex-wrap">
        {isEquipped ? (
          <button
            type="button"
            onClick={() => onEquipOrBuy(asset)}
            className={`ml-auto ${
              compact ? 'w-full py-0.5 text-[10px]' : 'px-3 py-1 text-xs'
            } rounded font-bold bg-zinc-800 text-white whitespace-nowrap`}
          >
            Wearing ✓
          </button>
        ) : isOwned ? (
          <button
            type="button"
            onClick={() => onEquipOrBuy(asset)}
            className={`ml-auto ${
              compact ? 'w-full py-0.5 text-[10px]' : 'px-3 py-1 text-xs'
            } rounded font-bold whitespace-nowrap ${accentButtonClass}`}
          >
            {compact ? 'Wear' : resolvedWearText}
          </button>
        ) : (
          <div className="ml-auto flex items-center gap-1 flex-wrap justify-end w-full">
            {priceR > 0 && (
              <button
                type="button"
                onClick={() => onEquipOrBuy(asset, 'robux')}
                className={`flex-1 ${
                  compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
                } rounded font-bold bg-amber-500 hover:bg-amber-400 text-black whitespace-nowrap`}
              >
                Buy {priceR} R$
              </button>
            )}
            {priceT > 0 && (
              <button
                type="button"
                onClick={() => onEquipOrBuy(asset, 'tix')}
                className={`flex-1 ${
                  compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
                } rounded font-bold bg-emerald-600 hover:bg-emerald-500 text-white whitespace-nowrap`}
              >
                Buy {priceT} Tix
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

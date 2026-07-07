"use client";

import type { BulkTier } from "./_types";
import { Input, Label, RightPanel } from "./_shared";

export default function ProductPricingInventorySection({
  actualPrice,
  onActualPriceChange,
  offerPrice,
  onOfferPriceChange,
  bulkTiers,
  onUpdateTier,
  onRemoveTier,
  onAddTier,
  sku,
  onSkuChange,
  stockQty,
  onDecreaseStockQty,
  onIncreaseStockQty,
  lowStockAlert,
  onLowStockAlertChange,
  backorder,
  onBackorderChange,
  onStockQtyChange,
}: {
  actualPrice: string;
  onActualPriceChange: (value: string) => void;
  offerPrice: string;
  onOfferPriceChange: (value: string) => void;
  bulkTiers: BulkTier[];
  onUpdateTier: (id: string, patch: Partial<BulkTier>) => void;
  onRemoveTier: (id: string) => void;
  onAddTier: () => void;
  sku: string;
  onSkuChange: (value: string) => void;
  stockQty: number;
  onDecreaseStockQty: () => void;
  onIncreaseStockQty: () => void;
  lowStockAlert: string;
  onLowStockAlertChange: (value: string) => void;
  backorder: boolean;
  onBackorderChange: (value: boolean) => void;
  onStockQtyChange: (value: number) => void;
}) {
  return (
    <RightPanel title="Pricing & Inventory">
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <Label>Actual Price</Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                $
              </span>
              <Input
                value={actualPrice}
                onChange={onActualPriceChange}
                placeholder="0.00"
                className="pl-7 pr-14"
                type="number"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-400">
                USD
              </span>
            </div>
          </div>

          <div>
            <Label>Offer Price</Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                $
              </span>
              <Input
                value={offerPrice}
                onChange={onOfferPriceChange}
                placeholder="0.00"
                className="pl-7 pr-14"
                type="number"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-400">
                USD
              </span>
            </div>
          </div>
        </div>



        <div>
          <Label>SKU</Label>
          <Input
            value={sku}
            onChange={onSkuChange}
            placeholder="e.g. TAI-LMA-01"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <Label>Stock Quantity</Label>
            <div className="flex h-10 items-center overflow-hidden rounded-md border border-slate-200 bg-white">
              <button
                type="button"
                onClick={onDecreaseStockQty}
                className="grid h-full w-12 place-items-center text-slate-600 transition hover:bg-slate-50"
              >
                –
              </button>

              <Input
                value={String(stockQty)}
                onChange={(value) =>
                  onStockQtyChange(Math.max(0, Number(value || 0)))
                }
                type="number"
                className="h-full flex-1 rounded-none border-0 text-center text-sm font-semibold text-slate-900 focus:ring-0"
              />

              <button
                type="button"
                onClick={onIncreaseStockQty}
                className="grid h-full w-12 place-items-center text-slate-600 transition hover:bg-slate-50"
              >
                +
              </button>
            </div>
          </div>

          <div>
            <Label>Low Stock Alert</Label>
            <Input
              value={lowStockAlert}
              onChange={(value) => {
                if (value === "") {
                  onLowStockAlertChange("");
                  return;
                }

                onLowStockAlertChange(String(Math.max(0, Number(value))));
              }}
              placeholder="0"
              type="number"
            />
          </div>
        </div>


      </div>
    </RightPanel>
  );
}

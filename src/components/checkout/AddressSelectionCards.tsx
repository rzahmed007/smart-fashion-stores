import { Check, MapPin, Plus } from 'lucide-react';
import type { SavedAddress } from '@/types';
import { cn } from '@/utils/cn';

interface AddressSelectionCardsProps {
  addresses: SavedAddress[];
  selectedAddressId: string | 'new';
  onSelectAddress: (address: SavedAddress) => void;
  onSelectNew: () => void;
}

/**
 * 21st.dev-inspired selectable saved-address cards powered directly by useCustomerStore.
 */
export function AddressSelectionCards({
  addresses,
  selectedAddressId,
  onSelectAddress,
  onSelectNew,
}: AddressSelectionCardsProps) {
  if (addresses.length === 0) return null;

  return (
    <div className="space-y-2.5">
      <p className="font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-ink-secondary">
        Saved Delivery Addresses
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {addresses.map((addr) => {
          const isSelected = selectedAddressId === addr.id;
          return (
            <button
              key={addr.id}
              type="button"
              onClick={() => onSelectAddress(addr)}
              aria-pressed={isSelected}
              className={cn(
                'text-left rounded-[4px] border p-3.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green',
                isSelected
                  ? 'border-brand-green bg-ivory/80 ring-1 ring-brand-green/25 shadow-sm'
                  : 'border-border bg-white hover:border-brand-muted'
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold uppercase tracking-[0.1em] text-ink">
                  <MapPin className="w-3.5 h-3.5 text-brand-green" aria-hidden="true" />
                  <span>{addr.label}</span>
                  {addr.isDefault && (
                    <span className="ml-1 font-normal text-[10px] text-brand-secondary">
                      · Default
                    </span>
                  )}
                </span>
                {isSelected && (
                  <span className="h-5 w-5 rounded-full bg-brand-green text-white flex items-center justify-center">
                    <Check className="w-3 h-3" aria-hidden="true" />
                  </span>
                )}
              </div>

              <p className="mt-1.5 font-sans text-xs font-medium text-ink truncate">
                {addr.recipientName}
              </p>
              <p className="font-sans text-xs text-ink-secondary line-clamp-1">
                {addr.line1}
                {addr.line2 ? `, ${addr.line2}` : ''}
              </p>
              <p className="font-sans text-xs text-ink-secondary">
                {addr.city}, {addr.state} — {addr.pincode}
              </p>
            </button>
          );
        })}

        {/* Enter a New Address Option */}
        <button
          type="button"
          onClick={onSelectNew}
          aria-pressed={selectedAddressId === 'new'}
          className={cn(
            'text-left rounded-[4px] border border-dashed p-3.5 flex items-center gap-2.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green',
            selectedAddressId === 'new'
              ? 'border-brand-green bg-ivory/80 text-brand-green'
              : 'border-border bg-ivory/30 text-ink-secondary hover:border-brand-green hover:text-brand-green'
          )}
        >
          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="font-sans text-xs font-medium">Use a different address</span>
        </button>
      </div>
    </div>
  );
}

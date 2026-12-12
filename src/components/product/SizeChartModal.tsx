'use client';

import { Ruler } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';

export interface SizeChartModalProps {
  isOpen: boolean;
  onClose: () => void;
  categorySlug: string;
}

const APPAREL_SIZE_ROWS = [
  { size: 'XS', bust: '32', waist: '26', hip: '35', length: '44' },
  { size: 'S', bust: '34', waist: '28', hip: '37', length: '44.5' },
  { size: 'M', bust: '36', waist: '30', hip: '39', length: '45' },
  { size: 'L', bust: '38', waist: '32', hip: '41', length: '45.5' },
  { size: 'XL', bust: '40', waist: '34', hip: '43', length: '46' },
  { size: 'XXL', bust: '42', waist: '36', hip: '45', length: '46.5' },
];

const FOOTWEAR_SIZE_ROWS = [
  { eu: '36', uk: '3', us: '5.5', cm: '22.8' },
  { eu: '37', uk: '4', us: '6.5', cm: '23.5' },
  { eu: '38', uk: '5', us: '7.5', cm: '24.1' },
  { eu: '39', uk: '6', us: '8.5', cm: '24.8' },
  { eu: '40', uk: '7', us: '9.5', cm: '25.4' },
  { eu: '41', uk: '8', us: '10.5', cm: '26.0' },
];

export function SizeChartModal({
  isOpen,
  onClose,
  categorySlug,
}: SizeChartModalProps) {
  const isFootwear = categorySlug === 'footwear';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isFootwear ? 'Footwear Size Guide' : 'Garment Size Guide (Inches)'}
      size="md"
    >
      <div className="space-y-4">
        <div className="flex items-center gap-2 rounded-theme bg-surface px-4 py-3 text-xs text-muted-foreground">
          <Ruler className="h-4 w-4 shrink-0 text-primary" />
          <span>
            {isFootwear
              ? 'Measure from the tip of your longest toe to the back of your heel in centimetres.'
              : 'Measurements represent standard garment dimensions. Refer to individual product notes for fit details.'}
          </span>
        </div>

        <div className="overflow-x-auto">
          {isFootwear ? (
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="px-4 py-2.5">EU Size</th>
                  <th className="px-4 py-2.5">UK</th>
                  <th className="px-4 py-2.5">US</th>
                  <th className="px-4 py-2.5">Foot Length (cm)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {FOOTWEAR_SIZE_ROWS.map((row) => (
                  <tr key={row.eu}>
                    <td className="px-4 py-2.5 font-medium">{row.eu}</td>
                    <td className="px-4 py-2.5">{row.uk}</td>
                    <td className="px-4 py-2.5">{row.us}</td>
                    <td className="px-4 py-2.5">{row.cm}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="px-4 py-2.5">Size</th>
                  <th className="px-4 py-2.5">Bust</th>
                  <th className="px-4 py-2.5">Waist</th>
                  <th className="px-4 py-2.5">Hip</th>
                  <th className="px-4 py-2.5">Length</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {APPAREL_SIZE_ROWS.map((row) => (
                  <tr key={row.size}>
                    <td className="px-4 py-2.5 font-medium">{row.size}</td>
                    <td className="px-4 py-2.5">{row.bust}&quot;</td>
                    <td className="px-4 py-2.5">{row.waist}&quot;</td>
                    <td className="px-4 py-2.5">{row.hip}&quot;</td>
                    <td className="px-4 py-2.5">{row.length}&quot;</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </Modal>
  );
}

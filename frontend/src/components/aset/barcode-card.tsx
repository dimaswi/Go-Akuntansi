import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import api from '@/api/client';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { QrCode, Printer, ExternalLink } from 'lucide-react';

interface BarcodeCardProps {
    title: string;
    code: string;
    name: string;
    subtitle?: string;
    scanPath: string;
    pdfPath?: string;
}

export const BarcodeCard: React.FC<BarcodeCardProps> = ({
    title,
    code,
    name,
    subtitle,
    scanPath,
    pdfPath,
}) => {
    const [printing, setPrinting] = useState(false);
    const fullUrl = `${window.location.origin}${scanPath}`;

    const handlePrint = async () => {
        try {
            setPrinting(true);
            const res = pdfPath
                ? await api.get(pdfPath, {
                      params: { origin: window.location.origin },
                      responseType: 'blob',
                  })
                : await api.post(
                      '/aset/labels/pdf',
                      {
                          items: [
                              {
                                  title,
                                  code,
                                  name,
                                  scan_url: fullUrl,
                              },
                          ],
                      },
                      { responseType: 'blob' }
                  );

            const blob = new Blob([res.data], { type: 'application/pdf' });
            const blobUrl = URL.createObjectURL(blob);
            window.open(blobUrl, '_blank', 'noopener,noreferrer');
        } catch (err: any) {
            toast.error(err?.response?.data?.message || 'Gagal membuat PDF label A4');
        } finally {
            setPrinting(false);
        }
    };

    return (
        <div className="p-4 border-b border-[var(--line)] bg-[var(--subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
                <div className="p-2 bg-white border border-neutral-300 dark:border-neutral-700 shrink-0">
                    <QRCodeSVG value={fullUrl} size={96} level="M" />
                </div>
                <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                        <QrCode className="size-3.5" />
                        <span>{title}</span>
                    </div>
                    <div className="font-mono font-bold text-sm text-[var(--ink)] break-all">
                        {code}
                    </div>
                    <div className="font-semibold text-[var(--ink-2)]">
                        {name}
                    </div>
                    {subtitle && (
                        <div className="text-[11px] text-neutral-500 font-mono">
                            {subtitle}
                        </div>
                    )}
                    <div className="text-[10px] text-neutral-400 font-mono break-all pt-0.5">
                        URL Scan Publik: {fullUrl}
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
                <a href={scanPath} target="_blank" rel="noopener noreferrer">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 rounded-[5px] border border-[var(--line)] text-xs px-3 gap-1.5 shadow-none"
                    >
                        <ExternalLink className="size-3.5" />
                        <span>Buka Halaman Scan</span>
                    </Button>
                </a>
                <Button
                    type="button"
                    size="sm"
                    disabled={printing}
                    onClick={handlePrint}
                    className="h-8 rounded-[5px] bg-[var(--wa)] text-white hover:bg-[var(--wa-hover)] text-xs px-3 gap-1.5 shadow-none"
                >
                    <Printer className="size-3.5" />
                    <span>{printing ? 'Menyiapkan PDF...' : 'Cetak Label (A4 4×6)'}</span>
                </Button>
            </div>
        </div>
    );
};

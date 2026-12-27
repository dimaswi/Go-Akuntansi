import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

interface SimplePaginationProps {
  total: number;
  page: number;
  perPage: number;
  onPageChange: (page: number) => void;
  onPerPageChange: (perPage: number) => void;
}

export function SimplePagination({
  total,
  page,
  perPage,
  onPageChange,
  onPerPageChange,
}: SimplePaginationProps) {
  if (total <= 0) return null;
  const lastPage = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(page, lastPage);
  const from = (safePage - 1) * perPage + 1;
  const to = Math.min(safePage * perPage, total);

  return (
    <div className="px-4 py-2.5 border-t border-[var(--line)] bg-[var(--canvas)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[12px] text-[var(--ink-3)]">
      <div className="tabular-nums">
        Menampilkan <span className="font-semibold text-[var(--ink)]">{from}</span> –{' '}
        <span className="font-semibold text-[var(--ink)]">{to}</span> dari{' '}
        <span className="font-semibold text-[var(--ink)]">{total}</span> data
      </div>

      <div className="flex items-center gap-3 self-end sm:self-center">
        <div className="flex items-center gap-1.5">
          <span className="text-[11.5px]">Baris:</span>
          <select
            value={perPage}
            onChange={(e) => {
              onPerPageChange(parseInt(e.target.value));
              onPageChange(1);
            }}
            className="h-7 px-2 text-[11.5px] font-mono rounded-[5px] border border-[var(--line-strong)] bg-[var(--canvas)] text-[var(--ink)]"
          >
            {[10, 25, 50, 100].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>

        <div className="whitespace-nowrap font-mono text-[11.5px] text-[var(--ink-2)] tabular-nums">
          Hal {safePage} / {lastPage}
        </div>

        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" className="size-7 rounded-[5px] p-0" onClick={() => onPageChange(1)} disabled={safePage <= 1}>
            <ChevronsLeft className="size-3.5" />
          </Button>
          <Button variant="outline" size="icon" className="size-7 rounded-[5px] p-0" onClick={() => onPageChange(safePage - 1)} disabled={safePage <= 1}>
            <ChevronLeft className="size-3.5" />
          </Button>
          <Button variant="outline" size="icon" className="size-7 rounded-[5px] p-0" onClick={() => onPageChange(safePage + 1)} disabled={safePage >= lastPage}>
            <ChevronRight className="size-3.5" />
          </Button>
          <Button variant="outline" size="icon" className="size-7 rounded-[5px] p-0" onClick={() => onPageChange(lastPage)} disabled={safePage >= lastPage}>
            <ChevronsRight className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}

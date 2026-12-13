import Button from '../common/Button'

// 1 … 4 5 6 … 12 for long lists; every page number when there are 7 or fewer.
function getPageNumbers(page, totalPages) {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1)

  const visible = [1, page - 1, page, page + 1, totalPages]
    .filter((n, i, all) => n >= 1 && n <= totalPages && all.indexOf(n) === i)
    .sort((a, b) => a - b)

  return visible.flatMap((n, i) => (i > 0 && n - visible[i - 1] > 1 ? ['…', n] : [n]))
}

export default function Pagination({ page, totalPages, from, to, total, onPageChange }) {
  if (total === 0) return null

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row"
    >
      <p className="text-sm text-slate-600">
        Showing <span className="font-medium text-slate-900">{from}</span>–
        <span className="font-medium text-slate-900">{to}</span> of{' '}
        <span className="font-medium text-slate-900">{total}</span>
      </p>

      {totalPages > 1 && (
        <div className="flex items-center gap-1">
          <Button variant="secondary" size="sm" onClick={() => onPageChange(page - 1)} disabled={page === 1}>
            Previous
          </Button>
          <span className="px-2 text-sm text-slate-500 sm:hidden">
            Page {page} of {totalPages}
          </span>
          <div className="hidden items-center gap-1 sm:flex">
            {getPageNumbers(page, totalPages).map((n, i) =>
              n === '…' ? (
                <span key={`gap-${i}`} className="px-1 text-slate-400">
                  …
                </span>
              ) : (
                <button
                  key={n}
                  type="button"
                  onClick={() => onPageChange(n)}
                  aria-current={n === page ? 'page' : undefined}
                  aria-label={`Page ${n}`}
                  className={`min-w-8 rounded-lg px-2 py-1.5 text-sm font-medium tabular-nums focus-visible:outline-2 focus-visible:outline-indigo-600 ${
                    n === page ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {n}
                </button>
              ),
            )}
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onPageChange(page + 1)}
            disabled={page === totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </nav>
  )
}

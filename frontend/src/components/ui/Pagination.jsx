import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export default function Pagination({
  page,
  totalPages,
  total,
  limit,
  onPageChange,
}) {
  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  const pages = Array.from(
    { length: totalPages },
    (_, index) => index + 1
  ).filter(
    (number) =>
      number === 1 ||
      number === totalPages ||
      Math.abs(number - page) <= 1
  );

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-5 border-t border-slate-100">
      <p className="text-sm text-slate-500">
        Showing{" "}
        <span className="font-semibold text-slate-700">
          {start}–{end}
        </span>{" "}
        of {total} readings
      </p>

      <div className="flex items-center gap-1.5">
        <button
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="p-2.5 border border-slate-200 rounded-lg hover:bg-teal-50"
        >
          <ChevronLeft size={18} />
        </button>

        {pages.map((number, index) => (
          <div
            key={number}
            className="flex items-center gap-1.5"
          >
            {index > 0 &&
              number - pages[index - 1] > 1 && (
                <span className="text-slate-400 px-1">
                  ...
                </span>
              )}

            <button
              aria-label={`Page ${number}`}
              aria-current={
                page === number ? "page" : undefined
              }
              onClick={() => onPageChange(number)}
              className={`min-w-10 h-10 rounded-lg text-sm font-semibold ${
                page === number
                  ? "bg-teal-700 text-white"
                  : "border border-slate-200 hover:bg-teal-50 text-slate-600"
              }`}
            >
              {number}
            </button>
          </div>
        ))}

        <button
          aria-label="Next page"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="p-2.5 border border-slate-200 rounded-lg hover:bg-teal-50"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
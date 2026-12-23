import { currentPrice, discountPercent, formatPrice, type Priced } from '@/lib/courses'

/** What a course costs. While it's discounted, the normal price and how much is off too. */
export default function Price({
  course,
  className = 'text-lg font-bold text-emerald-600',
}: {
  course: Priced
  /** How the price to pay looks. */
  className?: string
}) {
  const percent = discountPercent(course)

  return (
    <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
      <span className={className}>{formatPrice(currentPrice(course))}</span>
      {percent > 0 && (
        <>
          <s className="text-sm text-slate-500">
            <span className="sr-only">Normal price </span>
            {formatPrice(course.price)}
          </s>
          <span className="rounded bg-amber-100 px-1.5 py-1 text-xs font-bold leading-none text-amber-900">
            {percent}% off
          </span>
        </>
      )}
    </p>
  )
}

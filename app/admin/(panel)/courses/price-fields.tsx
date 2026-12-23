'use client'

import { useState } from 'react'
import Price from '@/app/components/price'
import { discountPercent, isDiscount, MAX_PRICE, priceAfter, type Course } from '@/lib/courses'
import { Field, inputClass } from '../../ui'

/** What was typed last. The other discount field is worked out from it. */
type Discount = { by: 'percent' | 'sale'; value: string }

function savedDiscount(course?: Course): Discount {
  if (!course?.salePrice) return { by: 'percent', value: '' }
  // Only the prices are saved. A price such as Rs. 2,999 instead of Rs. 5,000 was typed as
  // a price, because no whole percentage gives it.
  const percent = discountPercent(course)
  return priceAfter(course.price, percent) === course.salePrice
    ? { by: 'percent', value: String(percent) }
    : { by: 'sale', value: String(course.salePrice) }
}

/** The normal price, and a discount written as a percentage or as the price to pay. */
export default function PriceFields({ course, errors }: { course?: Course; errors: Record<string, string> }) {
  const [typedPrice, setTypedPrice] = useState(String(course?.price ?? 0))
  const [discount, setDiscount] = useState(() => savedDiscount(course))

  const price = Math.round(Number(typedPrice))
  const typed = Number(discount.value)
  const salePrice = discount.by === 'sale' ? typed : priceAfter(price, typed)
  const discounted = discount.value !== '' && isDiscount({ price, salePrice })
  /** A field shows what was typed in it, or what follows from the other one. */
  const shown = (field: Discount['by'], worked: number) => {
    if (price <= 0) return ''
    if (discount.by === field) return discount.value
    return discounted ? String(worked) : ''
  }

  return (
    <div className="space-y-4 rounded-lg border border-slate-200 p-4">
      <div className="grid gap-5 sm:grid-cols-3">
        <Field id="price" label="Normal price (Rs.)" hint="Use 0 for a free course." error={errors.price}>
          <input
            id="price"
            name="price"
            type="number"
            min={0}
            max={MAX_PRICE}
            step={1}
            value={typedPrice}
            onChange={(event) => setTypedPrice(event.target.value)}
            aria-invalid={errors.price ? true : undefined}
            aria-describedby="price-note"
            className={inputClass}
          />
        </Field>
        <Field id="discount" label="Discount (%)" hint="Leave empty for no discount.">
          <input
            id="discount"
            type="number"
            min={1}
            max={99}
            step={1}
            disabled={price <= 0}
            value={shown('percent', discountPercent({ price, salePrice }))}
            onChange={(event) => setDiscount({ by: 'percent', value: event.target.value })}
            aria-describedby="discount-note"
            className={`${inputClass} disabled:bg-slate-100`}
          />
        </Field>
        <Field
          id="salePrice"
          label="Discounted price (Rs.)"
          hint="Type this or the percentage."
          error={errors.salePrice}
        >
          <input
            id="salePrice"
            name="salePrice"
            type="number"
            min={1}
            max={Math.max(1, price - 1)}
            step={1}
            disabled={price <= 0}
            value={shown('sale', salePrice)}
            onChange={(event) => setDiscount({ by: 'sale', value: event.target.value })}
            aria-invalid={errors.salePrice ? true : undefined}
            aria-describedby="salePrice-note"
            className={`${inputClass} disabled:bg-slate-100`}
          />
        </Field>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-200 pt-3 text-sm text-slate-600">
        Students see: <Price course={{ price: Math.max(0, price), salePrice: discounted ? salePrice : null }} />
      </div>
    </div>
  )
}

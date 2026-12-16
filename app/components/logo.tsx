export default function Logo({ className = 'text-2xl' }: { className?: string }) {
  return (
    <span
      className={`flex items-baseline gap-1 whitespace-nowrap font-black tracking-tight text-slate-900 ${className}`}
    >
      SKILL2LEARN
      <span className="inline-block h-[0.33em] w-[0.33em] rounded-full bg-emerald-500"></span>
      <span className="text-[0.58em] font-semibold uppercase tracking-normal text-emerald-500">
        academy
      </span>
    </span>
  )
}

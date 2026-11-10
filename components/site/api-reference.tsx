import type { PropDoc } from '@/lib/transitions'

/**
 * A row per prop, not a table. The table carried a 36rem minimum width, which
 * meant it scrolled sideways inside the drawer however wide the drawer got.
 * Name and default on one line, type under them, description last.
 */
export function ApiReference({ props }: { props: PropDoc[] }) {
  return (
    <ul className="divide-y divide-border/70 overflow-hidden rounded-[14px] border border-border">
      {props.map((p) => (
        <li key={p.name} className="px-4 py-3.5">
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-[14px] text-foreground">{p.name}</span>
            {p.def !== '—' && (
              <span className="shrink-0 text-[12px] text-foreground/40">
                default <span className="text-foreground/70">{p.def}</span>
              </span>
            )}
          </div>
          <code className="mt-1.5 inline-block max-w-full rounded-[6px] bg-foreground/[0.06] px-1.5 py-0.5 text-[12px] leading-relaxed break-words text-foreground/55">
            {p.type}
          </code>
          <p className="mt-2 text-[13px] leading-relaxed text-foreground/60 text-pretty">
            {p.description}
          </p>
        </li>
      ))}
    </ul>
  )
}

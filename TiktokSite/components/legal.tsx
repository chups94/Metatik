/** Building blocks shared by the Terms and Privacy pages. */

export function Section({
  num,
  title,
  children,
}: {
  num: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="scroll-mt-8">
      <div className="mb-3 flex items-center gap-3">
        <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-[#FF0050]/10 text-xs font-bold text-[#FF0050]">
          {num}
        </span>
        <h2 className="text-base font-bold text-white">{title}</h2>
      </div>
      <div className="space-y-2 pl-10 text-sm leading-relaxed text-white/65">
        {children}
      </div>
    </section>
  );
}

export function Ul({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1.5">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-2.5">
          <span className="mt-[7px] h-1 w-1 flex-shrink-0 rounded-full bg-[#FF0050]/70" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function DataBlock({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/40">{title}</p>
      <Ul items={items} />
    </div>
  );
}

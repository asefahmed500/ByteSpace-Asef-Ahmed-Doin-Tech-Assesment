export default function SectionHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="font-poppins text-[clamp(22px,3vw,30px)] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-950">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-1 max-w-[720px] text-[15px] leading-[1.6] text-sg-700">{subtitle}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-3">{actions}</div> : null}
    </div>
  );
}

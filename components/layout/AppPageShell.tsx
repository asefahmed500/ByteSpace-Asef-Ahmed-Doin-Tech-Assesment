import Header from "@/components/Header";

/** Shared blue-band page shell for studio / admin / account areas. */
export default function AppPageShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <main className="relative bg-white">
      <Header />

      <section className="relative overflow-hidden bg-persian pb-16">
        <div className="bg-blueprint absolute inset-0" aria-hidden />
        <div className="relative z-[2] mx-auto flex w-full max-w-[1200px] flex-wrap items-end justify-between gap-6 px-6 pt-[164px]">
          <div>
            <h1 className="font-poppins text-[clamp(26px,3.4vw,36px)] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-50">
              {title}
            </h1>
            {subtitle ? (
              <p className="mt-2 max-w-[640px] text-[16px] leading-[1.6] text-sg-50 sm:text-[18px]">
                {subtitle}
              </p>
            ) : null}
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-3">{actions}</div> : null}
        </div>
      </section>

      <div className="mx-auto w-full max-w-[1200px] px-6 py-10">{children}</div>
    </main>
  );
}

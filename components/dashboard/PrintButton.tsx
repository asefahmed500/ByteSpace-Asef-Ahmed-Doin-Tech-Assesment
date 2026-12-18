"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="flex h-[42px] items-center rounded-[21px] bg-electric px-5 text-[15px] font-medium text-sg-950 transition-transform hover:scale-[1.02]"
    >
      Print certificate
    </button>
  );
}

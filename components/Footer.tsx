import Image from "next/image";
import Link from "next/link";
import { NewsletterForm } from "@/components/newsletter/NewsletterForm";

const browseLinks = [
  { label: "Featured Courses", href: "/courses" },
  { label: "Featured Categories", href: "/#categories" },
  { label: "Business", href: "/courses?category=Business" },
  { label: "IT", href: "/courses?category=IT%20%26%20Software" },
  { label: "Design", href: "/courses?category=Design" },
] as const;

const topicLinks = [
  { label: "Development", href: "/courses?category=Development" },
  { label: "Marketing", href: "/courses?category=Marketing" },
  { label: "Photography", href: "/courses?category=Photography" },
  { label: "Data Science", href: "/courses?category=Data%20Science" },
  { label: "Productivity", href: "/courses?category=Productivity" },
] as const;

const platformLinks = [
  { label: "Become a Creator", href: "/become-a-creator" },
  { label: "Contact", href: "/contact" },
  { label: "Help", href: "/help" },
  { label: "About", href: "/about" },
] as const;

function LinkColumn({
  title,
  links,
}: {
  title?: string;
  links: readonly { label: string; href: string }[];
}) {
  return (
    <div className="flex w-[167px] flex-col gap-6">
      {title ? <h3 className="text-[16px] leading-6 text-sg-950">{title}</h3> : null}
      <ul className="flex flex-col gap-4">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              href={link.href}
              className="text-[14px] leading-[1.6] text-sg-950 transition-colors hover:text-persian"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="relative border-t border-sg-200 bg-white">
      <div className="mx-auto w-full max-w-[1200px] px-6 pt-[71px] pb-[48px]">
        {/* Top area */}
        <div className="flex flex-col gap-16 lg:flex-row lg:items-start lg:gap-[92px]">
          {/* Newsletter */}
          <div className="flex w-full max-w-[528px] flex-col gap-[45px]">
            <div className="flex flex-col gap-4">
              <Link href="/" className="flex items-start gap-2">
                <Image
                  src="/assets/logo-mark.svg"
                  alt=""
                  width={29}
                  height={32}
                  className="mt-[3px]"
                />
                <span className="font-clash text-[24px] leading-[30px] font-bold text-sg-950">
                  ByteSpace
                </span>
              </Link>
              <p className="text-[14px] leading-[1.6] text-sg-950">
                Stay Up to date with our latest features and releases by
                joining our newsletter.
              </p>
            </div>

            <div className="flex flex-col gap-6">
              <NewsletterForm />
            </div>
          </div>

          {/* Link columns */}
          <div className="flex flex-wrap items-end gap-10">
            <LinkColumn title="Browse" links={browseLinks} />
            <LinkColumn links={topicLinks} />
            <LinkColumn title="Platform" links={platformLinks} />
          </div>
        </div>

        {/* Copyright bar */}
        <div className="mt-[96px] flex flex-col gap-4 border-t border-sg-200 pt-6 sm:flex-row sm:items-start sm:justify-between">
          <p className="text-[12px] leading-[1.6] text-sg-950">
            @ {new Date().getFullYear()} ByteSpace. All rights reserved.
          </p>
          <div className="flex flex-wrap items-start gap-6">
            <Link href="/privacy" className="text-[12px] leading-[1.6] text-sg-950 transition-colors hover:text-persian">
              Privacy Policy
            </Link>
            <Link href="/terms" className="text-[12px] leading-[1.6] text-sg-950 transition-colors hover:text-persian">
              Terms of Service
            </Link>
            <Link href="/privacy#cookies" className="text-[12px] leading-[1.6] text-sg-950 transition-colors hover:text-persian">
              Cookies Settings
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

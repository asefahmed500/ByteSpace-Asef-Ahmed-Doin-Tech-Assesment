import type { LucideIcon } from "lucide-react";
import {
  Award,
  Bell,
  BookOpen,
  House,
  LayoutDashboard,
  Library,
  PlusCircle,
  Shapes,
  ShieldCheck,
  Sparkles,
  UserCog,
  UserRound,
  Users,
} from "lucide-react";

import type { Role } from "@/lib/constants";

export type SidebarUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar: string;
};

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: number;
};

export type NavGroup = {
  label: string;
  items: NavItem[];
};

export const ROLE_LABELS: Record<Role, string> = {
  student: "Learner",
  creator: "Creator",
  admin: "Administrator",
};

/**
 * Role-based navigation. Learners see learning + discovery; creators add the
 * studio; admins add platform administration. Access is still enforced
 * server-side on every page/action.
 */
export function navGroupsFor(role: Role, unread = 0): NavGroup[] {
  const groups: NavGroup[] = [
    {
      label: "Learning",
      items: [
        { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
        { label: "Notifications", href: "/dashboard/notifications", icon: Bell, badge: unread },
        { label: "Certificates", href: "/dashboard/certificates", icon: Award },
        { label: "Account", href: "/account", icon: UserRound },
      ],
    },
    {
      label: "Discover",
      items: [
        { label: "Home", href: "/", icon: House },
        { label: "Courses", href: "/courses", icon: BookOpen },
        { label: "Creators", href: "/creators", icon: Users },
        ...(role === "student"
          ? [{ label: "Become a creator", href: "/become-a-creator", icon: Sparkles }]
          : []),
      ],
    },
  ];

  if (role === "creator" || role === "admin") {
    groups.push({
      label: "Creator",
      items: [
        { label: "Creator Studio", href: "/studio", icon: Shapes },
        { label: "New course", href: "/studio/courses/new", icon: PlusCircle },
      ],
    });
  }

  if (role === "admin") {
    groups.push({
      label: "Administration",
      items: [
        { label: "Admin console", href: "/admin", icon: ShieldCheck },
        { label: "Users", href: "/admin/users", icon: UserCog },
        { label: "Courses", href: "/admin/courses", icon: Library },
      ],
    });
  }

  return groups;
}

/** True when `href` is the most specific matching nav target for the path. */
export function isNavActive(pathname: string, href: string, allHrefs: string[]): boolean {
  if (href === "/") return pathname === "/";
  const matches = pathname === href || pathname.startsWith(`${href}/`);
  if (!matches) return false;
  return !allHrefs.some(
    (other) =>
      other !== href &&
      other.startsWith(`${href}/`) &&
      (pathname === other || pathname.startsWith(`${other}/`)),
  );
}

export function navTitleFor(pathname: string): string {
  const map: Record<string, string> = {
    dashboard: "Dashboard",
    notifications: "Notifications",
    certificates: "Certificates",
    account: "Account",
    studio: "Creator Studio",
    admin: "Admin",
    users: "Users",
    courses: "Courses",
    new: "New course",
    learn: "Learning",
    checkout: "Checkout",
    success: "Order complete",
    creators: "Creators",
  };
  const segments = pathname.split("/").filter(Boolean);
  const last = segments[segments.length - 1] ?? "dashboard";
  if (/^[a-f\d]{24}$/i.test(last)) return "Details";
  return map[last] ?? last.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}

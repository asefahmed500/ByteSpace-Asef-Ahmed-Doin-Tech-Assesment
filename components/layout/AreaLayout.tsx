import { requireUser } from "@/lib/auth/session";
import { unreadNotificationCount } from "@/lib/services/notifications";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { AreaHeader } from "./AreaHeader";

/**
 * Layout for authenticated areas (dashboard, account, studio, admin).
 * This is a convenience shell only: every page and action still performs its
 * own authorization checks.
 */
export default async function AreaLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const unread = await unreadNotificationCount(user.id);

  return (
    <SidebarProvider>
      <AppSidebar
        user={{
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: user.avatar,
        }}
        unread={unread}
      />
      <SidebarInset>
        <AreaHeader />
        <div className="flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}

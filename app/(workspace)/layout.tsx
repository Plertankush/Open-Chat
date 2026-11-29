import { Suspense } from "react";
import { Toaster } from "sonner";
import { AppSidebar } from "@/components/chat/app-sidebar";
import { PendingPageCover } from "@/components/shared/pending-page-cover";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { LOCAL_USER } from "@/lib/auth";

/** Pages that live next to the chat and share its sidebar, for example Projects. */
export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<div className="flex h-dvh bg-sidebar" />}>
      <SidebarProvider defaultOpen>
        <AppSidebar user={LOCAL_USER} />
        <SidebarInset>
          <Toaster position="top-center" theme="system" />
          {children}
          <PendingPageCover />
        </SidebarInset>
      </SidebarProvider>
    </Suspense>
  );
}

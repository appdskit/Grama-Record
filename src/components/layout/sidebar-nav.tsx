
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Database, FilePlus, LayoutDashboard, LogOut } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import {
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { useUser, useAuth } from "@/firebase";
import { signOut } from "firebase/auth";
import { Button } from "../ui/button";

export default function SidebarNav() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const { user } = useUser();
  const auth = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  const menuItems = [
    {
      href: "/dashboard",
      label: t("dashboard"),
      icon: LayoutDashboard,
    },
    {
      href: "/register",
      label: t("newRegistration"),
      icon: FilePlus,
    },
    {
      href: "/records",
      label: t("searchRecords"),
      icon: Database,
    },
  ];

  const userRole = user?.email === "aswesumakalmunai@gmail.com" ? "Admin" : "GN Officer";

  return (
    <>
      <SidebarHeader className="p-4">
        <Link href="/dashboard" className="flex items-center gap-2">
           <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-8 w-8 text-primary"
            >
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          <span className="text-lg font-semibold text-sidebar-foreground">Grama Record</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href}
                tooltip={{ children: item.label, side: "right", align: "center" }}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarSeparator />
      <SidebarFooter className="p-4 flex flex-col gap-2 text-sm text-sidebar-foreground/80">
        <div className="flex flex-col">
          <span className="font-semibold">{userRole}</span>
          <span>{user?.email}</span>
        </div>
        <Button variant="ghost" size="sm" className="justify-start -mx-2" onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          <span>{t("logout")}</span>
        </Button>
      </SidebarFooter>
    </>
  );
}

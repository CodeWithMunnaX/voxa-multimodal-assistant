"use client"
import * as React from "react"
import { usePathname, useRouter } from "next/navigation"
import { useAuthStore } from "@/store/authStore"
import { MessageSquare, Mic, GraduationCap, FileText, MonitorPlay, StickyNote, Users, FolderOpen, Settings, LayoutDashboard, Clock, LogOut, ListChecks } from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
} from "@/components/ui/sidebar"

// Menu items.
const items = [
  {
    title: "Dashboard",
    url: "/chat",
    icon: LayoutDashboard,
    isActive: true,
  },
  {
    title: "History",
    url: "/chat/history",
    icon: Clock,
  },
  {
    title: "AI Chat",
    url: "/chat/ai-chat",
    icon: MessageSquare,
  },
  {
    title: "Voice Assistant",
    url: "/chat/voice",
    icon: Mic,
  },
  {
    title: "AI Tutor",
    url: "/chat/tutor",
    icon: GraduationCap,
  },
  {
    title: "Doc Analyzer",
    url: "/chat/docs",
    icon: FileText,
  },
  {
    title: "Presentations",
    url: "/chat/presentations",
    icon: MonitorPlay,
  },
  {
    title: "AI Notes",
    url: "/chat/notes",
    icon: StickyNote,
  },
  {
    title: "Quiz Me",
    url: "/chat/quiz",
    icon: ListChecks,
  },
  {
    title: "Mock Interview",
    url: "/chat/interview",
    icon: Users,
  },
  {
    title: "My Files",
    url: "/chat/files",
    icon: FolderOpen,
  },
  {
    title: "Settings",
    url: "/chat/settings",
    icon: Settings,
  },
]

export function AppSidebar() {
  const pathname = usePathname()
  
  return (
    <Sidebar className="border-r border-border dark:bg-neutral-950 bg-white backdrop-blur-2xl">
      <SidebarHeader className="p-4 border-b border-border">
        <div className="flex items-center gap-2 font-bold text-xl text-foreground">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-[#4F46E5] to-[#4F46E5] flex items-center justify-center text-white">
            <Mic className="h-4 w-4" />
          </div>
          <span>Voxa AI</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const isActive = pathname === item.url || (item.url !== '/chat' && pathname?.startsWith(item.url + '/')) || (item.url === '/chat' && pathname === '/chat')
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton 
                      isActive={isActive} 
                      className={`h-10 rounded-md ${isActive ? 'bg-accent text-accent-foreground font-semibold' : 'text-muted-foreground hover:text-foreground hover:bg-muted'}`}
                      render={
                        <a href={item.url} className="flex items-center gap-3">
                          <item.icon className="h-4 w-4" />
                          <span className="font-medium">{item.title}</span>
                        </a>
                      }
                    />
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-3 border-t border-border">
        <UserCard />
      </SidebarFooter>
    </Sidebar>
  )
}

function UserCard() {
  const { user, logout } = useAuthStore()
  const router = useRouter()
  const name = user?.name || user?.email?.split("@")[0] || "You"
  return (
    <div className="flex items-center gap-3 rounded-md px-2 py-2">
      <div className="h-8 w-8 shrink-0 rounded-full bg-accent text-accent-foreground flex items-center justify-center text-xs font-semibold">
        {name.slice(0, 2).toUpperCase()}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{name}</p>
        <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
      </div>
      <button
        type="button"
        aria-label="Sign out"
        title="Sign out"
        onClick={() => { logout(); router.push("/auth") }}
        className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
      >
        <LogOut className="h-4 w-4" />
      </button>
    </div>
  )
}

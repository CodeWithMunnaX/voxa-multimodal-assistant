"use client"

import React, { useEffect } from "react"
import { useRouter } from "next/navigation"
import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { TopNav } from "@/components/layout/top-nav"
import { useAuthStore } from "@/store/authStore"

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const { isAuthenticated, checkAuth, isLoading } = useAuthStore()

  useEffect(() => {
    checkAuth().then(() => {
      const token = localStorage.getItem('access_token');
      if (!token) {
        router.push('/auth');
      }
    });
  }, [checkAuth, router])

  if (isLoading) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-background relative overflow-hidden">
        {/* Background elements */}
        <div className="absolute inset-0 z-0">
          <div className="absolute w-[500px] h-[500px] rounded-full blur-[120px] top-1/4 left-1/4 bg-[#4F46E5]/10" />
          <div className="absolute w-[600px] h-[600px] rounded-full blur-[150px] bottom-1/4 right-1/4 bg-[#4F46E5]/10" />
        </div>
        
        {/* Loader Content */}
        <div className="z-10 flex flex-col items-center gap-6">
          <div className="relative flex items-center justify-center">
            {/* Outer spinning rings */}
            <div className="absolute h-24 w-24 rounded-full border-t-2 border-r-2 border-[#4F46E5] animate-[spin_2s_linear_infinite]" />
            <div className="absolute h-20 w-20 rounded-full border-b-2 border-l-2 border-[#4F46E5] animate-[spin_1.5s_linear_infinite_reverse]" />
            {/* Center icon */}
            <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-[#4F46E5] to-[#4F46E5] flex items-center justify-center shadow-[0_4px_24px_-8px_rgba(79,70,229,0.45)] animate-pulse">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="flex flex-col flex-1 h-screen overflow-hidden relative">
        <TopNav />
        <div className="flex-1 overflow-y-auto w-full relative z-0">
          {children}
        </div>
      </main>
    </SidebarProvider>
  )
}

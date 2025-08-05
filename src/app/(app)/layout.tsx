'use client';

import { usePathname } from 'next/navigation';
import {
  BookText,
  ClipboardPen,
  Code,
  Users,
  LayoutGrid,
  Lightbulb,
  CheckSquare,
  FileCheck,
  UserPlus,
  LogOut,
} from 'lucide-react';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarTrigger,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { Logo } from '@/components/logo';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';


function AppSidebar() {
  const pathname = usePathname();

  const menuItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutGrid },
    { href: '/whiteboard', label: 'Whiteboard', icon: ClipboardPen },
    { href: '/debugger', label: 'Code Compiler', icon: Code },
    { href: '/quiz-generator', label: 'Quiz Generator', icon: Lightbulb },
    { href: '/story-generator', label: 'Story Generator', icon: BookText },
    { href: '/engagement-monitor', label: 'Engagement Monitor', icon: Users },
    { href: '/quiz-results', label: 'Quiz Results', icon: CheckSquare },
    { href: '/assignment-grader', label: 'Assignment Grader', icon: FileCheck },
    { href: '/students', label: 'Register Student', icon: UserPlus },
  ];

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2 p-2">
          <Logo className="size-8 text-sidebar-primary" />
          <span className="text-lg font-semibold font-headline text-sidebar-foreground">
            Dronacharya AI
          </span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                href={item.href}
                asChild
                isActive={pathname.startsWith(item.href)}
                tooltip={{ children: item.label }}
              >
                <a href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <div className="p-2 space-y-2">
           <div className="p-2 rounded-lg hover:bg-sidebar-accent">
              <div className="flex items-center gap-3">
                  <Avatar className="h-9 w-9">
                     <AvatarFallback>N</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col text-sidebar-foreground">
                     <span className="text-sm font-medium">Guest</span>
                     <span className="text-xs text-muted-foreground">Logout</span>
                  </div>
              </div>
           </div>
          <Button variant="ghost" className="w-full justify-start gap-2 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
            <LogOut />
            <span>Logout</span>
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-14 items-center justify-between border-b bg-background/80 px-4 backdrop-blur-sm sm:px-6 md:justify-end">
          <SidebarTrigger className="md:hidden" />
        </header>
        <main className="flex-1 overflow-y-auto">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}

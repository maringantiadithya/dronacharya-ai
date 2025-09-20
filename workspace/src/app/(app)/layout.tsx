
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
  GraduationCap,
  Presentation,
  Library,
  PlusSquare,
  Info,
  LogOut,
  Mic,
  Smile,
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
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import Link from 'next/link';

const menuItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutGrid },
  { href: '/everyday-english', label: 'Everyday English', icon: Mic },
  { href: '/lessons', label: 'Interactive Lessons', icon: Library },
  { href: '/lesson-creator', label: 'Lesson Creator', icon: PlusSquare },
  { href: '/whiteboard', label: 'AI Whiteboard', icon: ClipboardPen },
  { href: '/debugger', label: 'Code Debugger', icon: Code },
  { href: '/quiz', label: 'Quiz Generator', icon: Lightbulb },
  { href: '/story-generator', label: 'Story Generator', icon: BookText },
  { href: '/personality-development', label: 'Personality Development', icon: Smile },
  { href: '/ppt-generator', label: 'PPT Generator', icon: Presentation },
  { href: '/engagement-monitor', label: 'Engagement Monitor', icon: Users },
  { href: '/quiz-results', label: 'Quiz Results', icon: CheckSquare },
  { href: '/assignment-grader', label: 'Assignment Grader', icon: FileCheck },
  { href: '/students', label: 'Student Portal', icon: GraduationCap },
  { href: '/about', label: 'About', icon: Info },
];

function AppSidebar() {
  const pathname = usePathname();
  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2.5 p-2">
          <Logo className="size-9 text-sidebar-primary" />
          <span className="text-xl font-semibold font-headline text-sidebar-foreground">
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
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <div className="p-2 space-y-2">
           <Link href="/login" className="p-2 block rounded-lg hover:bg-sidebar-border/50">
              <div className="flex items-center gap-3">
                  <Avatar className="h-9 w-9">
                     <AvatarFallback className="bg-primary/20 text-primary font-semibold">T</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col text-sidebar-foreground">
                     <span className="text-sm font-medium">Teacher</span>
                     <span className="text-xs text-sidebar-foreground/70">Logout</span>
                  </div>
                  <LogOut className='ml-auto size-4 text-sidebar-foreground/70' />
              </div>
           </Link>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === '/login') {
    return <>{children}</>;
  }
  
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-14 items-center justify-between border-b bg-background/80 px-4 backdrop-blur-sm sm:justify-end">
          <SidebarTrigger className="md:hidden" />
        </header>
        <main className="flex-1 overflow-y-auto">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}

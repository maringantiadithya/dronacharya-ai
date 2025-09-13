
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
  GraduationCap,
  Presentation,
  Library,
  PlusSquare,
  Info,
  Orbit,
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
import Link from 'next/link';


function AppSidebar() {
  const pathname = usePathname();

  const menuItems = [
    { href: '/dashboard', label: 'Teacher Dashboard', icon: LayoutGrid },
    { href: '/student/dashboard', label: 'Student Portal', icon: GraduationCap },
    { href: '/lessons', label: 'Interactive Lessons', icon: Library },
    { href: '/lesson-creator', label: 'Lesson Creator', icon: PlusSquare },
    { href: '/whiteboard', label: 'Whiteboard', icon: ClipboardPen },
    { href: '/debugger', label: 'Code Compiler', icon: Code },
    { href: '/quiz', label: 'Quiz Generator', icon: Lightbulb },
    { href: '/story-generator', label: 'Story Generator', icon: BookText },
    { href: '/ppt-generator', label: 'PPT Generator', icon: Presentation },
    { href: '/simulations', label: '3D Simulations', icon: Orbit },
    { href: '/engagement-monitor', label: 'Engagement Monitor', icon: Users },
    { href: '/quiz-results', label: 'Quiz Results', icon: CheckSquare },
    { href: '/assignment-grader', label: 'Assignment Grader', icon: FileCheck },
    { href: '/students', label: 'Register Student', icon: UserPlus },
    { href: '/about', label: 'About', icon: Info },
  ];

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2 p-2">
          <Logo className="size-8 text-sidebar-primary" />
          <div className='flex flex-col'>
            <span className="text-lg font-semibold font-headline text-sidebar-foreground leading-tight">
              Dronacharya AI
            </span>
            <span className="text-xs text-sidebar-primary font-medium">AI TEACHER</span>
          </div>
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
           <Link href="/login" className="p-2 rounded-lg hover:bg-sidebar-accent block">
              <div className="flex items-center gap-3">
                  <Avatar className="h-9 w-9">
                     <AvatarFallback>N</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col text-sidebar-foreground">
                     <div className='flex items-center gap-2'>
                        <LogOut className='size-4' />
                        <span className="text-sm font-medium">Logout</span>
                     </div>
                  </div>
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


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
  Building,
  Shield,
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
import { useEffect, useState } from 'react';


function AppSidebar() {
  const pathname = usePathname();
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    setUserRole(localStorage.getItem('userRole'));
  }, []);


  const menuItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutGrid, roles: ['regulator', 'school-admin', 'teacher'] },
    { href: '/schools', label: 'Schools', icon: Building, roles: ['regulator'] },
    { href: '/compliance', label: 'Compliance', icon: Shield, roles: ['regulator', 'school-admin'] },
    { href: '/assessment', label: 'Self Assessment', icon: FileCheck, roles: ['school-admin'] },
    { href: '/teachers', label: 'Teachers', icon: Users, roles: ['school-admin'] },
    { href: '/students', label: 'Students', icon: GraduationCap, roles: ['school-admin', 'teacher'] },
    { href: '/about', label: 'About', icon: Info, roles: ['regulator', 'school-admin', 'teacher'] },
  ];
  
  const visibleMenuItems = menuItems.filter(item => userRole && item.roles.includes(userRole));


  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2 p-2">
          <Logo className="size-8 text-sidebar-primary" />
          <div className='flex flex-col'>
            <span className="text-lg font-semibold font-headline text-sidebar-foreground leading-tight">
              SQAAF Platform
            </span>
             {userRole && <span className="text-xs text-sidebar-primary font-medium uppercase">{userRole}</span>}
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {visibleMenuItems.map((item) => (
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
           <Link href="/login" className="p-2 rounded-lg hover:bg-sidebar-accent block" onClick={() => localStorage.removeItem('userRole')}>
              <div className="flex items-center gap-3">
                  <Avatar className="h-9 w-9">
                     <AvatarFallback>U</AvatarFallback>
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

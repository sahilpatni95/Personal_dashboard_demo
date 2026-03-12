import { LayoutDashboard, Wallet, CreditCard, DollarSign, TrendingUp, Dumbbell, Target, Settings } from 'lucide-react'
import { useLocation, Link } from 'react-router-dom'
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent,
  SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarHeader,
} from '@/components/ui/sidebar'

const navItems = [
  { title: 'Dashboard', icon: LayoutDashboard, path: '/' },
  { title: 'Finance', icon: Wallet, path: '/finance' },
  { title: 'Debt', icon: CreditCard, path: '/debt' },
  { title: 'Salary', icon: DollarSign, path: '/salary' },
  { title: 'Investments', icon: TrendingUp, path: '/investments' },
  { title: 'Exercise', icon: Dumbbell, path: '/exercise' },
  { title: 'Goals', icon: Target, path: '/goals' },
  { title: 'Settings', icon: Settings, path: '/settings' },
]

export function AppSidebar() {
  const location = useLocation()
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="p-4 border-b border-sidebar-border">
        <Link to="/" className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
            <LayoutDashboard className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-lg font-bold">LifeTracker</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton asChild isActive={location.pathname === item.path}>
                    <Link to={item.path}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}

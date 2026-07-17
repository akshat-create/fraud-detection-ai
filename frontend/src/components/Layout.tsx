import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { Activity, BrainCircuit, FileText, LayoutDashboard, LineChart, MessageSquare, Settings, UploadCloud, Sun, Moon, Menu, X } from 'lucide-react'
import { Button } from './ui/button'
import { logout } from '@/store/authSlice'
import { toggleTheme } from '@/store/themeSlice'
import { RootState } from '@/store'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/analytics', label: 'Analytics', icon: LineChart },
  { to: '/transactions', label: 'Transactions', icon: UploadCloud },
  { to: '/chat', label: 'Assistant', icon: MessageSquare },
  { to: '/reports', label: 'Reports', icon: FileText },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function Layout({ children }: { children: React.ReactNode }) {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const themeMode = useSelector((state: RootState) => state.theme.mode)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  const handleToggleTheme = () => {
    dispatch(toggleTheme())
  }

  return (
    <div className="page-shell grid min-h-screen gap-6 lg:grid-cols-[280px_1fr]">
      {/* Mobile Header */}
      <div className="solid-card flex items-center justify-between rounded-2xl p-4 lg:hidden">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg ">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <div className="font-semibold text-foreground">Fraud Sentinel AI</div>
        </Link>
        <button className="p-2 text-foreground" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside
        className={cn(
          "solid-card flex-col justify-between rounded-3xl p-5 lg:flex",
          mobileMenuOpen ? "flex" : "hidden"
        )}
      >
        <div>
          <Link to="/" className="mb-10 hidden items-center gap-3 lg:flex">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg ">
              <BrainCircuit className="h-6 w-6" />
            </div>
            <div>
              <div className="text-lg font-semibold text-foreground">Fraud Sentinel AI</div>
              <div className="text-xs uppercase tracking-[0.25em] text-muted-foreground">GenAI banking copilot</div>
            </div>
          </Link>
          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition font-medium ${
                      isActive
                        ? 'bg-primary text-primary-foreground shadow-md hover:opacity-90'
                        : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              )
            })}
          </nav>
        </div>
        
        <div className="mt-8 flex flex-col gap-3">
          <Button variant="ghost" className="w-full justify-start gap-2 bg-background/50 border border-border" onClick={handleToggleTheme}>
            {themeMode === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            {themeMode === 'light' ? 'Dark Mode' : 'Light Mode'}
          </Button>
          <Button variant="secondary" className="w-full justify-start gap-2 bg-muted/30 hover:bg-muted/60 text-foreground" onClick={handleLogout}>
            <Activity className="h-4 w-4" />
            Sign out
          </Button>
        </div>
      </aside>
      
      {/* Main Content Area */}
      <main className={cn("min-w-0 flex flex-col gap-6", mobileMenuOpen && "hidden lg:flex")}>
        {children}
      </main>
    </div>
  )
}

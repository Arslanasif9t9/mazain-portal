import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutDashboard, Users, ClipboardList, Fingerprint, MonitorSmartphone, Info, ChevronLeft, ChevronRight, LogOut, LogIn, Code2, Wallet, Shield } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useCan, TabKey } from '@/hooks/usePermissions';

const allNavItems: { to: string; icon: any; label: string; public?: boolean; tab?: TabKey; masterOnly?: boolean }[] = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', public: true },
  { to: '/students', icon: Users, label: 'Students', tab: 'students' },
  { to: '/attendance', icon: ClipboardList, label: 'Attendance', tab: 'attendance' },
  { to: '/enrollment', icon: Fingerprint, label: 'Enrollment', tab: 'enrollment' },
  { to: '/fees', icon: Wallet, label: 'Fee Management', tab: 'fees' },
  { to: '/devices', icon: MonitorSmartphone, label: 'Devices', tab: 'devices' },
  { to: '/admin', icon: Shield, label: 'Admin Management', masterOnly: true },
  { to: '/about', icon: Info, label: 'About', tab: 'about' },
];

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { isAnyRole, isMaster, logout, user, role } = useAuth();
  const can = useCan();
  const navigate = useNavigate();

  const navItems = allNavItems.filter(item => {
    if (item.public) return true;
    if (!isAnyRole) return false;
    if (item.masterOnly) return isMaster;
    if (item.tab) return can(item.tab, 'read');
    return true;
  });

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 260 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="fixed left-0 top-0 h-screen z-40 flex flex-col border-r border-border bg-sidebar"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-border">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'var(--gradient-primary)' }}>
          <Fingerprint className="w-6 h-6 text-primary-foreground" />
        </div>
        {!collapsed && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="overflow-hidden">
            <h1 className="text-sm font-bold text-foreground leading-tight">Mazain Solution</h1>
            <p className="text-[10px] text-muted-foreground flex items-center gap-1">
              <Code2 className="w-2.5 h-2.5" />
              Developed by Arslan Ahmad
            </p>
          </motion.div>
        )}
      </div>

      {/* User info */}
      {user && !collapsed && (
        <div className="px-4 py-3 border-b border-border">
          <p className="text-xs font-medium text-foreground truncate">{user.email}</p>
          {role && (
            <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary/10 text-primary">
              {role}
            </span>
          )}
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.to;
          return (
            <NavLink key={item.to} to={item.to} className="block">
              <motion.div
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.97 }}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors duration-200 ${
                  isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                }`}
              >
                <item.icon className="w-5 h-5 shrink-0" />
                {!collapsed && <span className="text-sm font-medium">{item.label}</span>}
                {isActive && (
                  <motion.div layoutId="activeIndicator" className="absolute left-0 w-[3px] h-6 rounded-r-full bg-primary" />
                )}
              </motion.div>
            </NavLink>
          );
        })}
      </nav>

      {/* Auth button */}
      <div className="px-2 pb-2">
        {user ? (
          <button onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg w-full text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors">
            <LogOut className="w-5 h-5 shrink-0" />
            {!collapsed && <span className="text-sm font-medium">Logout</span>}
          </button>
        ) : (
          <NavLink to="/login" className="block">
            <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors">
              <LogIn className="w-5 h-5 shrink-0" />
              {!collapsed && <span className="text-sm font-medium">Admin Login</span>}
            </div>
          </NavLink>
        )}
      </div>

      {/* Collapse toggle */}
      <button onClick={() => setCollapsed(!collapsed)}
        className="flex items-center justify-center py-3 border-t border-border text-muted-foreground hover:text-foreground transition-colors">
        {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>
    </motion.aside>
  );
};

export default Sidebar;

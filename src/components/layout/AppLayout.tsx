import { Outlet, useLocation, Navigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Footer from './Footer';
import { useAuth } from '@/contexts/AuthContext';
import { useAttendancePolling } from '@/hooks/useAttendancePolling';

// Pages that strictly require ANY logged-in role
const requiresLoginPaths = ['/admin'];

const AppLayout = () => {
  const { isAnyRole, loading } = useAuth();
  const location = useLocation();

  // Poll attendance API ALWAYS — no login required for scanning
  useAttendancePolling(true);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  // Redirect non-logged-in from strictly admin pages
  if (!isAnyRole && requiresLoginPaths.includes(location.pathname)) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 ml-[260px] p-6 lg:p-8 max-w-[1400px]">
        <Outlet />
        <Footer />
      </main>
    </div>
  );
};

export default AppLayout;

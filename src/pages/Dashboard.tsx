import Header from '@/components/layout/Header';
import StatCard from '@/components/dashboard/StatCard';
import AttendanceChart from '@/components/dashboard/AttendanceChart';
import DepartmentChart from '@/components/dashboard/DepartmentChart';
import RecentActivity from '@/components/dashboard/RecentActivity';
import FingerprintScanner from '@/components/dashboard/FingerprintScanner';
import FeeOverviewChart from '@/components/dashboard/FeeOverviewChart';
import { Users, CheckCircle2, Clock, TrendingUp } from 'lucide-react';
import { useStudents } from '@/hooks/useStudents';
import { useAttendance } from '@/hooks/useAttendance';

const Dashboard = () => {
  const { data: students = [] } = useStudents();
  const { data: attendance = [] } = useAttendance();

  const today = new Date().toISOString().split('T')[0];
  const todayRecords = attendance.filter(r => r.timestamp.startsWith(today));
  const totalStudents = students.length;
  const todayPresent = todayRecords.filter(r => r.status === 'present').length;
  const todayLate = todayRecords.filter(r => r.status === 'late').length;
  const percentage = totalStudents > 0 ? Math.round(((todayPresent + todayLate) / totalStudents) * 100) : 0;

  return (
    <div>
      <Header title="Dashboard" subtitle="Welcome back — here's today's overview" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total Students" value={totalStudents} icon={Users} gradient="var(--gradient-primary)" delay={0} trend={{ value: 12, positive: true }} />
        <StatCard title="Today Present" value={todayPresent} icon={CheckCircle2} gradient="linear-gradient(135deg, hsl(152,70%,50%), hsl(168,80%,48%))" delay={1} trend={{ value: 5, positive: true }} />
        <StatCard title="Today Late" value={todayLate} icon={Clock} gradient="linear-gradient(135deg, hsl(38,92%,55%), hsl(25,95%,53%))" delay={2} />
        <StatCard title="Attendance" value={percentage} suffix="%" icon={TrendingUp} gradient="var(--gradient-accent)" delay={3} trend={{ value: 3, positive: true }} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2">
          <AttendanceChart />
        </div>
        <FingerprintScanner />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <FeeOverviewChart />
        </div>
        <div className="lg:col-span-1">
          <RecentActivity />
        </div>
        <DepartmentChart />
      </div>
    </div>
  );
};

export default Dashboard;

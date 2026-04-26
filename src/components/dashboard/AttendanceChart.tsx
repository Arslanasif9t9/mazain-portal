import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useAttendance } from '@/hooks/useAttendance';
import { motion } from 'framer-motion';
import { useMemo } from 'react';

const AttendanceChart = () => {
  const { data: attendance = [] } = useAttendance();

  const weeklyData = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const now = new Date();
    const result = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now); d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayRecords = attendance.filter(r => r.timestamp.startsWith(dateStr));
      result.push({
        day: days[d.getDay()],
        present: dayRecords.filter(r => r.status === 'present').length,
        late: dayRecords.filter(r => r.status === 'late').length,
        absent: dayRecords.filter(r => r.status === 'absent').length,
      });
    }
    return result;
  }, [attendance]);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-6">
      <h3 className="text-lg font-semibold text-foreground mb-1">Weekly Overview</h3>
      <p className="text-xs text-muted-foreground mb-6">Last 7 days attendance</p>
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={weeklyData} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="day" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px', color: 'hsl(var(--foreground))' }} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="present" fill="hsl(168, 80%, 48%)" radius={[6, 6, 0, 0]} name="Present" />
            <Bar dataKey="late" fill="hsl(38, 92%, 55%)" radius={[6, 6, 0, 0]} name="Late" />
            <Bar dataKey="absent" fill="hsl(0, 72%, 55%)" radius={[6, 6, 0, 0]} name="Absent" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
};

export default AttendanceChart;

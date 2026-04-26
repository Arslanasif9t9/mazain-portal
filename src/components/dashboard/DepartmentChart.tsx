import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { useStudents } from '@/hooks/useStudents';
import { motion } from 'framer-motion';
import { useMemo } from 'react';

const COLORS = ['hsl(168, 80%, 48%)', 'hsl(250, 70%, 60%)', 'hsl(280, 70%, 55%)', 'hsl(38, 92%, 55%)', 'hsl(0, 72%, 55%)'];

const DepartmentChart = () => {
  const { data: students = [] } = useStudents();

  const departmentData = useMemo(() => {
    const map: Record<string, number> = {};
    students.forEach(s => { map[s.department] = (map[s.department] || 0) + 1; });
    return Object.entries(map).map(([name, value], i) => ({ name, value, fill: COLORS[i % COLORS.length] }));
  }, [students]);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-6">
      <h3 className="text-lg font-semibold text-foreground mb-1">Department Distribution</h3>
      <p className="text-xs text-muted-foreground mb-4">Students per department</p>
      <div className="h-[200px]">
        {departmentData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart><Pie data={departmentData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
              {departmentData.map((entry, index) => <Cell key={index} fill={entry.fill} />)}
            </Pie><Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px', color: 'hsl(var(--foreground))' }} /></PieChart>
          </ResponsiveContainer>
        ) : <div className="h-full flex items-center justify-center text-muted-foreground text-sm">No students yet</div>}
      </div>
      <div className="space-y-2 mt-2">
        {departmentData.map((d) => (
          <div key={d.name} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: d.fill }} />
              <span className="text-muted-foreground">{d.name}</span>
            </div>
            <span className="font-semibold text-foreground">{d.value}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

export default DepartmentChart;

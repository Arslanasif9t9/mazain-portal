import { motion } from 'framer-motion';
import { CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { useAttendance } from '@/hooks/useAttendance';

const statusConfig = {
  present: { icon: CheckCircle2, color: 'text-success', bg: 'bg-success/10', label: 'Present' },
  late: { icon: Clock, color: 'text-warning', bg: 'bg-warning/10', label: 'Late' },
  absent: { icon: AlertCircle, color: 'text-destructive', bg: 'bg-destructive/10', label: 'Absent' },
};

const RecentActivity = () => {
  const { data: records = [] } = useAttendance();
  const recentRecords = records.slice(0, 6);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="glass-card p-6">
      <h3 className="text-lg font-semibold text-foreground mb-1">Recent Activity</h3>
      <p className="text-xs text-muted-foreground mb-4">Latest attendance records</p>
      <div className="space-y-3">
        {recentRecords.map((record, i) => {
          const config = statusConfig[record.status as keyof typeof statusConfig] || statusConfig.present;
          const Icon = config.icon;
          const student = (record as any).students;
          const time = new Date(record.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
          return (
            <motion.div key={record.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 * i }}
              className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
              <div className={`p-2 rounded-lg ${config.bg}`}><Icon className={`w-4 h-4 ${config.color}`} /></div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{student?.name || 'Unknown'}</p>
                <p className="text-xs text-muted-foreground">{student?.roll_no} • {student?.department}</p>
              </div>
              <div className="text-right">
                <span className={`text-xs font-medium ${config.color}`}>{config.label}</span>
                <p className="text-[10px] text-muted-foreground">{time}</p>
              </div>
            </motion.div>
          );
        })}
        {recentRecords.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No attendance records yet</p>}
      </div>
    </motion.div>
  );
};

export default RecentActivity;

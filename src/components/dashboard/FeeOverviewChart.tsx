import { motion } from 'framer-motion';
import { getFees } from '@/lib/storage';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const COLORS = ['hsl(152, 70%, 45%)', 'hsl(0, 70%, 55%)', 'hsl(38, 90%, 55%)'];

const FeeOverviewChart = () => {
  const fees = getFees();
  const currentMonth = new Date().toISOString().slice(0, 7);
  const monthFees = fees.filter(f => f.month === currentMonth);

  const data = [
    { name: 'Paid', value: monthFees.filter(f => f.status === 'paid').length },
    { name: 'Unpaid', value: monthFees.filter(f => f.status === 'unpaid').length },
    { name: 'Partial', value: monthFees.filter(f => f.status === 'partial').length },
  ].filter(d => d.value > 0);

  const totalCollected = monthFees.reduce((s, f) => s + f.paidAmount, 0);
  const totalExpected = monthFees.reduce((s, f) => s + f.feeAmount, 0);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-foreground">Fee Collection</h3>
        <span className="text-xs text-muted-foreground">{new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}</span>
      </div>
      {data.length > 0 ? (
        <>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={data} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={5} dataKey="value">
                {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-3 text-center">
            <p className="text-lg font-bold text-foreground">Rs {totalCollected.toLocaleString()} <span className="text-sm text-muted-foreground font-normal">/ {totalExpected.toLocaleString()}</span></p>
          </div>
        </>
      ) : (
        <div className="h-[200px] flex items-center justify-center text-muted-foreground text-sm">No fee data this month</div>
      )}
    </motion.div>
  );
};

export default FeeOverviewChart;

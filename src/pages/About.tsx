import Header from '@/components/layout/Header';
import { motion } from 'framer-motion';
import { Fingerprint, Heart, Code2, Shield, Zap, Users } from 'lucide-react';

const About = () => {
  return (
    <div>
      <Header title="About" subtitle="About this system and its creators" />

      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-8 mb-8 text-center relative overflow-hidden"
      >
        <div className="absolute inset-0 opacity-30" style={{ background: 'var(--gradient-glow)' }} />
        <div className="relative z-10">
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
            className="w-20 h-20 rounded-2xl mx-auto mb-6 flex items-center justify-center"
            style={{ background: 'var(--gradient-primary)' }}
          >
            <Fingerprint className="w-10 h-10 text-primary-foreground" />
          </motion.div>
          <h2 className="text-3xl font-bold gradient-text mb-2">Mazain Solution</h2>
          <p className="text-lg text-muted-foreground mb-1">Premium Biometric Attendance System</p>
          <p className="text-sm text-muted-foreground">Real-time fingerprint-based attendance management</p>
        </div>
      </motion.div>

      {/* Team */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="glass-card-hover p-6">
          <div className="w-14 h-14 rounded-xl mb-4 flex items-center justify-center" style={{ background: 'var(--gradient-accent)' }}>
            <Users className="w-7 h-7 text-primary-foreground" />
          </div>
          <p className="text-xs text-primary font-semibold uppercase tracking-wider mb-1">Chief Executive Officer</p>
          <h3 className="text-xl font-bold text-foreground mb-2">Zain-ul-Hassan</h3>
          <p className="text-sm text-muted-foreground">Visionary leader driving innovation at Mazain Solution, committed to delivering cutting-edge biometric solutions.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="glass-card-hover p-6">
          <div className="w-14 h-14 rounded-xl mb-4 flex items-center justify-center" style={{ background: 'var(--gradient-primary)' }}>
            <Code2 className="w-7 h-7 text-primary-foreground" />
          </div>
          <p className="text-xs text-primary font-semibold uppercase tracking-wider mb-1">Senior Web Designer & Developer</p>
          <h3 className="text-xl font-bold text-foreground mb-2">Arslan Ahmad</h3>
          <p className="text-sm text-muted-foreground">Created & developed this entire biometric attendance system — from UI/UX design to full-stack implementation.</p>
        </motion.div>
      </div>

      {/* Features */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-8">
        <h3 className="text-lg font-semibold text-foreground mb-6">System Highlights</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            { icon: Fingerprint, title: 'Real Biometric', desc: 'USB fingerprint scanner integration with Python service' },
            { icon: Shield, title: 'Secure', desc: 'Encrypted fingerprint templates with secure API communication' },
            { icon: Zap, title: 'Real-Time', desc: 'Instant attendance marking with live dashboard updates' },
          ].map((f, i) => (
            <div key={i} className="text-center">
              <div className="w-12 h-12 rounded-xl mx-auto mb-3 flex items-center justify-center bg-primary/10">
                <f.icon className="w-6 h-6 text-primary" />
              </div>
              <h4 className="text-sm font-semibold text-foreground mb-1">{f.title}</h4>
              <p className="text-xs text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Credits */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="text-center mt-8 text-sm text-muted-foreground">
        <p className="flex items-center justify-center gap-1">
          Created & Developed with <Heart className="w-3.5 h-3.5 text-destructive fill-destructive" /> by <span className="font-semibold text-foreground">Arslan Ahmad</span>
        </p>
        <p className="mt-1">© {new Date().getFullYear()} Mazain Solution — All Rights Reserved</p>
      </motion.div>
    </div>
  );
};

export default About;

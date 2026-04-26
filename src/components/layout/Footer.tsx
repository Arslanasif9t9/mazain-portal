import { Fingerprint, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="mt-12 py-6 border-t border-border">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <Fingerprint className="w-4 h-4 text-primary" />
          <span className="font-semibold text-foreground">Mazain Solution</span>
          <span>— Biometric Attendance System</span>
        </div>
        <div className="flex items-center gap-1">
          Created & Developed with <Heart className="w-3 h-3 text-destructive fill-destructive" /> by
          <span className="font-semibold text-foreground ml-1">Arslan Ahmad</span>
        </div>
        <div>
          CEO: <span className="font-semibold text-foreground">Zain-ul-Hassan</span>
          <span className="mx-2">|</span>
          © {new Date().getFullYear()} All Rights Reserved
        </div>
      </div>
    </footer>
  );
};

export default Footer;

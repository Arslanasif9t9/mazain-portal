export interface Student {
  id: string;
  name: string;
  rollNo: string;
  department: string;
  course: string;
  fingerprintId: string | null;
  enrolledAt: string;
  avatar?: string;
  feePerMonth: number;
  courseDurationMonths: number;
  registrationFee: number;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  rollNo: string;
  department: string;
  timestamp: string;
  status: 'present' | 'late' | 'absent';
  deviceId: string;
}

export interface Device {
  id: string;
  deviceName: string;
  status: 'connected' | 'disconnected';
  lastSeen: string;
}

export const mockStudents: Student[] = [
  { id: '1', name: 'Ahmed Khan', rollNo: 'CS-2024-001', department: 'Computer Science', course: 'BS Computer Science', fingerprintId: 'FP_A1B2C3', enrolledAt: '2024-09-01', feePerMonth: 15000, courseDurationMonths: 48, registrationFee: 5000 },
  { id: '2', name: 'Sara Ali', rollNo: 'CS-2024-002', department: 'Computer Science', course: 'BS Computer Science', fingerprintId: 'FP_D4E5F6', enrolledAt: '2024-09-01', feePerMonth: 15000, courseDurationMonths: 48, registrationFee: 5000 },
  { id: '3', name: 'Muhammad Usman', rollNo: 'EE-2024-001', department: 'Electrical Engineering', course: 'BS Electrical Engineering', fingerprintId: 'FP_G7H8I9', enrolledAt: '2024-09-02', feePerMonth: 18000, courseDurationMonths: 48, registrationFee: 6000 },
  { id: '4', name: 'Fatima Zahra', rollNo: 'BBA-2024-001', department: 'Business Administration', course: 'BBA', fingerprintId: 'FP_J1K2L3', enrolledAt: '2024-09-03', feePerMonth: 12000, courseDurationMonths: 48, registrationFee: 4000 },
  { id: '5', name: 'Bilal Hussain', rollNo: 'CS-2024-003', department: 'Computer Science', course: 'BS Computer Science', fingerprintId: null, enrolledAt: '2024-09-05', feePerMonth: 15000, courseDurationMonths: 48, registrationFee: 5000 },
  { id: '6', name: 'Ayesha Siddiqui', rollNo: 'EE-2024-002', department: 'Electrical Engineering', course: 'BS Electrical Engineering', fingerprintId: 'FP_M4N5O6', enrolledAt: '2024-09-05', feePerMonth: 18000, courseDurationMonths: 48, registrationFee: 6000 },
  { id: '7', name: 'Hassan Raza', rollNo: 'BBA-2024-002', department: 'Business Administration', course: 'BBA', fingerprintId: 'FP_P7Q8R9', enrolledAt: '2024-09-06', feePerMonth: 12000, courseDurationMonths: 48, registrationFee: 4000 },
  { id: '8', name: 'Zainab Malik', rollNo: 'CS-2024-004', department: 'Computer Science', course: 'BS Computer Science', fingerprintId: 'FP_S1T2U3', enrolledAt: '2024-09-07', feePerMonth: 15000, courseDurationMonths: 48, registrationFee: 5000 },
];

export const mockAttendance: AttendanceRecord[] = [
  { id: '1', studentId: '1', studentName: 'Ahmed Khan', rollNo: 'CS-2024-001', department: 'Computer Science', timestamp: '2026-03-29T08:15:00', status: 'present', deviceId: 'DEVICE_01' },
  { id: '2', studentId: '2', studentName: 'Sara Ali', rollNo: 'CS-2024-002', department: 'Computer Science', timestamp: '2026-03-29T08:18:00', status: 'present', deviceId: 'DEVICE_01' },
  { id: '3', studentId: '3', studentName: 'Muhammad Usman', rollNo: 'EE-2024-001', department: 'Electrical Engineering', timestamp: '2026-03-29T08:45:00', status: 'late', deviceId: 'DEVICE_01' },
  { id: '4', studentId: '4', studentName: 'Fatima Zahra', rollNo: 'BBA-2024-001', department: 'Business Administration', timestamp: '2026-03-29T08:10:00', status: 'present', deviceId: 'DEVICE_02' },
  { id: '5', studentId: '6', studentName: 'Ayesha Siddiqui', rollNo: 'EE-2024-002', department: 'Electrical Engineering', timestamp: '2026-03-29T08:22:00', status: 'present', deviceId: 'DEVICE_01' },
  { id: '6', studentId: '7', studentName: 'Hassan Raza', rollNo: 'BBA-2024-002', department: 'Business Administration', timestamp: '2026-03-29T09:05:00', status: 'late', deviceId: 'DEVICE_02' },
  { id: '7', studentId: '8', studentName: 'Zainab Malik', rollNo: 'CS-2024-004', department: 'Computer Science', timestamp: '2026-03-29T08:12:00', status: 'present', deviceId: 'DEVICE_01' },
  { id: '8', studentId: '1', studentName: 'Ahmed Khan', rollNo: 'CS-2024-001', department: 'Computer Science', timestamp: '2026-03-28T08:20:00', status: 'present', deviceId: 'DEVICE_01' },
  { id: '9', studentId: '2', studentName: 'Sara Ali', rollNo: 'CS-2024-002', department: 'Computer Science', timestamp: '2026-03-28T08:25:00', status: 'present', deviceId: 'DEVICE_01' },
  { id: '10', studentId: '3', studentName: 'Muhammad Usman', rollNo: 'EE-2024-001', department: 'Electrical Engineering', timestamp: '2026-03-28T08:30:00', status: 'present', deviceId: 'DEVICE_01' },
];

export const mockDevices: Device[] = [
  { id: 'DEVICE_01', deviceName: 'Main Entrance Scanner', status: 'connected', lastSeen: '2026-03-29T09:10:00' },
  { id: 'DEVICE_02', deviceName: 'Lab Building Scanner', status: 'connected', lastSeen: '2026-03-29T09:05:00' },
  { id: 'DEVICE_03', deviceName: 'Library Scanner', status: 'disconnected', lastSeen: '2026-03-28T17:00:00' },
];

export const weeklyData = [
  { day: 'Mon', present: 42, absent: 8, late: 5 },
  { day: 'Tue', present: 45, absent: 5, late: 3 },
  { day: 'Wed', present: 40, absent: 10, late: 6 },
  { day: 'Thu', present: 48, absent: 2, late: 4 },
  { day: 'Fri', present: 38, absent: 12, late: 7 },
  { day: 'Sat', present: 35, absent: 15, late: 2 },
];

export const departmentData = [
  { name: 'Computer Science', value: 45, fill: 'hsl(168, 80%, 48%)' },
  { name: 'Electrical Eng.', value: 30, fill: 'hsl(250, 70%, 60%)' },
  { name: 'Business Admin.', value: 25, fill: 'hsl(280, 70%, 55%)' },
];

// Fee types
export interface FeeRecord {
  id: string;
  studentId: string;
  studentName: string;
  rollNo: string;
  department: string;
  month: string; // YYYY-MM
  feeAmount: number;
  paidAmount: number;
  status: 'paid' | 'unpaid' | 'partial';
  paidDate: string | null;
  note: string;
}

export const mockFees: FeeRecord[] = [
  { id: '1', studentId: '1', studentName: 'Ahmed Khan', rollNo: 'CS-2024-001', department: 'Computer Science', month: '2026-04', feeAmount: 15000, paidAmount: 15000, status: 'paid', paidDate: '2026-04-05', note: '' },
  { id: '2', studentId: '2', studentName: 'Sara Ali', rollNo: 'CS-2024-002', department: 'Computer Science', month: '2026-04', feeAmount: 15000, paidAmount: 0, status: 'unpaid', paidDate: null, note: '' },
  { id: '3', studentId: '3', studentName: 'Muhammad Usman', rollNo: 'EE-2024-001', department: 'Electrical Engineering', month: '2026-04', feeAmount: 18000, paidAmount: 18000, status: 'paid', paidDate: '2026-04-02', note: '' },
  { id: '4', studentId: '4', studentName: 'Fatima Zahra', rollNo: 'BBA-2024-001', department: 'Business Administration', month: '2026-04', feeAmount: 12000, paidAmount: 6000, status: 'partial', paidDate: '2026-04-08', note: 'Half paid' },
  { id: '5', studentId: '6', studentName: 'Ayesha Siddiqui', rollNo: 'EE-2024-002', department: 'Electrical Engineering', month: '2026-04', feeAmount: 18000, paidAmount: 0, status: 'unpaid', paidDate: null, note: '' },
  { id: '6', studentId: '7', studentName: 'Hassan Raza', rollNo: 'BBA-2024-002', department: 'Business Administration', month: '2026-04', feeAmount: 12000, paidAmount: 12000, status: 'paid', paidDate: '2026-04-01', note: '' },
  { id: '7', studentId: '8', studentName: 'Zainab Malik', rollNo: 'CS-2024-004', department: 'Computer Science', month: '2026-04', feeAmount: 15000, paidAmount: 0, status: 'unpaid', paidDate: null, note: '' },
  { id: '8', studentId: '5', studentName: 'Bilal Hussain', rollNo: 'CS-2024-003', department: 'Computer Science', month: '2026-04', feeAmount: 15000, paidAmount: 15000, status: 'paid', paidDate: '2026-04-03', note: '' },
  { id: '9', studentId: '1', studentName: 'Ahmed Khan', rollNo: 'CS-2024-001', department: 'Computer Science', month: '2026-03', feeAmount: 15000, paidAmount: 15000, status: 'paid', paidDate: '2026-03-04', note: '' },
  { id: '10', studentId: '2', studentName: 'Sara Ali', rollNo: 'CS-2024-002', department: 'Computer Science', month: '2026-03', feeAmount: 15000, paidAmount: 15000, status: 'paid', paidDate: '2026-03-10', note: '' },
];

import { Student, AttendanceRecord, Device, FeeRecord, mockStudents, mockAttendance, mockDevices, mockFees } from './mock-data';

const KEYS = {
  students: 'mazain_students',
  attendance: 'mazain_attendance',
  devices: 'mazain_devices',
  fees: 'mazain_fees',
  admin: 'mazain_admin',
  theme: 'mazain_theme',
};

function get<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function set<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

// Initialize with mock data if empty
export function initData() {
  if (!localStorage.getItem(KEYS.students)) set(KEYS.students, mockStudents);
  if (!localStorage.getItem(KEYS.attendance)) set(KEYS.attendance, mockAttendance);
  if (!localStorage.getItem(KEYS.devices)) set(KEYS.devices, mockDevices);
  if (!localStorage.getItem(KEYS.fees)) set(KEYS.fees, mockFees);
  // Default admin credentials
  if (!localStorage.getItem(KEYS.admin)) {
    set(KEYS.admin, { username: 'admin', password: 'admin123' });
  }
}

// Students
export const getStudents = (): Student[] => get(KEYS.students, mockStudents);
export const setStudents = (data: Student[]) => set(KEYS.students, data);
export const addStudent = (s: Omit<Student, 'id'>) => {
  const all = getStudents();
  const newStudent = { ...s, id: Date.now().toString() };
  all.push(newStudent);
  setStudents(all);
  // Auto-create fee record for current month
  const currentMonth = new Date().toISOString().slice(0, 7);
  const fees = getFees();
  const exists = fees.find(f => f.studentId === newStudent.id && f.month === currentMonth);
  if (!exists) {
    addFee({
      studentId: newStudent.id,
      studentName: newStudent.name,
      rollNo: newStudent.rollNo,
      department: newStudent.department,
      month: currentMonth,
      feeAmount: newStudent.feePerMonth,
      paidAmount: 0,
      status: 'unpaid',
      paidDate: null,
      note: '',
    });
  }
  return newStudent;
};
export const updateStudent = (id: string, data: Partial<Student>) => {
  const all = getStudents().map(s => s.id === id ? { ...s, ...data } : s);
  setStudents(all);
};
export const deleteStudent = (id: string) => {
  setStudents(getStudents().filter(s => s.id !== id));
};

// Attendance
export const getAttendance = (): AttendanceRecord[] => get(KEYS.attendance, mockAttendance);
export const setAttendance = (data: AttendanceRecord[]) => set(KEYS.attendance, data);
export const addAttendance = (r: Omit<AttendanceRecord, 'id'>) => {
  const all = getAttendance();
  all.push({ ...r, id: Date.now().toString() });
  setAttendance(all);
};
export const deleteAttendance = (id: string) => {
  setAttendance(getAttendance().filter(r => r.id !== id));
};

// Devices
export const getDevices = (): Device[] => get(KEYS.devices, mockDevices);
export const setDevicesData = (data: Device[]) => set(KEYS.devices, data);
export const addDevice = (d: Omit<Device, 'id'>) => {
  const all = getDevices();
  all.push({ ...d, id: 'DEVICE_' + String(all.length + 1).padStart(2, '0') });
  setDevicesData(all);
};
export const deleteDevice = (id: string) => {
  setDevicesData(getDevices().filter(d => d.id !== id));
};

// Auth
export const getAdminCredentials = () => get(KEYS.admin, { username: 'admin', password: 'admin123' });
export const setAdminCredentials = (creds: { username: string; password: string }) => set(KEYS.admin, creds);
export const isLoggedIn = () => sessionStorage.getItem('mazain_logged_in') === 'true';
export const login = (username: string, password: string): boolean => {
  const creds = getAdminCredentials();
  if (username === creds.username && password === creds.password) {
    sessionStorage.setItem('mazain_logged_in', 'true');
    return true;
  }
  return false;
};
export const logout = () => sessionStorage.removeItem('mazain_logged_in');

// Fees
export const getFees = (): FeeRecord[] => get(KEYS.fees, mockFees);
export const setFees = (data: FeeRecord[]) => set(KEYS.fees, data);
export const addFee = (f: Omit<FeeRecord, 'id'>) => {
  const all = getFees();
  all.push({ ...f, id: Date.now().toString() });
  setFees(all);
};
export const updateFee = (id: string, data: Partial<FeeRecord>) => {
  const all = getFees().map(f => f.id === id ? { ...f, ...data } : f);
  setFees(all);
};
export const deleteFee = (id: string) => {
  setFees(getFees().filter(f => f.id !== id));
};

// Theme
export const getTheme = (): 'dark' | 'light' => get(KEYS.theme, 'light') as 'dark' | 'light';
export const setTheme = (theme: 'dark' | 'light') => set(KEYS.theme, theme);

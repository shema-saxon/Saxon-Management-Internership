// Student Internship Recording System - Type Definitions

export interface Student {
  id: string;
  fullName: string;
  phoneNumber: string;
  dateOfBirth: string;
  location: string;
  companyName: string;
  email: string;
  school: string;
  level: 'Level 4' | 'Level 5';
  shift: 'morning' | 'afternoon';
  shiftTime: '08:00-11:00' | '11:00-14:00';
  startDate: string;
  username: string;
  password: string;
  amountPaid: number;
  paymentStatus: 'paid' | 'not_paid' | 'partial';
  paymentDate: string | null;
  registrationDate: string;
  isActive: boolean;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string;
  checkIn: string;
  checkOut: string | null;
  shift: 'morning' | 'afternoon';
  status: 'present' | 'late' | 'absent';
  notes: string;
}

export interface PaymentRecord {
  id: string;
  studentId: string;
  amount: number;
  paymentDate: string;
  paymentMethod: 'cash' | 'bank_transfer' | 'check';
  notes: string;
}

export interface User {
  id: string;
  username: string;
  password: string;
  role: 'admin' | 'student';
  studentId?: string;
}

export interface DashboardStats {
  totalStudents: number;
  morningShiftStudents: number;
  afternoonShiftStudents: number;
  totalPayments: number;
  pendingPayments: number;
  todayAttendance: number;
  totalAttendanceRecords: number;
}

export interface ShiftInfo {
  id: 'morning' | 'afternoon';
  name: string;
  time: string;
  icon: string;
}

export const SHIFTS: ShiftInfo[] = [
  { id: 'morning', name: 'Morning Shift', time: '08:00 - 11:00', icon: 'sun' },
  { id: 'afternoon', name: 'Afternoon Shift', time: '11:00 - 14:00', icon: 'sunset' }
];

// Data Store Service - Manages all data using localStorage
import type { Student, AttendanceRecord, PaymentRecord, User, DashboardStats } from '@/types';

const STORAGE_KEYS = {
  students: 'saxon_students',
  attendance: 'saxon_attendance',
  payments: 'saxon_payments',
  users: 'saxon_users',
  currentUser: 'saxon_current_user',
  adminCreated: 'saxon_admin_created'
};

// Initialize default admin account
export const initializeAdmin = (): void => {
  const adminCreated = localStorage.getItem(STORAGE_KEYS.adminCreated);
  if (!adminCreated) {
    const adminUser: User = {
      id: 'admin-001',
      username: 'admin',
      password: 'admin123',
      role: 'admin'
    };
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify([adminUser]));
    localStorage.setItem(STORAGE_KEYS.adminCreated, 'true');
  }
};

// User Authentication
export const loginUser = (username: string, password: string): User | null => {
  const users = getUsers();
  const user = users.find(u => u.username === username && u.password === password);
  if (user) {
    localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(user));
    return user;
  }
  return null;
};

export const logoutUser = (): void => {
  localStorage.removeItem(STORAGE_KEYS.currentUser);
};

export const getCurrentUser = (): User | null => {
  const userStr = localStorage.getItem(STORAGE_KEYS.currentUser);
  return userStr ? JSON.parse(userStr) : null;
};

export const getUsers = (): User[] => {
  const usersStr = localStorage.getItem(STORAGE_KEYS.users);
  return usersStr ? JSON.parse(usersStr) : [];
};

export const saveUser = (user: User): void => {
  const users = getUsers();
  const existingIndex = users.findIndex(u => u.id === user.id);
  if (existingIndex >= 0) {
    users[existingIndex] = user;
  } else {
    users.push(user);
  }
  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
};

// Student Management
export const getStudents = (): Student[] => {
  const studentsStr = localStorage.getItem(STORAGE_KEYS.students);
  return studentsStr ? JSON.parse(studentsStr) : [];
};

export const saveStudent = (student: Student): void => {
  const students = getStudents();
  const existingIndex = students.findIndex(s => s.id === student.id);
  if (existingIndex >= 0) {
    students[existingIndex] = student;
  } else {
    students.push(student);
  }
  localStorage.setItem(STORAGE_KEYS.students, JSON.stringify(students));
};

export const deleteStudent = (studentId: string): void => {
  const students = getStudents().filter(s => s.id !== studentId);
  localStorage.setItem(STORAGE_KEYS.students, JSON.stringify(students));
  
  // Also delete related attendance and payment records
  const attendance = getAttendance().filter(a => a.studentId !== studentId);
  localStorage.setItem(STORAGE_KEYS.attendance, JSON.stringify(attendance));
  
  const payments = getPayments().filter(p => p.studentId !== studentId);
  localStorage.setItem(STORAGE_KEYS.payments, JSON.stringify(payments));
  
  // Delete associated user account
  const users = getUsers().filter(u => u.studentId !== studentId);
  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
};

export const getStudentById = (studentId: string): Student | undefined => {
  return getStudents().find(s => s.id === studentId);
};

export const getStudentByUsername = (username: string): Student | undefined => {
  return getStudents().find(s => s.username === username);
};

// Attendance Management
export const getAttendance = (): AttendanceRecord[] => {
  const attendanceStr = localStorage.getItem(STORAGE_KEYS.attendance);
  return attendanceStr ? JSON.parse(attendanceStr) : [];
};

export const getAttendanceByStudent = (studentId: string): AttendanceRecord[] => {
  return getAttendance().filter(a => a.studentId === studentId);
};

export const getAttendanceByDate = (date: string): AttendanceRecord[] => {
  return getAttendance().filter(a => a.date === date);
};

export const saveAttendance = (record: AttendanceRecord): void => {
  const attendance = getAttendance();
  const existingIndex = attendance.findIndex(a => a.id === record.id);
  if (existingIndex >= 0) {
    attendance[existingIndex] = record;
  } else {
    attendance.push(record);
  }
  localStorage.setItem(STORAGE_KEYS.attendance, JSON.stringify(attendance));
};

export const deleteAttendance = (recordId: string): void => {
  const attendance = getAttendance().filter(a => a.id !== recordId);
  localStorage.setItem(STORAGE_KEYS.attendance, JSON.stringify(attendance));
};

// Payment Management
export const getPayments = (): PaymentRecord[] => {
  const paymentsStr = localStorage.getItem(STORAGE_KEYS.payments);
  return paymentsStr ? JSON.parse(paymentsStr) : [];
};

export const getPaymentsByStudent = (studentId: string): PaymentRecord[] => {
  return getPayments().filter(p => p.studentId === studentId);
};

export const savePayment = (payment: PaymentRecord): void => {
  const payments = getPayments();
  const existingIndex = payments.findIndex(p => p.id === payment.id);
  if (existingIndex >= 0) {
    payments[existingIndex] = payment;
  } else {
    payments.push(payment);
  }
  localStorage.setItem(STORAGE_KEYS.payments, JSON.stringify(payments));
  
  // Update student payment status
  const student = getStudentById(payment.studentId);
  if (student) {
    const studentPayments = getPaymentsByStudent(payment.studentId);
    const totalPaid = studentPayments.reduce((sum, p) => sum + p.amount, 0);
    student.amountPaid = totalPaid;
    student.paymentStatus = totalPaid >= 100 ? 'paid' : totalPaid > 0 ? 'partial' : 'not_paid';
    student.paymentDate = payment.paymentDate;
    saveStudent(student);
  }
};

export const deletePayment = (paymentId: string): void => {
  const payment = getPayments().find(p => p.id === paymentId);
  const payments = getPayments().filter(p => p.id !== paymentId);
  localStorage.setItem(STORAGE_KEYS.payments, JSON.stringify(payments));
  
  // Update student payment status
  if (payment) {
    const student = getStudentById(payment.studentId);
    if (student) {
      const studentPayments = getPaymentsByStudent(payment.studentId);
      const totalPaid = studentPayments.reduce((sum, p) => sum + p.amount, 0);
      student.amountPaid = totalPaid;
      student.paymentStatus = totalPaid >= 100 ? 'paid' : totalPaid > 0 ? 'partial' : 'not_paid';
      saveStudent(student);
    }
  }
};

// Dashboard Statistics
export const getDashboardStats = (): DashboardStats => {
  const students = getStudents();
  const attendance = getAttendance();
  const payments = getPayments();
  
  const today = new Date().toISOString().split('T')[0];
  const todayAttendance = attendance.filter(a => a.date === today).length;
  
  const totalPayments = payments.reduce((sum, p) => sum + p.amount, 0);
  const pendingPayments = students.filter(s => s.paymentStatus !== 'paid').length;
  
  return {
    totalStudents: students.length,
    morningShiftStudents: students.filter(s => s.shift === 'morning').length,
    afternoonShiftStudents: students.filter(s => s.shift === 'afternoon').length,
    totalPayments,
    pendingPayments,
    todayAttendance,
    totalAttendanceRecords: attendance.length
  };
};

// Generate unique ID
export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Generate username from full name
export const generateUsername = (fullName: string): string => {
  const base = fullName.toLowerCase().replace(/\s+/g, '.').replace(/[^a-z0-9.]/g, '');
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `${base}.${random}`;
};

// Generate random password
export const generatePassword = (): string => {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let password = '';
  for (let i = 0; i < 8; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
};

// Search students
export const searchStudents = (query: string): Student[] => {
  const students = getStudents();
  const lowerQuery = query.toLowerCase();
  return students.filter(s => 
    s.fullName.toLowerCase().includes(lowerQuery) ||
    s.companyName.toLowerCase().includes(lowerQuery) ||
    s.phoneNumber.includes(lowerQuery) ||
    s.email.toLowerCase().includes(lowerQuery)
  );
};

// Filter students by shift
export const getStudentsByShift = (shift: 'morning' | 'afternoon'): Student[] => {
  return getStudents().filter(s => s.shift === shift);
};

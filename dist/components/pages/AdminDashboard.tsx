import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { 
  getDashboardStats, 
  getStudents, 
  deleteStudent
} from '@/lib/dataStore';
import type { Student, DashboardStats } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  LayoutDashboard, 
  Users, 
  UserPlus, 
  Search, 
  LogOut, 
  Sun, 
  Sunset, 
  DollarSign, 
  Calendar,
  TrendingUp,
  Trash2,
  Eye,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react';
import StudentRegistration from '@/sections/StudentRegistration';
import AttendanceManager from '@/sections/AttendanceManager';
import PaymentManager from '@/sections/PaymentManager';
import StudentDetails from '@/sections/StudentDetails';

export default function AdminDashboard() {
  const { logout } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [showStudentDetails, setShowStudentDetails] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [showRegistration, setShowRegistration] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setStats(getDashboardStats());
    setStudents(getStudents());
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value.toLowerCase();
    setSearchQuery(e.target.value);
    if (query.trim()) {
      const allStudents = getStudents();
      setStudents(allStudents.filter(s => 
        s.fullName.toLowerCase().includes(query) ||
        s.companyName.toLowerCase().includes(query) ||
        s.phoneNumber.includes(query)
      ));
    } else {
      setStudents(getStudents());
    }
  };

  const handleDeleteStudent = (studentId: string) => {
    deleteStudent(studentId);
    loadData();
    setShowDeleteConfirm(null);
  };

  const handleViewStudent = (student: Student) => {
    setSelectedStudent(student);
    setShowStudentDetails(true);
  };

  const handleRegistrationSuccess = () => {
    loadData();
    setShowRegistration(false);
  };

  const getPaymentStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100"><CheckCircle className="w-3 h-3 mr-1" /> Paid</Badge>;
      case 'partial':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100"><Clock className="w-3 h-3 mr-1" /> Partial</Badge>;
      default:
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100"><XCircle className="w-3 h-3 mr-1" /> Not Paid</Badge>;
    }
  };

  const getShiftBadge = (shift: string) => {
    return shift === 'morning' 
      ? <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-100"><Sun className="w-3 h-3 mr-1" /> Morning</Badge>
      : <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100"><Sunset className="w-3 h-3 mr-1" /> Afternoon</Badge>;
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                <LayoutDashboard className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">Saxon Management</h1>
                <p className="text-xs text-slate-500">Admin Dashboard</p>
              </div>
            </div>
            <Button variant="outline" onClick={logout} className="gap-2">
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid grid-cols-4 w-full max-w-2xl">
            <TabsTrigger value="dashboard" className="gap-2">
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="students" className="gap-2">
              <Users className="w-4 h-4" />
              Students
            </TabsTrigger>
            <TabsTrigger value="attendance" className="gap-2">
              <Calendar className="w-4 h-4" />
              Attendance
            </TabsTrigger>
            <TabsTrigger value="payments" className="gap-2">
              <DollarSign className="w-4 h-4" />
              Payments
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            {stats && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium text-slate-600">Total Students</CardTitle>
                      <Users className="w-4 h-4 text-slate-400" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.totalStudents}</div>
                      <p className="text-xs text-slate-500 mt-1">Registered interns</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium text-slate-600">Today&apos;s Attendance</CardTitle>
                      <Calendar className="w-4 h-4 text-slate-400" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.todayAttendance}</div>
                      <p className="text-xs text-slate-500 mt-1">Students checked in</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium text-slate-600">Total Payments</CardTitle>
                      <DollarSign className="w-4 h-4 text-slate-400" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">${stats.totalPayments.toFixed(2)}</div>
                      <p className="text-xs text-slate-500 mt-1">Revenue collected</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium text-slate-600">Pending Payments</CardTitle>
                      <TrendingUp className="w-4 h-4 text-slate-400" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.pendingPayments}</div>
                      <p className="text-xs text-slate-500 mt-1">Students with dues</p>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Shift Distribution</CardTitle>
                      <CardDescription>Students by assigned shift</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <Sun className="w-5 h-5 text-orange-600" />
                            <div>
                              <p className="font-medium">Morning Shift</p>
                              <p className="text-sm text-slate-500">08:00 - 11:00</p>
                            </div>
                          </div>
                          <div className="text-2xl font-bold text-orange-600">{stats.morningShiftStudents}</div>
                        </div>
                        <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <Sunset className="w-5 h-5 text-blue-600" />
                            <div>
                              <p className="font-medium">Afternoon Shift</p>
                              <p className="text-sm text-slate-500">11:00 - 14:00</p>
                            </div>
                          </div>
                          <div className="text-2xl font-bold text-blue-600">{stats.afternoonShiftStudents}</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Quick Actions</CardTitle>
                      <CardDescription>Common administrative tasks</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-3">
                        <Button 
                          variant="outline" 
                          className="h-auto py-4 flex flex-col items-center gap-2"
                          onClick={() => setShowRegistration(true)}
                        >
                          <UserPlus className="w-5 h-5" />
                          <span className="text-sm">Register Student</span>
                        </Button>
                        <Button 
                          variant="outline" 
                          className="h-auto py-4 flex flex-col items-center gap-2"
                          onClick={() => setActiveTab('attendance')}
                        >
                          <Calendar className="w-5 h-5" />
                          <span className="text-sm">Record Attendance</span>
                        </Button>
                        <Button 
                          variant="outline" 
                          className="h-auto py-4 flex flex-col items-center gap-2"
                          onClick={() => setActiveTab('payments')}
                        >
                          <DollarSign className="w-5 h-5" />
                          <span className="text-sm">Record Payment</span>
                        </Button>
                        <Button 
                          variant="outline" 
                          className="h-auto py-4 flex flex-col items-center gap-2"
                          onClick={() => setActiveTab('students')}
                        >
                          <Users className="w-5 h-5" />
                          <span className="text-sm">View Students</span>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}
          </TabsContent>

          {/* Students Tab */}
          <TabsContent value="students" className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <div className="relative w-full sm:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="Search by name, company, or phone..."
                  value={searchQuery}
                  onChange={handleSearch}
                  className="pl-10"
                />
              </div>
              <Button className="gap-2" onClick={() => setShowRegistration(true)}>
                <UserPlus className="w-4 h-4" />
                Register New Student
              </Button>
            </div>

            <Tabs defaultValue="all" className="w-full">
              <TabsList>
                <TabsTrigger value="all">All Students</TabsTrigger>
                <TabsTrigger value="morning">Morning Shift</TabsTrigger>
                <TabsTrigger value="afternoon">Afternoon Shift</TabsTrigger>
              </TabsList>
              
              <TabsContent value="all" className="mt-4">
                <StudentsTable 
                  students={students} 
                  onView={handleViewStudent}
                  onDelete={setShowDeleteConfirm}
                  getPaymentStatusBadge={getPaymentStatusBadge}
                  getShiftBadge={getShiftBadge}
                />
              </TabsContent>
              
              <TabsContent value="morning" className="mt-4">
                <StudentsTable 
                  students={students.filter(s => s.shift === 'morning')} 
                  onView={handleViewStudent}
                  onDelete={setShowDeleteConfirm}
                  getPaymentStatusBadge={getPaymentStatusBadge}
                  getShiftBadge={getShiftBadge}
                />
              </TabsContent>
              
              <TabsContent value="afternoon" className="mt-4">
                <StudentsTable 
                  students={students.filter(s => s.shift === 'afternoon')} 
                  onView={handleViewStudent}
                  onDelete={setShowDeleteConfirm}
                  getPaymentStatusBadge={getPaymentStatusBadge}
                  getShiftBadge={getShiftBadge}
                />
              </TabsContent>
            </Tabs>
          </TabsContent>

          {/* Attendance Tab */}
          <TabsContent value="attendance">
            <AttendanceManager />
          </TabsContent>

          {/* Payments Tab */}
          <TabsContent value="payments">
            <PaymentManager />
          </TabsContent>
        </Tabs>
      </main>

      {/* Registration Dialog */}
      <Dialog open={showRegistration} onOpenChange={setShowRegistration}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Register New Student</DialogTitle>
            <DialogDescription>
              Fill in the details to register a new intern
            </DialogDescription>
          </DialogHeader>
          <StudentRegistration onSuccess={handleRegistrationSuccess} />
        </DialogContent>
      </Dialog>

      {/* Student Details Dialog */}
      <Dialog open={showStudentDetails} onOpenChange={setShowStudentDetails}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {selectedStudent && (
            <StudentDetails 
              student={selectedStudent} 
              onClose={() => setShowStudentDetails(false)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!showDeleteConfirm} onOpenChange={() => setShowDeleteConfirm(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this student? This action cannot be undone and will remove all associated records.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteConfirm(null)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={() => showDeleteConfirm && handleDeleteStudent(showDeleteConfirm)}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Students Table Component
interface StudentsTableProps {
  students: Student[];
  onView: (student: Student) => void;
  onDelete: (studentId: string) => void;
  getPaymentStatusBadge: (status: string) => React.ReactNode;
  getShiftBadge: (shift: string) => React.ReactNode;
}

function StudentsTable({ students, onView, onDelete, getPaymentStatusBadge, getShiftBadge }: StudentsTableProps) {
  if (students.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">No students found</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Shift</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.map((student) => (
              <TableRow key={student.id}>
                <TableCell>
                  <div>
                    <p className="font-medium">{student.fullName}</p>
                    <p className="text-sm text-slate-500">@{student.username}</p>
                  </div>
                </TableCell>
                <TableCell>{student.companyName}</TableCell>
                <TableCell>{getShiftBadge(student.shift)}</TableCell>
                <TableCell>{getPaymentStatusBadge(student.paymentStatus)}</TableCell>
                <TableCell>
                  <div className="text-sm">
                    <p>{student.phoneNumber}</p>
                    <p className="text-slate-500">{student.email}</p>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => onView(student)}
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="text-red-600 hover:text-red-700"
                      onClick={() => onDelete(student.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Sun,
  Sunset,
  Search,
  Filter
} from 'lucide-react';
import { 
  getStudents, 
  getAttendanceByDate,
  saveAttendance,
  generateId
} from '@/lib/dataStore';
import type { Student, AttendanceRecord } from '@/types';

export default function AttendanceManager() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedShift, setSelectedShift] = useState<'all' | 'morning' | 'afternoon'>('all');
  const [students, setStudents] = useState<Student[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, [selectedDate, selectedShift]);

  const loadData = () => {
    let allStudents = getStudents();
    
    if (selectedShift !== 'all') {
      allStudents = allStudents.filter(s => s.shift === selectedShift);
    }
    
    setStudents(allStudents);
    setAttendanceRecords(getAttendanceByDate(selectedDate));
  };

  const getStudentAttendance = (studentId: string): AttendanceRecord | undefined => {
    return attendanceRecords.find(a => a.studentId === studentId);
  };

  const handleMarkAttendance = (studentId: string, status: 'present' | 'late' | 'absent') => {
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    const existingRecord = getStudentAttendance(studentId);
    
    const record: AttendanceRecord = {
      id: existingRecord?.id || generateId(),
      studentId,
      date: selectedDate,
      checkIn: status !== 'absent' ? new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }) : '',
      checkOut: null,
      shift: student.shift,
      status,
      notes: ''
    };

    saveAttendance(record);
    loadData();
    setSuccess(`Attendance marked for ${student.fullName}`);
    setTimeout(() => setSuccess(null), 3000);
  };

  const handleCheckOut = (studentId: string) => {
    const existingRecord = getStudentAttendance(studentId);
    if (!existingRecord) return;

    const updatedRecord: AttendanceRecord = {
      ...existingRecord,
      checkOut: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' })
    };

    saveAttendance(updatedRecord);
    loadData();
    setSuccess('Check-out recorded successfully');
    setTimeout(() => setSuccess(null), 3000);
  };

  const filteredStudents = students.filter(student => 
    student.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.companyName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'present':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" /> Present</Badge>;
      case 'late':
        return <Badge className="bg-yellow-100 text-yellow-800"><AlertCircle className="w-3 h-3 mr-1" /> Late</Badge>;
      case 'absent':
        return <Badge className="bg-red-100 text-red-800"><XCircle className="w-3 h-3 mr-1" /> Absent</Badge>;
      default:
        return <Badge variant="secondary">Not Recorded</Badge>;
    }
  };

  const presentCount = attendanceRecords.filter(a => a.status === 'present' || a.status === 'late').length;
  const absentCount = attendanceRecords.filter(a => a.status === 'absent').length;
  const notRecordedCount = students.length - attendanceRecords.filter(a => students.some(s => s.id === a.studentId)).length;

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  id="date"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="shift">Shift Filter</Label>
              <Select value={selectedShift} onValueChange={(value: 'all' | 'morning' | 'afternoon') => setSelectedShift(value)}>
                <SelectTrigger>
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="All Shifts" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Shifts</SelectItem>
                  <SelectItem value="morning">Morning Shift</SelectItem>
                  <SelectItem value="afternoon">Afternoon Shift</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="search">Search Students</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  id="search"
                  placeholder="Search by name or company..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Total Students</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{students.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-green-600">Present</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{presentCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-red-600">Absent</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{absentCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Not Recorded</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-600">{notRecordedCount}</div>
          </CardContent>
        </Card>
      </div>

      {success && (
        <Alert className="bg-green-50 border-green-200">
          <CheckCircle className="w-4 h-4 text-green-600" />
          <AlertDescription className="text-green-800">{success}</AlertDescription>
        </Alert>
      )}

      {/* Attendance Table */}
      <Card>
        <CardHeader>
          <CardTitle>Attendance List</CardTitle>
          <CardDescription>Mark attendance for {selectedDate}</CardDescription>
        </CardHeader>
        <CardContent>
          {filteredStudents.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500">No students found for the selected criteria</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Shift</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Check In</TableHead>
                    <TableHead>Check Out</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.map((student) => {
                    const attendance = getStudentAttendance(student.id);
                    return (
                      <TableRow key={student.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{student.fullName}</p>
                            <p className="text-sm text-slate-500">{student.companyName}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          {student.shift === 'morning' ? (
                            <Badge className="bg-orange-100 text-orange-800">
                              <Sun className="w-3 h-3 mr-1" /> Morning
                            </Badge>
                          ) : (
                            <Badge className="bg-blue-100 text-blue-800">
                              <Sunset className="w-3 h-3 mr-1" /> Afternoon
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>{getStatusBadge(attendance?.status)}</TableCell>
                        <TableCell>
                          {attendance?.checkIn ? (
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4 text-slate-400" />
                              {attendance.checkIn}
                            </div>
                          ) : (
                            '-'
                          )}
                        </TableCell>
                        <TableCell>
                          {attendance?.checkOut ? (
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4 text-slate-400" />
                              {attendance.checkOut}
                            </div>
                          ) : (
                            '-'
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            {!attendance && (
                              <>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="bg-green-50 text-green-700 border-green-200 hover:bg-green-100"
                                  onClick={() => handleMarkAttendance(student.id, 'present')}
                                >
                                  <CheckCircle className="w-4 h-4 mr-1" />
                                  Present
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100"
                                  onClick={() => handleMarkAttendance(student.id, 'late')}
                                >
                                  <AlertCircle className="w-4 h-4 mr-1" />
                                  Late
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="bg-red-50 text-red-700 border-red-200 hover:bg-red-100"
                                  onClick={() => handleMarkAttendance(student.id, 'absent')}
                                >
                                  <XCircle className="w-4 h-4 mr-1" />
                                  Absent
                                </Button>
                              </>
                            )}
                            {attendance && attendance.status !== 'absent' && !attendance.checkOut && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleCheckOut(student.id)}
                              >
                                <Clock className="w-4 h-4 mr-1" />
                                Check Out
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  DollarSign, 
  Search, 
  CheckCircle, 
  XCircle, 
  Clock,
  CreditCard,
  Wallet,
  Landmark,
  Calendar,
  Plus
} from 'lucide-react';
import { 
  getStudents, 
  getPaymentsByStudent,
  savePayment
} from '@/lib/dataStore';
import type { Student, PaymentRecord } from '@/types';

export default function PaymentManager() {
  const [students, setStudents] = useState<Student[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [studentPayments, setStudentPayments] = useState<PaymentRecord[]>([]);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  
  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    paymentMethod: 'cash' as 'cash' | 'bank_transfer' | 'check',
    notes: ''
  });

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = () => {
    setStudents(getStudents());
  };

  const handleViewPayments = (student: Student) => {
    setSelectedStudent(student);
    setStudentPayments(getPaymentsByStudent(student.id));
    setShowPaymentDialog(true);
  };

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;

    const payment: PaymentRecord = {
      id: crypto.randomUUID(),
      studentId: selectedStudent.id,
      amount: parseFloat(paymentForm.amount),
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMethod: paymentForm.paymentMethod,
      notes: paymentForm.notes
    };

    savePayment(payment);
    setStudentPayments(getPaymentsByStudent(selectedStudent.id));
    loadStudents();
    
    setPaymentForm({ amount: '', paymentMethod: 'cash', notes: '' });
    setSuccess('Payment recorded successfully');
    setTimeout(() => setSuccess(null), 3000);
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

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'cash':
        return <Wallet className="w-4 h-4" />;
      case 'bank_transfer':
        return <Landmark className="w-4 h-4" />;
      case 'check':
        return <CreditCard className="w-4 h-4" />;
      default:
        return <DollarSign className="w-4 h-4" />;
    }
  };

  const filteredStudents = students.filter(student => 
    student.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.phoneNumber.includes(searchQuery)
  );

  const totalRevenue = students.reduce((sum, s) => sum + s.amountPaid, 0);
  const pendingAmount = students.filter(s => s.paymentStatus !== 'paid').length * 100 - totalRevenue;

  return (
    <div className="space-y-6">
      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Total Revenue</CardTitle>
            <DollarSign className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-slate-500 mt-1">Total collected</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Pending Amount</CardTitle>
            <Clock className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${Math.max(0, pendingAmount).toFixed(2)}</div>
            <p className="text-xs text-slate-500 mt-1">Outstanding</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Paid Students</CardTitle>
            <CheckCircle className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {students.filter(s => s.paymentStatus === 'paid').length}
            </div>
            <p className="text-xs text-slate-500 mt-1">Fully paid</p>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Search students by name, company, or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Students Table */}
      <Card>
        <CardHeader>
          <CardTitle>Student Payments</CardTitle>
          <CardDescription>Manage and record student payments</CardDescription>
        </CardHeader>
        <CardContent>
          {filteredStudents.length === 0 ? (
            <div className="text-center py-12">
              <DollarSign className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500">No students found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Amount Paid</TableHead>
                    <TableHead>Last Payment</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{student.fullName}</p>
                          <p className="text-sm text-slate-500">{student.companyName}</p>
                        </div>
                      </TableCell>
                      <TableCell>{getPaymentStatusBadge(student.paymentStatus)}</TableCell>
                      <TableCell>
                        <div className="font-medium">${student.amountPaid.toFixed(2)}</div>
                      </TableCell>
                      <TableCell>
                        {student.paymentDate ? (
                          <div className="flex items-center gap-1 text-sm">
                            <Calendar className="w-4 h-4 text-slate-400" />
                            {student.paymentDate}
                          </div>
                        ) : (
                          '-'
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          onClick={() => handleViewPayments(student)}
                        >
                          <Plus className="w-4 h-4 mr-1" />
                          Record Payment
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payment Dialog */}
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Payment Management</DialogTitle>
            <DialogDescription>
              {selectedStudent && `Record payment for ${selectedStudent.fullName}`}
            </DialogDescription>
          </DialogHeader>

          {selectedStudent && (
            <div className="space-y-6">
              {/* Student Info */}
              <Card className="bg-slate-50">
                <CardContent className="pt-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-slate-500">Student</p>
                      <p className="font-medium">{selectedStudent.fullName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Current Status</p>
                      <p>{getPaymentStatusBadge(selectedStudent.paymentStatus)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Total Paid</p>
                      <p className="font-medium">${selectedStudent.amountPaid.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Pending</p>
                      <p className="font-medium">${Math.max(0, 100 - selectedStudent.amountPaid).toFixed(2)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {success && (
                <Alert className="bg-green-50 border-green-200">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <AlertDescription className="text-green-800">{success}</AlertDescription>
                </Alert>
              )}

              {/* Payment History */}
              {studentPayments.length > 0 && (
                <div>
                  <h3 className="font-medium mb-3">Payment History</h3>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Method</TableHead>
                          <TableHead>Notes</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {studentPayments.map((payment) => (
                          <TableRow key={payment.id}>
                            <TableCell>{payment.paymentDate}</TableCell>
                            <TableCell className="font-medium">${payment.amount.toFixed(2)}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                {getPaymentMethodIcon(payment.paymentMethod)}
                                <span className="capitalize">{payment.paymentMethod.replace('_', ' ')}</span>
                              </div>
                            </TableCell>
                            <TableCell className="text-slate-500">{payment.notes || '-'}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}

              {/* New Payment Form */}
              <form onSubmit={handleRecordPayment} className="space-y-4">
                <h3 className="font-medium">Record New Payment</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="amount">Amount ($)</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <Input
                        id="amount"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="Enter amount"
                        value={paymentForm.amount}
                        onChange={(e) => setPaymentForm(prev => ({ ...prev, amount: e.target.value }))}
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="paymentMethod">Payment Method</Label>
                    <Select 
                      value={paymentForm.paymentMethod} 
                      onValueChange={(value: 'cash' | 'bank_transfer' | 'check') => setPaymentForm(prev => ({ ...prev, paymentMethod: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cash">
                          <div className="flex items-center gap-2">
                            <Wallet className="w-4 h-4" />
                            Cash
                          </div>
                        </SelectItem>
                        <SelectItem value="bank_transfer">
                          <div className="flex items-center gap-2">
                            <Landmark className="w-4 h-4" />
                            Bank Transfer
                          </div>
                        </SelectItem>
                        <SelectItem value="check">
                          <div className="flex items-center gap-2">
                            <CreditCard className="w-4 h-4" />
                            Check
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes (Optional)</Label>
                  <Input
                    id="notes"
                    placeholder="Add any notes about this payment"
                    value={paymentForm.notes}
                    onChange={(e) => setPaymentForm(prev => ({ ...prev, notes: e.target.value }))}
                  />
                </div>

                <Button type="submit" className="w-full">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Record Payment
                </Button>
              </form>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

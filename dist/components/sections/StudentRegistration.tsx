import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, Copy, User, Phone, Calendar, MapPin, Building, Mail, Clock, Sun, Sunset, GraduationCap, School } from 'lucide-react';
import { 
  generateId, 
  generateUsername, 
  generatePassword, 
  saveStudent, 
  saveUser 
} from '@/lib/dataStore';
import type { Student } from '@/types';

interface StudentRegistrationProps {
  onSuccess: () => void;
}

export default function StudentRegistration({ onSuccess }: StudentRegistrationProps) {
  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    dateOfBirth: '',
    location: '',
    companyName: '',
    email: '',
    school: '',
    level: 'Level 4' as 'Level 4' | 'Level 5',
    shift: 'morning' as 'morning' | 'afternoon',
    startDate: new Date().toISOString().split('T')[0]
  });
  
  const [generatedCredentials, setGeneratedCredentials] = useState<{
    username: string;
    password: string;
  } | null>(null);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      // Generate credentials
      const username = generateUsername(formData.fullName);
      const password = generatePassword();

      // Create student record
      const student: Student = {
        id: generateId(),
        fullName: formData.fullName,
        phoneNumber: formData.phoneNumber,
        dateOfBirth: formData.dateOfBirth,
        location: formData.location,
        companyName: formData.companyName,
        email: formData.email,
        school: formData.school,
        level: formData.level,
        shift: formData.shift,
        shiftTime: formData.shift === 'morning' ? '08:00-11:00' : '11:00-14:00',
        startDate: formData.startDate,
        username,
        password,
        amountPaid: 0,
        paymentStatus: 'not_paid',
        paymentDate: null,
        registrationDate: new Date().toISOString(),
        isActive: true
      };

      // Create user account for student
      const user = {
        id: generateId(),
        username,
        password,
        role: 'student' as const,
        studentId: student.id
      };

      // Save both records
      saveStudent(student);
      saveUser(user);

      setGeneratedCredentials({ username, password });
      setSuccess(true);
      onSuccess();
    } catch (err) {
      setError('Failed to register student. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyCredentials = () => {
    if (generatedCredentials) {
      navigator.clipboard.writeText(
        `Username: ${generatedCredentials.username}\nPassword: ${generatedCredentials.password}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const resetForm = () => {
    setFormData({
      fullName: '',
      phoneNumber: '',
      dateOfBirth: '',
      location: '',
      companyName: '',
      email: '',
      school: '',
      level: 'Level 4',
      shift: 'morning',
      startDate: new Date().toISOString().split('T')[0]
    });
    setGeneratedCredentials(null);
    setSuccess(false);
    setError(null);
  };

  if (success && generatedCredentials) {
    return (
      <div className="space-y-6">
        <Alert className="bg-green-50 border-green-200">
          <CheckCircle className="w-4 h-4 text-green-600" />
          <AlertDescription className="text-green-800">
            Student registered successfully! Credentials have been generated.
          </AlertDescription>
        </Alert>

        <Card className="border-green-200 bg-green-50/50">
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-green-900">Generated Credentials</h3>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={copyCredentials}
                  className="gap-2"
                >
                  {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copied!' : 'Copy'}
                </Button>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-white rounded-lg border">
                  <p className="text-sm text-slate-500 mb-1">Username</p>
                  <p className="font-mono font-medium text-green-900">{generatedCredentials.username}</p>
                </div>
                <div className="p-3 bg-white rounded-lg border">
                  <p className="text-sm text-slate-500 mb-1">Password</p>
                  <p className="font-mono font-medium text-green-900">{generatedCredentials.password}</p>
                </div>
              </div>

              <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <p className="text-sm text-yellow-800">
                  <strong>Important:</strong> Please save these credentials securely. 
                  They will not be shown again. Share them with the student for login access.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Button onClick={resetForm} className="w-full">
          Register Another Student
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="fullName">
            <User className="w-4 h-4 inline mr-1" />
            Full Name *
          </Label>
          <Input
            id="fullName"
            value={formData.fullName}
            onChange={(e) => handleInputChange('fullName', e.target.value)}
            placeholder="Enter full name"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="phoneNumber">
            <Phone className="w-4 h-4 inline mr-1" />
            Phone Number *
          </Label>
          <Input
            id="phoneNumber"
            type="tel"
            value={formData.phoneNumber}
            onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
            placeholder="Enter phone number"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="dateOfBirth">
            <Calendar className="w-4 h-4 inline mr-1" />
            Date of Birth
          </Label>
          <Input
            id="dateOfBirth"
            type="date"
            value={formData.dateOfBirth}
            onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="location">
            <MapPin className="w-4 h-4 inline mr-1" />
            Location
          </Label>
          <Input
            id="location"
            value={formData.location}
            onChange={(e) => handleInputChange('location', e.target.value)}
            placeholder="Enter location"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="companyName">
            <Building className="w-4 h-4 inline mr-1" />
            Company Name *
          </Label>
          <Input
            id="companyName"
            value={formData.companyName}
            onChange={(e) => handleInputChange('companyName', e.target.value)}
            placeholder="Enter company name"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">
            <Mail className="w-4 h-4 inline mr-1" />
            Email Address *
          </Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => handleInputChange('email', e.target.value)}
            placeholder="Enter email address"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="school">
            <School className="w-4 h-4 inline mr-1" />
            School *
          </Label>
          <Input
            id="school"
            value={formData.school}
            onChange={(e) => handleInputChange('school', e.target.value)}
            placeholder="Enter school name"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="level">
            <GraduationCap className="w-4 h-4 inline mr-1" />
            Level *
          </Label>
          <Select 
            value={formData.level} 
            onValueChange={(value: 'Level 4' | 'Level 5') => handleInputChange('level', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Level 4">Level 4 - Software Development</SelectItem>
              <SelectItem value="Level 5">Level 5 - Software Development</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="startDate">
            <Calendar className="w-4 h-4 inline mr-1" />
            Start Date *
          </Label>
          <Input
            id="startDate"
            type="date"
            value={formData.startDate}
            onChange={(e) => handleInputChange('startDate', e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="shift">
            <Clock className="w-4 h-4 inline mr-1" />
            Assigned Shift *
          </Label>
          <Select 
            value={formData.shift} 
            onValueChange={(value: 'morning' | 'afternoon') => handleInputChange('shift', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select shift" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="morning">
                <div className="flex items-center gap-2">
                  <Sun className="w-4 h-4 text-orange-500" />
                  Morning Shift (08:00 - 11:00)
                </div>
              </SelectItem>
              <SelectItem value="afternoon">
                <div className="flex items-center gap-2">
                  <Sunset className="w-4 h-4 text-blue-500" />
                  Afternoon Shift (11:00 - 14:00)
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="pt-4">
        <Button 
          type="submit" 
          className="w-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Registering...' : 'Register Student'}
        </Button>
      </div>

      <p className="text-sm text-slate-500 text-center">
        * Required fields. Username and password will be auto-generated.
      </p>
    </form>
  );
}

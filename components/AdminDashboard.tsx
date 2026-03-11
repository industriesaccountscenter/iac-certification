
import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Search, FileUp, Save, Key, User, BookOpen, Calendar, FileText, CheckCircle, AlertCircle, Wifi, WifiOff, Users, Award, Clock, LayoutDashboard } from 'lucide-react';
import { Student, AdminSettings } from '../types';
import { getAdminSettings, saveAdminSettings, checkSupabaseConnection } from '../services/storage';

interface AdminDashboardProps {
  students: Student[];
  onAddStudent: (student: Student) => void;
  onDeleteStudent: (id: string) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ students, onAddStudent, onDeleteStudent }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [newStudent, setNewStudent] = useState<Partial<Student>>({
    name: '',
    registrationNo: '',
    certificateNo: '',
    course: '',
    issueDate: new Date().toISOString().split('T')[0],
    certificateData: ''
  });

  const [settings, setSettings] = useState<AdminSettings>({ username: 'admin', passwordHash: 'admin123' });
  const [showSettings, setShowSettings] = useState(false);
  const [passMsg, setPassMsg] = useState('');
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const [connError, setConnError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      const data = await getAdminSettings();
      setSettings(data);
    };
    fetchSettings();

    const checkConnection = async () => {
      try {
        const { status, error } = await checkSupabaseConnection();
        setIsConnected(status);
        setConnError(error);
      } catch (err) {
        setIsConnected(false);
        setConnError(String(err));
      }
    };
    checkConnection();
    const interval = setInterval(checkConnection, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewStudent(prev => ({ ...prev, certificateData: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (newStudent.name && newStudent.certificateNo && newStudent.registrationNo) {
      const student: Student = {
        id: Date.now().toString(),
        name: newStudent.name!,
        registrationNo: newStudent.registrationNo!,
        certificateNo: newStudent.certificateNo!,
        course: newStudent.course!,
        issueDate: newStudent.issueDate!,
        certificateData: newStudent.certificateData!
      };
      onAddStudent(student);
      setNewStudent({ name: '', registrationNo: '', certificateNo: '', course: '', issueDate: new Date().toISOString().split('T')[0], certificateData: '' });
      setShowAddForm(false);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this record?')) {
      onDeleteStudent(id);
    }
  };

  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveAdminSettings(settings);
    setPassMsg('Settings updated successfully!');
    setTimeout(() => setPassMsg(''), 3000);
  };

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.certificateNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.registrationNo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    total: students.length,
    recent: students.filter(s => {
      const issueDate = new Date(s.issueDate);
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return issueDate > thirtyDaysAgo;
    }).length,
    courses: new Set(students.map(s => s.course)).size
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="p-2 bg-indigo-600 text-white rounded-lg">
              <LayoutDashboard size={24} />
            </div>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Admin Console</h2>
            {isConnected === true ? (
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] uppercase tracking-wider font-bold border border-emerald-100">
                <Wifi size={12} />
                <span>Live</span>
              </div>
            ) : isConnected === false ? (
              <div className="flex flex-col items-end gap-2">
                <div className="group relative flex items-center gap-1.5 px-2.5 py-1 bg-rose-50 text-rose-600 rounded-full text-[10px] uppercase tracking-wider font-bold border border-rose-100 cursor-help">
                  <WifiOff size={12} />
                  <span>Offline</span>
                  {connError && (
                    <div className="absolute top-full mt-2 right-0 w-72 p-3 bg-slate-900 text-white text-[10px] rounded-lg shadow-2xl z-50 hidden group-hover:block border border-slate-700">
                      <p className="font-bold mb-1 text-rose-400">Connection Error:</p>
                      {connError}
                    </div>
                  )}
                </div>
                {connError && (
                  <p className="text-[10px] text-rose-500 font-medium max-w-[200px] text-right leading-tight">
                    {connError.includes('fetch') ? 'Network error or invalid Supabase URL' : connError}
                  </p>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 text-slate-400 rounded-full text-[10px] uppercase tracking-wider font-bold border border-slate-100">
                <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-pulse" />
                <span>Syncing...</span>
              </div>
            )}
          </div>
          <p className="text-slate-500 text-sm">Manage professional certifications and student records.</p>
        </div>
        <div className="flex gap-3">
           <button 
            onClick={() => setShowSettings(!showSettings)}
            className="flex items-center gap-2 px-5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold rounded-xl transition-all text-sm"
          >
            <Key size={18} />
            Settings
          </button>
          <button 
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl shadow-sm transition-all text-sm"
          >
            <Plus size={18} />
            New Record
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Users size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Students</p>
            <p className="text-2xl font-bold text-slate-900 font-mono">{stats.total}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <Award size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Active Courses</p>
            <p className="text-2xl font-bold text-slate-900 font-mono">{stats.courses}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <Clock size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Recent (30d)</p>
            <p className="text-2xl font-bold text-slate-900 font-mono">{stats.recent}</p>
          </div>
        </div>
      </div>

      {showSettings && (
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-amber-100 animate-in fade-in zoom-in duration-300">
           <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-800">Change Admin Credentials</h3>
              <button onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-slate-600">×</button>
           </div>
           <form onSubmit={handleUpdateSettings} className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 block">New Username</label>
                <div className="relative">
                  <User className="absolute left-3 top-3 text-slate-400" size={18} />
                  <input 
                    type="text" 
                    value={settings.username}
                    onChange={(e) => setSettings({...settings, username: e.target.value})}
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 block">New Password</label>
                <div className="relative">
                  <Key className="absolute left-3 top-3 text-slate-400" size={18} />
                  <input 
                    type="password" 
                    value={settings.passwordHash}
                    onChange={(e) => setSettings({...settings, passwordHash: e.target.value})}
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div className="md:col-span-2 flex items-center justify-between">
                <p className="text-green-600 text-sm">{passMsg}</p>
                <button type="submit" className="px-8 py-2 bg-indigo-600 text-white font-bold rounded-lg">Save Settings</button>
              </div>
           </form>
        </div>
      )}

      {showAddForm && (
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-indigo-100 animate-in slide-in-from-top-4 duration-300">
          <h3 className="text-xl font-bold text-slate-800 mb-6">Register New Certificate</h3>
          <form onSubmit={handleAddStudent} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 block">Student Name</label>
              <input 
                type="text" required
                value={newStudent.name}
                onChange={(e) => setNewStudent({...newStudent, name: e.target.value})}
                placeholder="Full Name"
                className="w-full px-4 py-3 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 block">Course Name</label>
              <input 
                type="text" required
                value={newStudent.course}
                onChange={(e) => setNewStudent({...newStudent, course: e.target.value})}
                placeholder="e.g. Advanced Accounts & GST"
                className="w-full px-4 py-3 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 block">Certificate Number</label>
              <input 
                type="text" required
                value={newStudent.certificateNo}
                onChange={(e) => setNewStudent({...newStudent, certificateNo: e.target.value})}
                placeholder="IAC-XXXX"
                className="w-full px-4 py-3 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 block">Registration Number</label>
              <input 
                type="text" required
                value={newStudent.registrationNo}
                onChange={(e) => setNewStudent({...newStudent, registrationNo: e.target.value})}
                placeholder="REG-XXXX"
                className="w-full px-4 py-3 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 block">Certificate Issue Date</label>
              <input 
                type="date" required
                value={newStudent.issueDate}
                onChange={(e) => setNewStudent({...newStudent, issueDate: e.target.value})}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 block">Certificate File (Scan)</label>
              <div className="relative border-2 border-dashed border-slate-200 rounded-lg p-3 hover:border-indigo-300 transition-colors">
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <div className="flex items-center gap-3 text-slate-500">
                  <FileUp size={20} />
                  <span>{newStudent.certificateData ? 'File Selected ✓' : 'Upload certificate image...'}</span>
                </div>
              </div>
            </div>
            <div className="md:col-span-2 flex justify-end gap-4 mt-2">
              <button 
                type="button" 
                onClick={() => setShowAddForm(false)}
                className="px-6 py-2 text-slate-600 font-bold"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="px-8 py-2 bg-indigo-600 text-white font-bold rounded-lg shadow-lg"
              >
                Save Record
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/50">
          <div>
            <h3 className="font-bold text-slate-900 text-lg">Student Directory</h3>
            <p className="text-xs text-slate-500">Showing {filteredStudents.length} of {students.length} records</p>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by name, reg no, or cert no..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none w-full md:w-80 shadow-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50/80 text-slate-500 text-[10px] uppercase tracking-widest border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 font-bold">Student Identity</th>
                <th className="px-6 py-4 font-bold">Reg Number</th>
                <th className="px-6 py-4 font-bold">Cert Number</th>
                <th className="px-6 py-4 font-bold">Course Details</th>
                <th className="px-6 py-4 font-bold">Issue Date</th>
                <th className="px-6 py-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.length > 0 ? filteredStudents.map(student => (
                <tr key={student.id} className="hover:bg-slate-50/80 transition-all group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-slate-900 text-white rounded-lg flex items-center justify-center text-sm font-bold shadow-sm">
                        {student.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-sm">{student.name}</p>
                        <p className="text-[10px] text-slate-400 font-mono uppercase tracking-tighter">ID: {student.id.slice(-6)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-mono text-xs text-slate-600 font-medium">
                      {student.registrationNo}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-md text-[10px] font-bold font-mono border border-indigo-100">
                      {student.certificateNo}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <BookOpen size={14} className="text-slate-400" />
                      <span className="text-xs text-slate-700 font-medium">{student.course}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Calendar size={14} className="text-slate-400" />
                      <span className="text-xs text-slate-600">{new Date(student.issueDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleDelete(student.id)}
                        className="text-slate-400 hover:text-rose-600 transition-colors p-2 hover:bg-rose-50 rounded-lg"
                        title="Delete Student"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400 italic">
                    No student records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

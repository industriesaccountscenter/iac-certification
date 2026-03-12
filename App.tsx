
import React, { useState, useEffect } from 'react';
import { ShieldCheck, GraduationCap, LayoutDashboard, LogOut, Search, User, Key, Plus, Trash2, Printer, Download, BookOpen, AlertCircle } from 'lucide-react';
import { View, Student } from './types';
import StudentPortal from './components/StudentPortal';
import AdminDashboard from './components/AdminDashboard';
import AdminLogin from './components/AdminLogin';
import Header from './components/Header';
import { getStudents, saveStudents, addStudent, deleteStudent } from './services/storage';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('STUDENT');
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const data = await getStudents();
      setStudents(data);
    };
    fetchData();
  }, []);

  const handleAddStudent = async (student: Student) => {
    try {
      await addStudent(student);
      setStudents(prev => [student, ...prev]);
      return true;
    } catch (error: any) {
      console.error('Error adding student:', error);
      return error.message || String(error);
    }
  };

  const handleDeleteStudent = async (id: string) => {
    try {
      await deleteStudent(id);
      setStudents(prev => prev.filter(s => s.id !== id));
    } catch (error: any) {
      console.error('Error deleting student:', error);
      alert(`Failed to delete student from database. Error: ${error.message || error}`);
    }
  };

  const logout = () => {
    setIsLoggedIn(false);
    setCurrentView('STUDENT');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header 
        currentView={currentView} 
        setView={setCurrentView} 
        isLoggedIn={isLoggedIn} 
        logout={logout}
      />

      <main className="flex-grow container mx-auto px-4 py-8">
        {currentView === 'STUDENT' && (
          <StudentPortal students={students} />
        )}
        
        {currentView === 'ADMIN_LOGIN' && (
          <AdminLogin onLogin={() => {
            setIsLoggedIn(true);
            setCurrentView('ADMIN_DASHBOARD');
          }} />
        )}

        {currentView === 'ADMIN_DASHBOARD' && isLoggedIn && (
          <AdminDashboard 
            students={students} 
            onAddStudent={handleAddStudent}
            onDeleteStudent={handleDeleteStudent}
          />
        )}
      </main>

      <footer className="bg-slate-900 text-slate-400 py-8 text-center text-sm">
        <div className="container mx-auto px-4">
          <p className="font-semibold text-slate-200 mb-2 uppercase tracking-widest">Industries Accounts Center</p>
          <p>© {new Date().getFullYear()} Certificate Portal. All Rights Reserved.</p>
          <p className="mt-4 text-xs italic opacity-50">Developing Skills for a Better Tomorrow.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;

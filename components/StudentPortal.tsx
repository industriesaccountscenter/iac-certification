
import React, { useState } from 'react';
import { Search, User, Calendar, FileText, Download, Printer, AlertCircle, X } from 'lucide-react';
import { Student } from '../types';

interface StudentPortalProps {
  students: Student[];
}

const StudentPortal: React.FC<StudentPortalProps> = ({ students }) => {
  const [searchMode, setSearchMode] = useState<'CERT' | 'REG'>('CERT');
  const [certNo, setCertNo] = useState('');
  const [regNo, setRegNo] = useState('');
  const [foundStudent, setFoundStudent] = useState<Student | null>(null);
  const [error, setError] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFoundStudent(null);

    let match: Student | undefined;
    if (searchMode === 'CERT') {
      match = students.find(s => s.certificateNo.toLowerCase() === certNo.toLowerCase().trim());
    } else {
      match = students.find(s => s.registrationNo.toLowerCase() === regNo.toLowerCase().trim());
    }

    if (match) {
      setFoundStudent(match);
    } else {
      setError('No certificate found matching the provided details. Please check and try again.');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 no-print">
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold text-slate-800">Download Your Certificate</h2>
        <p className="text-slate-600 max-w-xl mx-auto">Enter your details below to securely access and download your professional certification from Industries Accounts Center.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
        <div className="flex bg-slate-50 border-b border-slate-100">
          <button 
            onClick={() => setSearchMode('CERT')}
            className={`flex-1 py-4 text-sm font-semibold transition-colors ${searchMode === 'CERT' ? 'text-indigo-600 bg-white border-b-2 border-indigo-600' : 'text-slate-500 hover:bg-slate-100'}`}
          >
            Search by Certificate No.
          </button>
          <button 
            onClick={() => setSearchMode('REG')}
            className={`flex-1 py-4 text-sm font-semibold transition-colors ${searchMode === 'REG' ? 'text-indigo-600 bg-white border-b-2 border-indigo-600' : 'text-slate-500 hover:bg-slate-100'}`}
          >
            Search by Registration No.
          </button>
        </div>

        <form onSubmit={handleSearch} className="p-8 space-y-6">
          {searchMode === 'CERT' ? (
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 block">Certificate Number</label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 text-slate-400" size={20} />
                <input 
                  type="text" 
                  value={certNo}
                  onChange={(e) => setCertNo(e.target.value)}
                  placeholder="e.g. IAC-2024-001"
                  required
                  className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 block">Registration Number</label>
              <div className="relative">
                <User className="absolute left-3 top-3 text-slate-400" size={20} />
                <input 
                  type="text" 
                  value={regNo}
                  onChange={(e) => setRegNo(e.target.value)}
                  placeholder="Enter your registration number"
                  required
                  className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                />
              </div>
            </div>
          )}

          {error && (
            <div className="p-4 bg-rose-50 border border-rose-100 text-rose-700 rounded-lg flex items-center gap-3 animate-pulse">
              <AlertCircle size={20} />
              <p className="text-sm">{error}</p>
            </div>
          )}

          <button 
            type="submit"
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-lg hover:shadow-indigo-200 transition-all flex items-center justify-center gap-2"
          >
            <Search size={20} />
            Find Certificate
          </button>
        </form>
      </div>

      {foundStudent && (
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-green-100 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex flex-col md:flex-row gap-8 items-center">
            <div className="w-full md:w-1/2 flex flex-col items-center gap-4">
               {foundStudent.certificateData ? (
                 foundStudent.certificateData.startsWith('data:application/pdf') ? (
                   <div className="w-full h-64 md:h-96 border border-slate-200 rounded-lg overflow-hidden bg-slate-50 flex flex-col items-center justify-center">
                     <FileText size={48} className="text-indigo-300 mb-4" />
                     <p className="text-slate-600 font-medium mb-4">PDF Document</p>
                     <a 
                       href={foundStudent.certificateData} 
                       download={`Certificate_${foundStudent.certificateNo}.pdf`}
                       className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-lg font-semibold hover:bg-indigo-200 transition-colors"
                     >
                       Download PDF to View
                     </a>
                   </div>
                 ) : (
                   <div className="relative group cursor-zoom-in">
                      <img 
                        src={foundStudent.certificateData} 
                        alt="Certificate Preview" 
                        className="w-full rounded-lg shadow-md border border-slate-200"
                      />
                   </div>
                 )
               ) : (
                 <div className="w-full h-48 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 italic text-sm">
                   Preview Not Available
                 </div>
               )}
            </div>
            
            <div className="flex-1 space-y-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-2xl font-bold text-slate-800">{foundStudent.name}</h3>
                </div>
                <button onClick={() => setFoundStudent(null)} className="text-slate-400 hover:text-rose-600 p-1 transition-colors">
                  <X size={24} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm bg-slate-50 p-6 rounded-xl border border-slate-100">
                <div>
                  <p className="text-slate-500 uppercase tracking-wider text-xs font-bold mb-1">Registration No.</p>
                  <p className="font-mono text-lg text-slate-800">{foundStudent.registrationNo}</p>
                </div>
                <div>
                  <p className="text-slate-500 uppercase tracking-wider text-xs font-bold mb-1">Certificate No.</p>
                  <p className="font-mono text-lg text-indigo-700 font-bold">{foundStudent.certificateNo}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-2">
                <a 
                  href={foundStudent.certificateData} 
                  download={`Certificate_${foundStudent.certificateNo}${foundStudent.certificateData?.startsWith('data:application/pdf') ? '.pdf' : '.png'}`}
                  className="flex-1 min-w-[140px] flex items-center justify-center gap-2 px-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-colors shadow-lg shadow-emerald-200"
                >
                  <Download size={20} />
                  Download Original
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Print template removed as users download the uploaded file directly */}
    </div>
  );
};

export default StudentPortal;

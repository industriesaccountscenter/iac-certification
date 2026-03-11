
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
            <div className="w-full md:w-1/3 flex flex-col items-center gap-4">
               {foundStudent.certificateData ? (
                 <div className="relative group cursor-zoom-in">
                    <img 
                      src={foundStudent.certificateData} 
                      alt="Certificate Preview" 
                      className="w-full rounded-lg shadow-md border border-slate-200"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg">
                       <span className="text-white font-medium flex items-center gap-2"><Search size={18} /> Preview</span>
                    </div>
                 </div>
               ) : (
                 <div className="w-full h-48 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 italic text-sm">
                   Preview Not Available
                 </div>
               )}
            </div>
            
            <div className="flex-1 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-2xl font-bold text-slate-800">{foundStudent.name}</h3>
                  <p className="text-indigo-600 font-semibold">{foundStudent.course}</p>
                </div>
                <button onClick={() => setFoundStudent(null)} className="text-slate-400 hover:text-slate-600 p-1">
                  <X size={20} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-slate-500">Registration No.</p>
                  <p className="font-bold text-slate-800">{foundStudent.registrationNo}</p>
                </div>
                <div>
                  <p className="text-slate-500">Certificate No.</p>
                  <p className="font-bold text-slate-800">{foundStudent.certificateNo}</p>
                </div>
                <div>
                  <p className="text-slate-500">Issue Date</p>
                  <p className="font-bold text-slate-800">{new Date(foundStudent.issueDate).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-4">
                <a 
                  href={foundStudent.certificateData} 
                  download={`Certificate_${foundStudent.certificateNo}.png`}
                  className="flex-1 min-w-[140px] flex items-center justify-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg transition-colors shadow-md"
                >
                  <Download size={20} />
                  Download
                </a>
                <button 
                  onClick={handlePrint}
                  className="flex-1 min-w-[140px] flex items-center justify-center gap-2 px-6 py-3 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-lg transition-colors shadow-md"
                >
                  <Printer size={20} />
                  Print
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hidden Print-only Template */}
      {foundStudent && (
        <div className="hidden print-only fixed inset-0 bg-white z-[9999] p-10">
           <div className="w-full h-full border-[20px] border-double border-indigo-900 p-8 flex flex-col items-center justify-between relative">
              <div className="text-center space-y-4 w-full">
                <h1 className="text-5xl font-serif text-indigo-900 font-bold tracking-tight">INDUSTRIES ACCOUNTS CENTER</h1>
                <p className="text-xl text-slate-700 uppercase tracking-widest border-t border-b border-indigo-200 py-2 inline-block px-10">Professional Excellence Certificate</p>
              </div>

              <div className="text-center space-y-8 my-auto">
                <p className="text-2xl text-slate-600 italic">This is to certify that</p>
                <h2 className="text-6xl font-serif text-indigo-800 font-bold underline decoration-indigo-200 underline-offset-8">{foundStudent.name}</h2>
                <p className="text-2xl text-slate-600">has successfully completed the training program in</p>
                <h3 className="text-4xl font-bold text-slate-800 uppercase tracking-wide">{foundStudent.course}</h3>
              </div>

              <div className="w-full flex justify-between items-end mt-12 px-10">
                <div className="text-center border-t border-slate-300 pt-4 w-48">
                  <p className="text-sm font-bold text-slate-800">Director Signature</p>
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-slate-500 uppercase">Regd. Certificate No:</p>
                  <p className="text-lg font-bold text-indigo-900">{foundStudent.certificateNo}</p>
                </div>
                <div className="text-center border-t border-slate-300 pt-4 w-48">
                  <p className="text-sm font-bold text-slate-800">Issue Date</p>
                  <p className="text-sm text-slate-600">{new Date(foundStudent.issueDate).toLocaleDateString()}</p>
                </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default StudentPortal;

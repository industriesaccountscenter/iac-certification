
import { Student, AdminSettings } from '../types';
import { supabase } from './supabase';

const STORAGE_KEY_ADMIN = 'iac_admin_settings';

const DEFAULT_ADMIN: AdminSettings = {
  username: 'admin',
  passwordHash: 'admin123'
};

// Helper to map DB row (snake_case) to Student (camelCase)
const mapToStudent = (row: any): Student => ({
  id: row.id,
  name: row.name,
  // Handle both snake_case (DB) and camelCase/lowercase (Legacy/LocalStorage)
  registrationNo: row.registration_no || row.registrationno || row.registrationNo || row.dob || '', 
  certificateNo: row.certificate_no || row.certificateno || row.certificateNo || '',
  course: row.course,
  issueDate: row.issue_date || row.issueDate || '',
  certificateData: row.certificate_data || row.certificateData || ''
});

// Helper to map Student (camelCase) to DB row (snake_case)
const mapToDbStudent = (student: Student) => {
  const dbObj: any = {
    id: student.id,
    name: student.name,
    registration_no: student.registrationNo,
    certificate_no: student.certificateNo,
    course: student.course || 'N/A', // Fallback to bypass NOT NULL constraint if SQL wasn't run
    issue_date: student.issueDate || new Date().toISOString().split('T')[0], // Fallback to bypass NOT NULL constraint
  };
  
  // Try to send both formats to avoid schema cache errors if one is missing
  // Supabase will ignore columns that don't exist if we don't strictly type it, 
  // but actually it throws an error if we send a non-existent column.
  // Let's use the snake_case one, but we will ask the user to run the SQL query.
  dbObj.certificate_data = student.certificateData;
  
  return dbObj;
};

// Helper to map DB row to AdminSettings
const mapToAdminSettings = (row: any): AdminSettings => ({
  username: row.username,
  passwordHash: row.password_hash || row.passwordHash || 'admin123'
});

// Helper to map AdminSettings to DB row
const mapToDbAdminSettings = (settings: AdminSettings) => ({
  username: settings.username,
  password_hash: settings.passwordHash
});

export const getStudents = async (): Promise<Student[]> => {
  try {
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []).map(mapToStudent);
  } catch (error) {
    console.error('Error fetching students:', error);
    // Fallback to localStorage if Supabase fails or is not configured
    const stored = localStorage.getItem('iac_students');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        return Array.isArray(parsed) ? parsed.map(mapToStudent) : [];
      } catch (e) {
        return [];
      }
    }
    return [];
  }
};

export const saveStudents = async (students: Student[]) => {
  // In a real app with Supabase, we usually handle individual inserts/updates/deletes.
  // But to keep it "same" as requested, we might want to sync the whole list or handle it differently.
  // However, Supabase is a relational DB. Let's implement a simple "upsert" for the list if possible, 
  // or better, just provide functions for individual operations if needed.
  // For now, let's try to keep the interface similar but async.
  
  try {
    // This is inefficient for a real DB but matches the "save all" pattern of localStorage
    // A better way is to handle individual changes.
    const dbStudents = students.map(mapToDbStudent);
    const { error } = await supabase
      .from('students')
      .upsert(dbStudents, { onConflict: 'id' });

    if (error) throw error;
  } catch (error) {
    console.error('Error saving students:', error);
    localStorage.setItem('iac_students', JSON.stringify(students));
  }
};

// Individual student operations are better for Supabase
export const addStudent = async (student: Student) => {
  const dbStudent = mapToDbStudent(student);
  const { error } = await supabase.from('students').insert([dbStudent]);
  if (error) {
    throw new Error(`${error.message} (Details: ${error.details || 'none'}, Hint: ${error.hint || 'none'})`);
  }
};

export const deleteStudent = async (id: string) => {
  const { error } = await supabase.from('students').delete().eq('id', id);
  if (error) throw error;
};

export const getAdminSettings = async (): Promise<AdminSettings> => {
  try {
    const { data, error } = await supabase
      .from('admin_settings')
      .select('*')
      .single();

    if (error && error.code !== 'PGRST116') throw error; // PGRST116 is "no rows returned"
    return data ? mapToAdminSettings(data) : DEFAULT_ADMIN;
  } catch (error) {
    console.error('Error fetching admin settings:', error);
    const stored = localStorage.getItem(STORAGE_KEY_ADMIN);
    return stored ? JSON.parse(stored) : DEFAULT_ADMIN;
  }
};

export const saveAdminSettings = async (settings: AdminSettings) => {
  try {
    const dbSettings = mapToDbAdminSettings(settings);
    const { error } = await supabase
      .from('admin_settings')
      .upsert({ id: 1, ...dbSettings }, { onConflict: 'id' });

    if (error) throw error;
  } catch (error) {
    console.error('Error saving admin settings:', error);
    localStorage.setItem(STORAGE_KEY_ADMIN, JSON.stringify(settings));
  }
};

export const checkSupabaseConnection = async (): Promise<{ status: boolean; error: string | null }> => {
  try {
    const { data, error } = await supabase.from('students').select('id').limit(1);
    if (error) {
      console.error('Supabase connection error:', error);
      return { status: false, error: error.message };
    }
    return { status: true, error: null };
  } catch (err) {
    console.error('Supabase connection exception:', err);
    return { status: false, error: String(err) };
  }
};

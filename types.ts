
export interface Student {
  id: string;
  name: string;
  registrationNo: string;
  certificateNo: string;
  course?: string;
  issueDate?: string;
  certificateData: string; // Base64 encoded file (PDF or Image)
  fileType?: string; // 'application/pdf' or 'image/png' etc.
}

export interface AdminSettings {
  username: string;
  passwordHash: string;
}

export type View = 'STUDENT' | 'ADMIN_LOGIN' | 'ADMIN_DASHBOARD';

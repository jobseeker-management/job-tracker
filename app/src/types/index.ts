export interface JobApplication {
  _id: string;
  user_id: string;
  user_name: string;
  job_title: string;
  company: {
    name: string;
    logo_url?: string;
  };
  status: 'Applied' | 'HR Interview' | 'User Interview' | 'Technical Test' | 'Offering' | 'Rejected';
  last_updated: string;
  applied_date: string;
  notes?: string;
}

export interface User {
  _id: string;
  full_name: string;
  email: string;
  phone_number?: string;
  headline?: string;
  created_at: string;
}

export interface DashboardStats {
  totalApplications: number;
  activeApplications: number;
  interviews: number;
  offers: number;
  rejections: number;
}
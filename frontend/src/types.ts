export type ScreenType =
  | 'landing'
  | 'login'
  | 'signup'
  | 'dashboard'
  | 'find-jobs'
  | 'saved-jobs'
  | 'job-details'
  | 'application-assistant'
  | 'interview-prep'
  | 'applications'
  | 'insights'
  | 'profile'
  | 'assistant';


export type ApplicationStatus =
  | 'Saved'
  | 'Applied'
  | 'Interviewing'
  | 'Offer'
  | 'Rejected'
  | 'Closed';


export interface User {
  id: number;
  email: string;
  full_name?: string | null;
}


export interface Job {
  id: string;

  title: string;

  company: string;

  logo: string;

  location: string;

  workMode:
    | 'Remote'
    | 'Hybrid'
    | 'On-site';

  salary: string;

  salaryMin: number;

  salaryMax: number;

  matchScore: number;

  postedDate: string;

  experienceLevel:
    | 'Entry'
    | 'Junior'
    | 'Mid'
    | 'Senior';

  description: string;

  matchingSkills: string[];

  missingSkills: string[];

  whyYouMatch: string;

  saved: boolean;

  source: string;

  /**
   * Optional external application URL.
   *
   * Real job APIs can provide the real URL later.
   * Synthetic jobs can fall back to a demo/source search.
   */
  applyUrl?: string;
}


export interface Application {
  id: string;

  jobId: string;

  title: string;

  company: string;

  location: string;

  salary: string;

  status: ApplicationStatus;

  createdAt: string;

  lastUpdated: string;

  followUpDate?: string | null;

  matchScore: number;

  skillGaps: string[];

  coverLetter?: string | null;
}


export interface Profile {
  id: number;

  email: string;

  full_name?: string | null;

  has_resume: boolean;

  extracted_skills: string[];
}


export interface TailorResult {
  skill_gaps: string[];

  resume_bullet_suggestions: string[];

  cover_letter: string;

  cover_letter_word_count: number;

  match_score: number;
}


export interface AutoFillResult {
  name?: string | null;

  email?: string | null;

  experience_summary?: string | null;

  skills: string[];
}


export interface InterviewQuestion {
  category:
    | 'behavioral'
    | 'technical'
    | 'culture_fit';

  question: string;

  answer_outline: string[];
}


export interface InterviewSession {
  id: number;

  questions: InterviewQuestion[];
}


export interface AnswerFeedback {
  clarity: number;

  structure: number;

  relevance: number;

  notes: string;
}


export interface Analytics {
  total_applications: number;

  response_rate_pct: number;

  avg_time_to_response_days?: number | null;

  status_breakdown: Record<
    string,
    number
  >;

  application_volume_trend: {
    period: string;
    applications: number;
  }[];

  salary_benchmark?: {
    role: string;

    sample_size: number;

    avg_min?: number | null;

    avg_max?: number | null;

    source: string;
  } | null;
}
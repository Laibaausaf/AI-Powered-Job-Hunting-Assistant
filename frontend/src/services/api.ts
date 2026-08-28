const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  'http://127.0.0.1:8000'
).replace(/\/$/, '');

const TOKEN_KEY = 'clario_access_token';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export const authToken = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = authToken.get();
  const headers = new Headers(options.headers || {});

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  if (
    !(options.body instanceof FormData) &&
    options.body &&
    !headers.has('Content-Type')
  ) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(
    `${API_BASE_URL}${path}`,
    {
      ...options,
      headers,
    }
  );

  if (!response.ok) {
    let message = `Request failed (${response.status})`;

    try {
      const data = await response.json();
      message =
        data.detail ||
        data.message ||
        message;
    } catch {
      // Keep the default message.
    }

    throw new ApiError(
      message,
      response.status
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const api = {
  // ---------------------------------------------------------------
  // AUTH
  // ---------------------------------------------------------------

  register: (
    data: {
      email: string;
      password: string;
      full_name?: string;
    }
  ) =>
    request(
      '/auth/register',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    ),

  login: (
    data: {
      email: string;
      password: string;
    }
  ) =>
    request<{
      access_token: string;
      token_type: string;
    }>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    ),

  me: () =>
    request('/auth/me'),

  // ---------------------------------------------------------------
  // PROFILE
  // ---------------------------------------------------------------

  profile: () =>
    request('/profile'),

  uploadProfileResume: (file: File) => {
    const form = new FormData();
    form.append('file', file);

    return request<{
      file_name: string;
      resume_length_chars: number;
      extracted_skills: string[];
    }>(
      '/profile/resume',
      {
        method: 'POST',
        body: form,
      }
    );
  },

  uploadResume: (file: File) => {
    const form = new FormData();
    form.append('file', file);

    return request<{
      file_name: string;
      resume_length_chars: number;
      extracted_skills: string[];
    }>(
      '/profile/resume',
      {
        method: 'POST',
        body: form,
      }
    );
  },

  autofill: () =>
    request('/profile/autofill'),

  // ---------------------------------------------------------------
  // JOBS
  // ---------------------------------------------------------------

  searchJobs: (
    params: Record<
      string,
      string | number | boolean | undefined
    >
  ) => {
    const qs = new URLSearchParams();

    Object.entries(params).forEach(
      ([key, value]) => {
        if (
          value !== undefined &&
          value !== '' &&
          value !== false
        ) {
          qs.set(
            key,
            String(value)
          );
        }
      }
    );

    return request(
      `/jobs/search?${qs.toString()}`
    );
  },

  getJob: (
    id: string | number
  ) =>
    request(`/jobs/${id}`),

  // ---------------------------------------------------------------
  // APPLICATION TRACKER
  // ---------------------------------------------------------------

  saveApplication: (
    jobId: string | number,
    status = 'Saved',
  ) =>
    request(
      '/dashboard/applications',
      {
        method: 'POST',
        body: JSON.stringify({
          job_id: Number(jobId),
          status,
        }),
      }
    ),

  applications: () =>
    request(
      '/dashboard/applications'
    ),

  upcoming: () =>
    request(
      '/dashboard/applications/upcoming'
    ),

  updateApplication: (
    id: string | number,
    status: string,
    followUpDate?: string | null,
  ) =>
    request(
      `/dashboard/applications/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify({
          status,
          follow_up_date:
            followUpDate || null,
        }),
      }
    ),

  // ---------------------------------------------------------------
  // APPLICATION ASSISTANT
  // ---------------------------------------------------------------

  parseApplicationResume: (
    file: File
  ) => {
    const form = new FormData();
    form.append('file', file);

    return request<{
      file_name: string;
      resume_length_chars: number;
      extracted_skills: string[];
      resume_text: string;
    }>(
      '/applications/resume/parse',
      {
        method: 'POST',
        body: form,
      }
    );
  },

  analyzeApplicationResume: (
    resumeText: string
  ) =>
    request<{
      overall_score: number;
      ats_score: number;
      professional_summary: string;
      experience_level: string;
      likely_roles: string[];
      technical_skills: string[];
      soft_skills: string[];
      education: string[];
      certifications: string[];
      strengths: string[];
      weaknesses: string[];
      ats_issues: string[];
      formatting_issues: string[];
      missing_information: string[];
      vague_bullets: string[];
      recommendations: string[];
      suggested_summary: string;
    }>(
      '/applications/resume/analyze',
      {
        method: 'POST',
        body: JSON.stringify({
          resume_text: resumeText,
        }),
      }
    ),

  applicationAutofill: (
    resumeText: string
  ) =>
    request(
      '/applications/autofill',
      {
        method: 'POST',
        body: JSON.stringify({
          resume_text: resumeText,
        }),
      }
    ),

  tailor: (
    payload: {
      job_id?: number;
      job_description?: string;
      job_title?: string;
      company?: string;
      resume_text?: string;
    }
  ) =>
    request(
      '/applications/tailor',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),

  // ---------------------------------------------------------------
  // INTERVIEW
  // ---------------------------------------------------------------

  generateInterview: (
    payload: {
      job_id?: number;
      job_description?: string;
      num_questions?: number;
    }
  ) =>
    request(
      '/interview/generate',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),

  submitInterviewAnswer: (
    payload: {
      session_id: number;
      question_index: number;
      answer_text: string;
    }
  ) =>
    request(
      '/interview/answer',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),

  // ---------------------------------------------------------------
  // ANALYTICS
  // ---------------------------------------------------------------

  analytics: (
    role = 'Frontend Developer'
  ) =>
    request(
      `/analytics?role_for_benchmark=${encodeURIComponent(role)}`
    ),

  // ---------------------------------------------------------------
  // CAREER ASSISTANT
  // ---------------------------------------------------------------

  parseAssistantAttachment: (
    file: File
  ) => {
    const form = new FormData();
    form.append('file', file);

    return request<{
      file_name: string;
      text: string;
      character_count: number;
    }>(
      '/assistant/attachment',
      {
        method: 'POST',
        body: form,
      }
    );
  },

  chat: (
    history: {
      role: 'user' | 'assistant';
      content: string;
    }[],
    attachment?: {
      file_name: string;
      text: string;
    } | null
  ) =>
    request<{
      reply: string;
    }>(
      '/assistant/chat',
      {
        method: 'POST',
        body: JSON.stringify({
          history,
          attachment_name:
            attachment?.file_name || null,
          attachment_text:
            attachment?.text || null,
        }),
      }
    ),
};

export {
  API_BASE_URL
};
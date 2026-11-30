import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  Application,
  ApplicationStatus,
  Job,
  Profile,
  ScreenType,
  User,
} from '../types';

import {
  api,
  authToken,
} from '../services/api';


export interface ToastMessage {
  id: string;
  message: string;
  type?: 'success' | 'info' | 'alert';
}


interface AppContextType {
  currentScreen: ScreenType;
  setCurrentScreen: (screen: ScreenType) => void;

  user: User | null;
  profile: Profile | null;

  isAuthenticated: boolean;
  authLoading: boolean;

  login: (
    email: string,
    password: string
  ) => Promise<void>;

  register: (
    name: string,
    email: string,
    password: string
  ) => Promise<void>;

  logout: () => void;

  refreshProfile: () => Promise<void>;

  jobs: Job[];

  setJobs: React.Dispatch<
    React.SetStateAction<Job[]>
  >;

  selectedJob: Job | null;

  setSelectedJob: (
    job: Job | null
  ) => void;

  openJobDetails: (
    job: Job
  ) => void;

  startApplicationPrep: (
    job: Job
  ) => void;

  applications: Application[];

  refreshApplications: () => Promise<void>;

  saveJob: (
    job: Job
  ) => Promise<void>;

  applyToJob: (
    job: Job
  ) => Promise<void>;

  updateApplicationStatus: (
    appId: string,
    status: ApplicationStatus,
    followUpDate?: string | null
  ) => Promise<void>;

  toasts: ToastMessage[];

  showToast: (
    message: string,
    type?: ToastMessage['type']
  ) => void;

  removeToast: (
    id: string
  ) => void;
}


const AppContext =
  createContext<AppContextType | undefined>(
    undefined
  );


function initials(
  company: string
): string {
  return company
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase();
}


function makeDemoApplyUrl(
  job: Job
): string {
  const query =
    `${job.title} ${job.company} careers`;

  return (
    'https://www.google.com/search?q=' +
    encodeURIComponent(query)
  );
}


export function mapJobResult(
  item: any,
  savedIds = new Set<string>()
): Job {
  const jobData =
    item.job || item;

  const remote =
    String(
      jobData.remote || 'no'
    ).toLowerCase();

  let workMode: Job['workMode'] =
    'On-site';

  if (remote === 'yes') {
    workMode = 'Remote';
  }

  if (remote === 'hybrid') {
    workMode = 'Hybrid';
  }


  const levelMap: Record<
    string,
    Job['experienceLevel']
  > = {
    intern: 'Entry',
    entry: 'Entry',
    junior: 'Junior',
    mid: 'Mid',
    senior: 'Senior',
  };


  const salaryMin =
    Number(
      jobData.salary_min || 0
    );

  const salaryMax =
    Number(
      jobData.salary_max || 0
    );


  const salary =
    salaryMin || salaryMax
      ? `$${salaryMin.toLocaleString()} – $${salaryMax.toLocaleString()}`
      : 'Salary not listed';


  return {
    id:
      String(jobData.id),

    title:
      jobData.title,

    company:
      jobData.company,

    logo:
      initials(
        jobData.company
      ),

    location:
      jobData.location,

    workMode,

    salary,

    salaryMin,

    salaryMax,

    matchScore:
      Math.round(
        Number(
          item.match_score || 0
        )
      ),

    postedDate:
      jobData.posted_date,

    experienceLevel:
      levelMap[
        String(
          jobData.role_level
        ).toLowerCase()
      ] || 'Mid',

    description:
      jobData.description,

    matchingSkills:
      item.matching_skills || [],

    missingSkills:
      item.missing_skills || [],

    whyYouMatch:
      item.match_explanation ||
      'Upload a resume to calculate a personalized match score.',

    saved:
      savedIds.has(
        String(jobData.id)
      ),

    source:
      jobData.source || 'seed',

    applyUrl:
      jobData.apply_url ||
      jobData.source_url ||
      undefined,
  };
}


export function mapApplication(
  row: any
): Application {
  const jobData =
    row.job;

  const salaryMin =
    Number(
      jobData.salary_min || 0
    );

  const salaryMax =
    Number(
      jobData.salary_max || 0
    );

  const salary =
    salaryMin || salaryMax
      ? `$${salaryMin.toLocaleString()} – $${salaryMax.toLocaleString()}`
      : 'Salary not listed';


  return {
    id:
      String(row.id),

    jobId:
      String(jobData.id),

    title:
      jobData.title,

    company:
      jobData.company,

    location:
      jobData.location,

    salary,

    status:
      row.status,

    createdAt:
      row.created_at,

    lastUpdated:
      row.updated_at,

    followUpDate:
      row.follow_up_date,

    matchScore:
      Math.round(
        Number(
          row.match_score || 0
        )
      ),

    skillGaps:
      row.skill_gaps || [],

    coverLetter:
      row.cover_letter,
  };
}


export const AppProvider: React.FC<{
  children: React.ReactNode;
}> = ({
  children,
}) => {
  const [
    currentScreen,
    setCurrentScreen,
  ] = useState<ScreenType>(
    authToken.get()
      ? 'dashboard'
      : 'landing'
  );


  const [
    user,
    setUser,
  ] = useState<User | null>(
    null
  );


  const [
    profile,
    setProfile,
  ] = useState<Profile | null>(
    null
  );


  const [
    authLoading,
    setAuthLoading,
  ] = useState<boolean>(
    Boolean(
      authToken.get()
    )
  );


  const [
    jobs,
    setJobs,
  ] = useState<Job[]>(
    []
  );


  const [
    selectedJob,
    setSelectedJob,
  ] = useState<Job | null>(
    null
  );


  const [
    applications,
    setApplications,
  ] = useState<Application[]>(
    []
  );


  const [
    toasts,
    setToasts,
  ] = useState<ToastMessage[]>(
    []
  );


  const showToast = (
    message: string,
    type: ToastMessage['type'] = 'success'
  ) => {
    const id =
      `${Date.now()}-${Math.random()}`;

    setToasts(
      (previous) => [
        ...previous,
        {
          id,
          message,
          type,
        },
      ]
    );

    window.setTimeout(
      () => {
        setToasts(
          (previous) =>
            previous.filter(
              (toast) =>
                toast.id !== id
            )
        );
      },
      4000
    );
  };


  const removeToast = (
    id: string
  ) => {
    setToasts(
      (previous) =>
        previous.filter(
          (toast) =>
            toast.id !== id
        )
    );
  };


  const refreshProfile =
    async (): Promise<void> => {
      const response =
        await api.profile();

      const data =
        response as Profile;

      setProfile(
        data
      );
    };


  const refreshApplications =
    async (): Promise<void> => {
      const response =
        await api.applications();

      const rows =
        response as any[];

      const mapped =
        rows.map(
          mapApplication
        );

      setApplications(
        mapped
      );

      const trackedIds =
        new Set<string>(
          mapped.map(
            (application) =>
              application.jobId
          )
        );

      setJobs(
        (previous) =>
          previous.map(
            (job) => ({
              ...job,
              saved:
                trackedIds.has(
                  job.id
                ),
            })
          )
      );
    };


  const bootstrap =
    async (): Promise<void> => {
      try {
        const response =
          await api.me();

        const currentUser =
          response as User;

        setUser(
          currentUser
        );

        await Promise.all([
          refreshProfile(),
          refreshApplications(),
        ]);

      } catch {
        authToken.clear();

        setUser(
          null
        );

        setProfile(
          null
        );

        setApplications(
          []
        );

        setCurrentScreen(
          'landing'
        );

      } finally {
        setAuthLoading(
          false
        );
      }
    };


  useEffect(
    () => {
      if (
        authToken.get()
      ) {
        void bootstrap();
      }
    },
    []
  );


  const login =
    async (
      email: string,
      password: string
    ): Promise<void> => {
      const token =
        await api.login({
          email,
          password,
        });

      authToken.set(
        token.access_token
      );

      const response =
        await api.me();

      const currentUser =
        response as User;

      setUser(
        currentUser
      );

      await Promise.all([
        refreshProfile(),
        refreshApplications(),
      ]);

      setCurrentScreen(
        'dashboard'
      );
    };


  const register =
    async (
      name: string,
      email: string,
      password: string
    ): Promise<void> => {
      await api.register({
        email,
        password,
        full_name:
          name,
      });

      await login(
        email,
        password
      );
    };


  const logout =
    (): void => {
      authToken.clear();

      setUser(
        null
      );

      setProfile(
        null
      );

      setJobs(
        []
      );

      setApplications(
        []
      );

      setSelectedJob(
        null
      );

      setCurrentScreen(
        'landing'
      );
    };


  const openJobDetails = (
    job: Job
  ): void => {
    setSelectedJob(
      job
    );

    setCurrentScreen(
      'job-details'
    );
  };


  const startApplicationPrep = (
    job: Job
  ): void => {
    setSelectedJob(
      job
    );

    setCurrentScreen(
      'application-assistant'
    );
  };


  const saveJob =
    async (
      job: Job
    ): Promise<void> => {
      try {
        await api.saveApplication(
          job.id,
          'Saved'
        );

        await refreshApplications();

        setJobs(
          (previous) =>
            previous.map(
              (item) =>
                item.id === job.id
                  ? {
                      ...item,
                      saved: true,
                    }
                  : item
            )
        );

        showToast(
          `Saved ${job.title} to your tracker.`
        );

      } catch (
        error: any
      ) {
        showToast(
          error?.message ||
          'Could not save job.',
          'alert'
        );
      }
    };


  const applyToJob =
    async (
      job: Job
    ): Promise<void> => {
      try {
        await api.saveApplication(
          job.id,
          'Applied'
        );

        await refreshApplications();

        setJobs(
          (previous) =>
            previous.map(
              (item) =>
                item.id === job.id
                  ? {
                      ...item,
                      saved: true,
                    }
                  : item
            )
        );


        const targetUrl =
          job.applyUrl ||
          makeDemoApplyUrl(
            job
          );


        window.open(
          targetUrl,
          '_blank',
          'noopener,noreferrer'
        );


        showToast(
          `${job.title} marked as Applied.`
        );

      } catch (
        error: any
      ) {
        showToast(
          error?.message ||
          'Could not start application.',
          'alert'
        );
      }
    };


  const updateApplicationStatus =
    async (
      appId: string,
      status: ApplicationStatus,
      followUpDate?: string | null
    ): Promise<void> => {
      try {
        await api.updateApplication(
          appId,
          status,
          followUpDate
        );

        await refreshApplications();

        showToast(
          `Application updated to ${status}.`
        );

      } catch (
        error: any
      ) {
        showToast(
          error?.message ||
          'Could not update application.',
          'alert'
        );
      }
    };


  const value =
    useMemo<AppContextType>(
      () => ({
        currentScreen,
        setCurrentScreen,

        user,
        profile,

        isAuthenticated:
          Boolean(user),

        authLoading,

        login,
        register,
        logout,

        refreshProfile,

        jobs,
        setJobs,

        selectedJob,
        setSelectedJob,

        openJobDetails,
        startApplicationPrep,

        applications,
        refreshApplications,

        saveJob,
        applyToJob,
        updateApplicationStatus,

        toasts,
        showToast,
        removeToast,
      }),
      [
        currentScreen,
        user,
        profile,
        authLoading,
        jobs,
        selectedJob,
        applications,
        toasts,
      ]
    );


  return (
    <AppContext.Provider
      value={value}
    >
      {children}
    </AppContext.Provider>
  );
};


export const useApp =
  (): AppContextType => {
    const context =
      useContext(
        AppContext
      );

    if (!context) {
      throw new Error(
        'useApp must be used inside AppProvider'
      );
    }

    return context;
  };
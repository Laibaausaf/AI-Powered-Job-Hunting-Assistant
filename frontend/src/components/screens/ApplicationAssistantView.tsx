import React, {
  useState,
} from 'react';

import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Copy,
  FileText,
  GraduationCap,
  MessageCircle,
  Send,
  Sparkles,
  Target,
  Upload,
  WandSparkles,
  X,
} from 'lucide-react';

import {
  useApp,
} from '../../context/AppContext';

import {
  api,
} from '../../services/api';

import {
  AutoFillResult,
  TailorResult,
} from '../../types';

import {
  Button,
} from '../ui/Button';

import {
  Card,
} from '../ui/Card';

import {
  SkillBadge,
} from '../ui/SkillBadge';


interface ParsedApplicationResume {
  file_name: string;
  resume_length_chars: number;
  extracted_skills: string[];
  resume_text: string;
}


interface ResumeAnalysis {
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
}


interface CoachMessage {
  role: 'user' | 'assistant';
  content: string;
}


export const ApplicationAssistantView:
React.FC = () => {

  const {
    selectedJob,
    showToast,
    refreshApplications,
  } = useApp();


  const [
    file,
    setFile,
  ] = useState<File | null>(null);


  const [
    applicationResume,
    setApplicationResume,
  ] = useState<
    ParsedApplicationResume | null
  >(null);


  const [
    uploading,
    setUploading,
  ] = useState(false);


  const [
    jd,
    setJd,
  ] = useState(
    selectedJob?.description || ''
  );


  const [
    title,
    setTitle,
  ] = useState(
    selectedJob?.title || ''
  );


  const [
    company,
    setCompany,
  ] = useState(
    selectedJob?.company || ''
  );


  const [
    loading,
    setLoading,
  ] = useState(false);


  const [
    result,
    setResult,
  ] = useState<
    TailorResult | null
  >(null);


  const [
    coverLetter,
    setCoverLetter,
  ] = useState('');


  const [
    autofill,
    setAutofill,
  ] = useState<
    AutoFillResult | null
  >(null);


  const [
    analysis,
    setAnalysis,
  ] = useState<
    ResumeAnalysis | null
  >(null);


  const [
    analysisLoading,
    setAnalysisLoading,
  ] = useState(false);


  const [
    coachOpen,
    setCoachOpen,
  ] = useState(false);


  const [
    coachInput,
    setCoachInput,
  ] = useState('');


  const [
    coachLoading,
    setCoachLoading,
  ] = useState(false);


  const [
    coachMessages,
    setCoachMessages,
  ] = useState<CoachMessage[]>([
    {
      role: 'assistant',
      content:
        'I can help you improve this resume using only the facts already present in it. Ask me about your summary, bullets, ATS readiness, skills, education, or structure.',
    },
  ]);


  const upload = async () => {
    if (!file) {
      showToast(
        'Choose a resume first.',
        'alert'
      );

      return;
    }

    setUploading(true);

    try {
      const response =
        await api.parseApplicationResume(
          file
        ) as ParsedApplicationResume;

      setApplicationResume(
        response
      );

      setAutofill(null);
      setResult(null);
      setAnalysis(null);
      setCoverLetter('');
      setCoachOpen(false);

      setCoachMessages([
        {
          role: 'assistant',
          content:
            'I can help you improve this resume using only the facts already present in it. Ask me about your summary, bullets, ATS readiness, skills, education, or structure.',
        },
      ]);

      showToast(
        `Application resume parsed: ${response.extracted_skills.length} skills found.`
      );

    } catch (error: any) {
      showToast(
        error.message ||
        'Resume parsing failed.',
        'alert'
      );

    } finally {
      setUploading(false);
    }
  };


  const removeApplicationResume = () => {
    setFile(null);
    setApplicationResume(null);
    setResult(null);
    setAnalysis(null);
    setCoverLetter('');
    setAutofill(null);
    setCoachOpen(false);

    setCoachMessages([
      {
        role: 'assistant',
        content:
          'I can help you improve this resume using only the facts already present in it.',
      },
    ]);

    showToast(
      'Application resume removed.',
      'info'
    );
  };


  const analyzeResume = async () => {
    if (!applicationResume) {
      showToast(
        'Upload an application resume first.',
        'alert'
      );

      return;
    }

    setAnalysisLoading(true);

    try {
      const data =
        await api.analyzeApplicationResume(
          applicationResume.resume_text
        ) as ResumeAnalysis;

      setAnalysis(data);

      showToast(
        'Professional resume analysis completed.'
      );

    } catch (error: any) {
      showToast(
        error.message ||
        'Resume analysis failed.',
        'alert'
      );

    } finally {
      setAnalysisLoading(false);
    }
  };


  const tailor = async () => {
    if (!applicationResume) {
      showToast(
        'Upload a resume in Application Assistant first.',
        'alert'
      );

      return;
    }

    if (
      !selectedJob &&
      !jd.trim()
    ) {
      showToast(
        'Add a target job description.',
        'alert'
      );

      return;
    }

    setLoading(true);

    try {
      const payload =
        selectedJob
          ? {
              job_id:
                Number(selectedJob.id),
              resume_text:
                applicationResume.resume_text,
            }
          : {
              job_description: jd,
              job_title:
                title || 'Target Role',
              company:
                company || 'Target Company',
              resume_text:
                applicationResume.resume_text,
            };

      const data =
        await api.tailor(
          payload
        ) as TailorResult;

      setResult(data);

      setCoverLetter(
        data.cover_letter
      );

      await refreshApplications();

      showToast(
        'Application analysis completed.'
      );

    } catch (error: any) {
      showToast(
        error.message ||
        'AI tailoring failed.',
        'alert'
      );

    } finally {
      setLoading(false);
    }
  };


  const runAutofill = async () => {
    if (!applicationResume) {
      showToast(
        'Upload an application resume first.',
        'alert'
      );

      return;
    }

    try {
      const data =
        await api.applicationAutofill(
          applicationResume.resume_text
        ) as AutoFillResult;

      setAutofill(data);

      showToast(
        'Application fields populated from this application resume.'
      );

    } catch (error: any) {
      showToast(
        error.message ||
        'Autofill failed.',
        'alert'
      );
    }
  };


  const sendCoachMessage = async () => {
    const question =
      coachInput.trim();

    if (
      !question ||
      !applicationResume ||
      coachLoading
    ) {
      return;
    }

    const nextMessages: CoachMessage[] = [
      ...coachMessages,
      {
        role: 'user',
        content: question,
      },
    ];

    setCoachMessages(
      nextMessages
    );

    setCoachInput('');
    setCoachLoading(true);

    try {
      const response =
        await api.chat(
          nextMessages,
          {
            file_name:
              applicationResume.file_name,
            text:
              applicationResume.resume_text,
          }
        );

      setCoachMessages([
        ...nextMessages,
        {
          role: 'assistant',
          content: response.reply,
        },
      ]);

    } catch (error: any) {
      showToast(
        error.message ||
        'Resume coach failed.',
        'alert'
      );

    } finally {
      setCoachLoading(false);
    }
  };


  const copy = async (
    text: string,
  ) => {
    await navigator.clipboard.writeText(
      text
    );

    showToast(
      'Copied to clipboard.'
    );
  };


  return (
    <div className="space-y-6 pb-12">

      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-display">
          Application Assistant
        </h1>

        <p className="text-sm text-[#171A19]/60 mt-1">
          Analyze your resume, improve its quality, and tailor it to a target role.
        </p>

        <p className="text-xs text-[#174C45] mt-2 font-semibold">
          This resume is separate from your Profile resume.
        </p>
      </div>


      <div className="grid lg:grid-cols-2 gap-6">

        <Card className="p-6 bg-white">

          <div className="flex items-center gap-2 mb-4">
            <Upload className="w-5 h-5 text-[#174C45]" />

            <h2 className="font-bold">
              1. Application resume
            </h2>
          </div>


          <p className="text-xs text-[#171A19]/55 mb-4">
            Upload PDF, DOCX, or TXT. This resume is used only inside Application Assistant and does not replace your Profile resume.
          </p>


          {!applicationResume && (
            <>
              <input
                type="file"
                accept=".pdf,.docx,.txt"
                onChange={(event) =>
                  setFile(
                    event.target.files?.[0] ||
                    null
                  )
                }
                className="w-full text-sm file:mr-3 file:px-3 file:py-2 file:rounded-lg file:border-0 file:bg-[#F6F4EE] file:font-semibold"
              />

              <Button
                size="sm"
                className="mt-4"
                onClick={upload}
                isLoading={uploading}
                disabled={!file}
              >
                Upload & parse
              </Button>
            </>
          )}


          {applicationResume && (
            <div className="rounded-2xl border border-[#B9DED1] bg-[#B9DED1]/15 p-4">

              <div className="flex items-start justify-between gap-3">

                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[#174C45] mt-0.5" />

                  <div>
                    <div className="text-sm font-bold">
                      {applicationResume.file_name}
                    </div>

                    <div className="text-xs text-[#171A19]/55 mt-1">
                      {applicationResume.resume_length_chars.toLocaleString()} characters parsed
                    </div>
                  </div>
                </div>


                <button
                  type="button"
                  onClick={removeApplicationResume}
                  className="p-1.5 rounded-lg hover:bg-white"
                  title="Remove application resume"
                >
                  <X className="w-4 h-4 text-[#171A19]/50" />
                </button>

              </div>


              {applicationResume.extracted_skills.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {applicationResume.extracted_skills.map(
                    (skill) => (
                      <SkillBadge
                        key={skill}
                        skill={skill}
                        type="matched"
                        size="sm"
                      />
                    )
                  )}
                </div>
              )}


              <Button
                className="mt-5 w-full"
                onClick={analyzeResume}
                isLoading={analysisLoading}
                icon={
                  <Sparkles className="w-4 h-4" />
                }
              >
                Analyze Resume with AI
              </Button>

            </div>
          )}

        </Card>


        <Card className="p-6 bg-white">

          <div className="flex items-center gap-2 mb-4">
            <FileText className="w-5 h-5 text-[#174C45]" />

            <h2 className="font-bold">
              2. Target job
            </h2>
          </div>


          {selectedJob ? (
            <div className="rounded-2xl bg-[#FAF9F5] border border-[#171A19]/10 p-4">

              <div className="font-bold">
                {selectedJob.title}
              </div>

              <div className="text-sm text-[#171A19]/60">
                {selectedJob.company}
              </div>

              <p className="text-xs text-[#171A19]/55 mt-3 line-clamp-4">
                {selectedJob.description}
              </p>

            </div>
          ) : (
            <div className="space-y-3">

              <div className="grid sm:grid-cols-2 gap-3">

                <input
                  value={title}
                  onChange={(event) =>
                    setTitle(
                      event.target.value
                    )
                  }
                  placeholder="Job title"
                  className="px-3 py-2 rounded-xl border border-[#171A19]/10"
                />

                <input
                  value={company}
                  onChange={(event) =>
                    setCompany(
                      event.target.value
                    )
                  }
                  placeholder="Company"
                  className="px-3 py-2 rounded-xl border border-[#171A19]/10"
                />

              </div>


              <textarea
                value={jd}
                onChange={(event) =>
                  setJd(
                    event.target.value
                  )
                }
                rows={8}
                placeholder="Paste the job description here…"
                className="w-full px-3 py-3 rounded-xl border border-[#171A19]/10 resize-y"
              />

            </div>
          )}


          <Button
            className="mt-4 w-full"
            onClick={tailor}
            isLoading={loading}
            disabled={!applicationResume}
            icon={
              <WandSparkles className="w-4 h-4" />
            }
          >
            Analyze & tailor application
          </Button>

        </Card>

      </div>


      {analysis && (
        <div className="space-y-6">

          <Card className="p-6 bg-white">

            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">

              <div>
                <h2 className="text-xl font-extrabold">
                  Professional resume review
                </h2>

                <p className="text-sm text-[#171A19]/55 mt-1">
                  Recruiter-style quality and ATS assessment.
                </p>
              </div>


              <Button
                onClick={() =>
                  setCoachOpen(
                    !coachOpen
                  )
                }
                icon={
                  <MessageCircle className="w-4 h-4" />
                }
              >
                Improve my resume with AI
              </Button>

            </div>


            <div className="grid sm:grid-cols-3 gap-4">

              <div className="rounded-2xl bg-[#F6F4EE] p-5">
                <div className="text-xs font-bold text-[#171A19]/55">
                  OVERALL SCORE
                </div>

                <div className="text-4xl font-extrabold mt-2 text-[#174C45]">
                  {analysis.overall_score}
                  <span className="text-base text-[#171A19]/40">
                    /100
                  </span>
                </div>
              </div>


              <div className="rounded-2xl bg-[#F6F4EE] p-5">
                <div className="text-xs font-bold text-[#171A19]/55">
                  ATS SCORE
                </div>

                <div className="text-4xl font-extrabold mt-2 text-[#174C45]">
                  {analysis.ats_score}
                  <span className="text-base text-[#171A19]/40">
                    /100
                  </span>
                </div>
              </div>


              <div className="rounded-2xl bg-[#F6F4EE] p-5">
                <div className="text-xs font-bold text-[#171A19]/55">
                  EXPERIENCE LEVEL
                </div>

                <div className="text-xl font-extrabold mt-3">
                  {analysis.experience_level}
                </div>
              </div>

            </div>

          </Card>


          <div className="grid lg:grid-cols-2 gap-6">

            <Card className="p-6 bg-white">

              <div className="flex items-center gap-2 mb-3">
                <Bot className="w-5 h-5 text-[#174C45]" />

                <h2 className="font-bold">
                  Recruiter summary
                </h2>
              </div>

              <p className="text-sm leading-7 text-[#171A19]/75">
                {analysis.professional_summary}
              </p>

            </Card>


            <Card className="p-6 bg-white">

              <div className="flex items-center gap-2 mb-3">
                <Target className="w-5 h-5 text-[#174C45]" />

                <h2 className="font-bold">
                  Likely target roles
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {analysis.likely_roles.map(
                  (role) => (
                    <SkillBadge
                      key={role}
                      skill={role}
                      type="matched"
                    />
                  )
                )}
              </div>

            </Card>

          </div>


          <div className="grid lg:grid-cols-2 gap-6">

            <AnalysisList
              title="Strengths"
              items={analysis.strengths}
              positive
            />

            <AnalysisList
              title="Weaknesses & improvement areas"
              items={analysis.weaknesses}
            />

            <AnalysisList
              title="ATS issues"
              items={analysis.ats_issues}
            />

            <AnalysisList
              title="Formatting & structure issues"
              items={analysis.formatting_issues}
            />

            <AnalysisList
              title="Missing information"
              items={analysis.missing_information}
            />

            <AnalysisList
              title="Vague or weak bullets"
              items={analysis.vague_bullets}
            />

          </div>


          <Card className="p-6 bg-white">

            <h2 className="font-bold mb-4">
              Technical skills detected
            </h2>

            <div className="flex flex-wrap gap-2">
              {analysis.technical_skills.map(
                (skill) => (
                  <SkillBadge
                    key={skill}
                    skill={skill}
                    type="matched"
                  />
                )
              )}
            </div>

          </Card>


          {(analysis.education.length > 0 ||
            analysis.certifications.length > 0) && (
            <Card className="p-6 bg-white">

              <div className="flex items-center gap-2 mb-4">
                <GraduationCap className="w-5 h-5 text-[#174C45]" />

                <h2 className="font-bold">
                  Education & certifications
                </h2>
              </div>

              <div className="space-y-2 text-sm">

                {analysis.education.map(
                  (item, index) => (
                    <div key={`education-${index}`}>
                      {item}
                    </div>
                  )
                )}

                {analysis.certifications.map(
                  (item, index) => (
                    <div key={`certification-${index}`}>
                      {item}
                    </div>
                  )
                )}

              </div>

            </Card>
          )}


          <Card className="p-6 bg-white">

            <h2 className="font-bold mb-4">
              Highest-impact recommendations
            </h2>

            <div className="space-y-3">
              {analysis.recommendations.map(
                (item, index) => (
                  <div
                    key={index}
                    className="flex gap-3 rounded-xl bg-[#FAF9F5] p-3"
                  >
                    <span className="font-bold text-[#174C45]">
                      {index + 1}.
                    </span>

                    <p className="text-sm leading-6">
                      {item}
                    </p>
                  </div>
                )
              )}
            </div>

          </Card>


          <Card className="p-6 bg-white">

            <div className="flex flex-wrap justify-between items-center gap-3 mb-4">

              <div>
                <h2 className="font-bold">
                  Suggested professional summary
                </h2>

                <p className="text-xs text-[#171A19]/50 mt-1">
                  Uses only facts found in your resume.
                </p>
              </div>


              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  copy(
                    analysis.suggested_summary
                  )
                }
                icon={
                  <Copy className="w-3.5 h-3.5" />
                }
              >
                Copy
              </Button>

            </div>

            <p className="rounded-2xl bg-[#FAF9F5] p-4 text-sm leading-7">
              {analysis.suggested_summary}
            </p>

          </Card>


          {coachOpen && (
            <Card className="p-6 bg-white">

              <div className="flex items-center gap-2 mb-2">
                <MessageCircle className="w-5 h-5 text-[#174C45]" />

                <h2 className="font-bold">
                  Resume Improvement Coach
                </h2>
              </div>

              <p className="text-xs text-[#171A19]/55 mb-5">
                The coach receives this application resume as context and is instructed not to invent experience or qualifications.
              </p>


              <div className="rounded-2xl border border-[#171A19]/10 bg-[#FAF9F5] p-4 max-h-96 overflow-y-auto space-y-3">

                {coachMessages.map(
                  (message, index) => (
                    <div
                      key={index}
                      className={
                        message.role === 'user'
                          ? 'ml-auto max-w-[85%] rounded-2xl bg-[#174C45] text-white p-3 text-sm leading-6'
                          : 'mr-auto max-w-[85%] rounded-2xl bg-white border border-[#171A19]/10 p-3 text-sm leading-6'
                      }
                    >
                      {message.content}
                    </div>
                  )
                )}


                {coachLoading && (
                  <div className="text-xs text-[#171A19]/50">
                    Clario is reviewing your resume…
                  </div>
                )}

              </div>


              <div className="flex gap-2 mt-4">

                <textarea
                  value={coachInput}
                  onChange={(event) =>
                    setCoachInput(
                      event.target.value
                    )
                  }
                  onKeyDown={(event) => {
                    if (
                      event.key === 'Enter' &&
                      !event.shiftKey
                    ) {
                      event.preventDefault();
                      sendCoachMessage();
                    }
                  }}
                  rows={2}
                  placeholder="Example: Rewrite my summary, improve my project bullets, or explain my ATS weaknesses…"
                  className="flex-1 px-3 py-3 rounded-xl border border-[#171A19]/10 resize-none text-sm"
                />

                <Button
                  onClick={sendCoachMessage}
                  disabled={
                    !coachInput.trim() ||
                    coachLoading
                  }
                  icon={
                    <Send className="w-4 h-4" />
                  }
                >
                  Send
                </Button>

              </div>

            </Card>
          )}

        </div>
      )}


      {result && (
        <div className="space-y-6">

          <div className="grid lg:grid-cols-2 gap-6">

            <Card className="p-6 bg-white">

              <div className="flex items-center justify-between mb-4">

                <h2 className="font-bold">
                  Skill & keyword gaps
                </h2>

                <span className="text-xs font-bold text-[#174C45]">
                  {result.skill_gaps.length} gaps
                </span>

              </div>


              <div className="flex flex-wrap gap-2">
                {result.skill_gaps.map(
                  (gap, index) => (
                    <SkillBadge
                      key={`${gap}-${index}`}
                      skill={gap}
                      type="missing"
                    />
                  )
                )}
              </div>

            </Card>


            <Card className="p-6 bg-white">

              <h2 className="font-bold mb-4">
                Resume bullet suggestions
              </h2>


              <div className="space-y-3">
                {result.resume_bullet_suggestions.map(
                  (bullet, index) => (
                    <div
                      key={index}
                      className="p-3 rounded-xl bg-[#FAF9F5] border border-[#171A19]/10 flex gap-3"
                    >
                      <span className="text-xs font-bold text-[#174C45]">
                        {index + 1}
                      </span>

                      <p className="text-sm leading-relaxed flex-1">
                        {bullet}
                      </p>

                      <button
                        onClick={() =>
                          copy(bullet)
                        }
                      >
                        <Copy className="w-4 h-4 text-[#171A19]/40" />
                      </button>
                    </div>
                  )
                )}
              </div>

            </Card>

          </div>


          <Card className="p-6 bg-white">

            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">

              <div>
                <h2 className="font-bold">
                  Editable cover letter
                </h2>

                <p className="text-xs text-[#171A19]/50 mt-1">
                  {result.cover_letter_word_count} words • target: 250–400
                </p>
              </div>


              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  copy(
                    coverLetter
                  )
                }
                icon={
                  <Copy className="w-3.5 h-3.5" />
                }
              >
                Copy
              </Button>

            </div>


            <textarea
              value={coverLetter}
              onChange={(event) =>
                setCoverLetter(
                  event.target.value
                )
              }
              rows={16}
              className="w-full p-4 rounded-2xl bg-[#FAF9F5] border border-[#171A19]/10 text-sm leading-7 resize-y"
            />

          </Card>

        </div>
      )}


      <Card className="p-6 bg-white">

        <div className="flex flex-wrap gap-3 justify-between items-center">

          <div>
            <h2 className="font-bold">
              Demo application autofill
            </h2>

            <p className="text-xs text-[#171A19]/55 mt-1">
              Populate fields from this application resume rather than your Profile resume.
            </p>
          </div>


          <Button
            size="sm"
            onClick={runAutofill}
            disabled={!applicationResume}
            icon={
              <Sparkles className="w-3.5 h-3.5" />
            }
          >
            Autofill from this resume
          </Button>

        </div>


        {autofill && (
          <div className="mt-5 grid sm:grid-cols-2 gap-4">

            <label className="text-xs font-bold">
              Name

              <input
                readOnly
                value={
                  autofill.name || ''
                }
                className="mt-1 w-full px-3 py-2 rounded-xl bg-[#FAF9F5] border border-[#171A19]/10 font-normal"
              />
            </label>


            <label className="text-xs font-bold">
              Email

              <input
                readOnly
                value={
                  autofill.email || ''
                }
                className="mt-1 w-full px-3 py-2 rounded-xl bg-[#FAF9F5] border border-[#171A19]/10 font-normal"
              />
            </label>


            <label className="text-xs font-bold sm:col-span-2">
              Experience

              <textarea
                readOnly
                value={
                  autofill.experience_summary ||
                  ''
                }
                className="mt-1 w-full px-3 py-2 rounded-xl bg-[#FAF9F5] border border-[#171A19]/10 font-normal"
              />
            </label>


            <div className="sm:col-span-2 flex flex-wrap gap-2">

              {autofill.skills.map(
                (skill) => (
                  <SkillBadge
                    key={skill}
                    skill={skill}
                    type="matched"
                  />
                )
              )}

            </div>

          </div>
        )}

      </Card>

    </div>
  );
};


interface AnalysisListProps {
  title: string;
  items: string[];
  positive?: boolean;
}


const AnalysisList:
React.FC<AnalysisListProps> = ({
  title,
  items,
  positive = false,
}) => {

  return (
    <Card className="p-6 bg-white">

      <div className="flex items-center gap-2 mb-4">

        {positive ? (
          <CheckCircle2 className="w-5 h-5 text-[#174C45]" />
        ) : (
          <AlertTriangle className="w-5 h-5 text-[#8A5A20]" />
        )}

        <h2 className="font-bold">
          {title}
        </h2>

      </div>


      {items.length === 0 ? (
        <p className="text-sm text-[#171A19]/45">
          Nothing significant detected.
        </p>
      ) : (
        <div className="space-y-3">

          {items.map(
            (item, index) => (
              <div
                key={index}
                className="flex gap-3 text-sm leading-6"
              >
                <span className="font-bold text-[#174C45]">
                  {index + 1}.
                </span>

                <span>
                  {item}
                </span>
              </div>
            )
          )}

        </div>
      )}

    </Card>
  );
};
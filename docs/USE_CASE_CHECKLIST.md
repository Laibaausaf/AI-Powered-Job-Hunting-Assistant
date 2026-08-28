# Judging use-case checklist

## UC-1 — Job search

- Enter `entry-level frontend developer jobs, remote, using React`.
- Use the four visible structured filters: location/remote, role level, minimum salary, posted date.
- Backend `/jobs/search` performs the search and ranking.
- With a parsed resume, each result includes `match_score`, `matching_skills`, `missing_skills`, and a match explanation.
- Change the query (for example to `data analyst SQL Python`) and verify the result set changes.

## UC-2 — Resume + job description

- Upload PDF/DOCX/TXT through Application Assistant or Profile.
- Select a searched job or paste a job description.
- Call `/applications/tailor`.
- UI shows >=5 gap items and >=5 resume bullet suggestions.
- Editable cover letter reports its word count; Claude prompt enforces 250–400 words and job/company-specific content.
- `Autofill from resume` calls `/profile/autofill` and fills name/email/experience/skills.

## UC-3 — Interview preparation

- Select a job or paste a JD.
- `/interview/generate` requests at least 8 questions and validates all 3 categories.
- The UI displays category counts and strong-answer outlines.
- Answer questions sequentially. `/interview/answer` persists the answer and returns clarity, structure, relevance, and notes.
- Complete at least 3 answers.

## UC-4 — Tracking

- Save jobs from search to create persistent Application rows.
- Tracker supports Saved, Applied, Interviewing, Offer, Rejected, Closed.
- Add/update follow-up dates.
- Dashboard/Tracker data comes from SQLite and survives refresh/re-login.
- Summary cards show counts per status.

## UC-5 — Analytics

- `/analytics` recomputes from the current user's tracked data on every call.
- UI shows total applications, response rate, average time to response.
- Four-week application volume trend is computed from application creation timestamps.
- Salary benchmark is derived from the synthetic seed dataset and clearly labeled sample/mock data.

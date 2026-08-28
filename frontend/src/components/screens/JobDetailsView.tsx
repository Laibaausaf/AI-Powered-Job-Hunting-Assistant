import React from 'react';

import {
  ArrowLeft,
  Bookmark,
  Sparkles,
  MapPin,
  ExternalLink,
} from 'lucide-react';

import {
  useApp,
} from '../../context/AppContext';

import {
  Button,
} from '../ui/Button';

import {
  Card,
} from '../ui/Card';

import {
  MatchScore,
} from '../ui/MatchScore';

import {
  SkillBadge,
} from '../ui/SkillBadge';


export const JobDetailsView: React.FC = () => {
  const {
    selectedJob: job,
    setCurrentScreen,
    saveJob,
    startApplicationPrep,
    applyToJob,
  } = useApp();


  if (!job) {
    return (
      <Card className="p-10 text-center">
        Select a job from Find Jobs first.
      </Card>
    );
  }


  return (
    <div className="space-y-6 pb-12">

      {/* BACK BUTTON */}

      <button
        type="button"
        onClick={() =>
          setCurrentScreen(
            'find-jobs'
          )
        }
        className="
          text-sm
          text-[#171A19]/60
          flex
          items-center
          gap-2
          hover:text-[#174C45]
        "
      >
        <ArrowLeft className="w-4 h-4" />

        Back to jobs
      </button>


      {/* JOB HEADER */}

      <Card className="p-7 bg-white">

        <div
          className="
            flex
            flex-col
            lg:flex-row
            gap-6
            justify-between
          "
        >

          <div>

            <div className="flex items-center gap-3">

              <div
                className="
                  w-14
                  h-14
                  rounded-2xl
                  bg-[#171A19]
                  text-white
                  grid
                  place-items-center
                  font-bold
                "
              >
                {job.logo}
              </div>


              <div>

                <h1
                  className="
                    text-2xl
                    sm:text-3xl
                    font-extrabold
                    font-display
                  "
                >
                  {job.title}
                </h1>

                <p
                  className="
                    text-sm
                    text-[#171A19]/60
                    mt-1
                  "
                >
                  {job.company}
                </p>

              </div>

            </div>


            <div
              className="
                mt-5
                flex
                flex-wrap
                gap-3
                text-sm
                text-[#171A19]/60
              "
            >

              <span className="flex gap-1 items-center">
                <MapPin className="w-4 h-4" />

                {job.location}
              </span>

              <span>
                {job.workMode}
              </span>

              <span>
                {job.experienceLevel}
              </span>

              <span>
                {job.salary}
              </span>

            </div>

          </div>


          {/* ACTION BUTTONS */}

          <div
            className="
              flex
              flex-wrap
              items-start
              gap-2
            "
          >

            <MatchScore
              score={job.matchScore}
              size="lg"
            />


            <Button
              variant="secondary"
              onClick={() =>
                saveJob(job)
              }
              disabled={job.saved}
              icon={
                <Bookmark className="w-4 h-4" />
              }
            >
              {job.saved
                ? 'Saved'
                : 'Save'}
            </Button>


            <Button
              variant="secondary"
              onClick={() =>
                startApplicationPrep(job)
              }
              icon={
                <Sparkles className="w-4 h-4" />
              }
            >
              Prepare application
            </Button>


            <Button
              onClick={() =>
                applyToJob(job)
              }
              icon={
                <ExternalLink className="w-4 h-4" />
              }
            >
              Apply
            </Button>

          </div>

        </div>

      </Card>


      {/* MAIN CONTENT */}

      <div
        className="
          grid
          lg:grid-cols-[1.5fr_.8fr]
          gap-6
        "
      >

        {/* JOB DESCRIPTION */}

        <Card className="p-7 bg-white">

          <h2 className="text-lg font-bold mb-4">
            Job description
          </h2>

          <p
            className="
              whitespace-pre-line
              text-sm
              leading-7
              text-[#171A19]/75
            "
          >
            {job.description}
          </p>

        </Card>


        {/* RIGHT COLUMN */}

        <div className="space-y-5">

          <Card className="p-5 bg-white">

            <h3 className="font-bold mb-3">
              Why this matches you
            </h3>

            <p
              className="
                text-sm
                text-[#171A19]/65
                leading-relaxed
              "
            >
              {job.whyYouMatch}
            </p>

          </Card>


          <Card className="p-5 bg-white">

            <h3 className="font-bold mb-3">
              Skill comparison
            </h3>


            <div className="flex flex-wrap gap-2">

              {job.matchingSkills.map(
                (skill) => (
                  <SkillBadge
                    key={`matched-${skill}`}
                    skill={skill}
                    type="matched"
                  />
                )
              )}


              {job.missingSkills.map(
                (skill) => (
                  <SkillBadge
                    key={`missing-${skill}`}
                    skill={skill}
                    type="missing"
                  />
                )
              )}

            </div>

          </Card>


          {/* DATA SOURCE NOTICE */}

          <Card
            className="
              p-4
              bg-[#FAF9F5]
            "
          >

            <p
              className="
                text-xs
                text-[#171A19]/50
                leading-relaxed
              "
            >
              {job.source === 'seed'
                ? (
                  <>
                    <strong>Demo listing.</strong>{' '}
                    This role comes from Clario&apos;s
                    synthetic job dataset. The Apply
                    button opens an external careers
                    search rather than pretending this
                    is a real employer application URL.
                  </>
                )
                : (
                  <>
                    Data source: {job.source}
                  </>
                )}
            </p>

          </Card>

        </div>

      </div>

    </div>
  );
};
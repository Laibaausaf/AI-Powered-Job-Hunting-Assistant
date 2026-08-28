import React, {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  Search,
  Bookmark,
  Sparkles,
  MapPin,
  SlidersHorizontal,
  ExternalLink,
} from 'lucide-react';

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

import {
  useApp,
  mapJobResult,
} from '../../context/AppContext';

import {
  api,
} from '../../services/api';


export const FindJobsView: React.FC = () => {
  const {
    jobs,
    setJobs,
    applications,
    saveJob,
    applyToJob,
    openJobDetails,
    startApplicationPrep,
    showToast,
  } = useApp();

  const [
    query,
    setQuery,
  ] = useState(
    'entry-level frontend developer React'
  );

  const [
    location,
    setLocation,
  ] = useState(
    ''
  );

  const [
    workMode,
    setWorkMode,
  ] = useState(
    'All'
  );

  const [
    level,
    setLevel,
  ] = useState(
    'entry'
  );

  const [
    salaryMin,
    setSalaryMin,
  ] = useState(
    ''
  );

  const [
    postedDays,
    setPostedDays,
  ] = useState(
    '30'
  );

  const [
    sort,
    setSort,
  ] = useState<
    | 'relevance'
    | 'match'
    | 'salary'
    | 'recent'
  >(
    'relevance'
  );

  const [
    loading,
    setLoading,
  ] = useState(
    false
  );


  const runSearch = async () => {
    setLoading(
      true
    );

    try {
      const rows =
        await api.searchJobs({
          query,

          location,

          remote_only:
            workMode === 'Remote'
              ? true
              : undefined,

          role_level:
            level === 'all'
              ? undefined
              : level,

          salary_min:
            salaryMin
              ? Number(
                  salaryMin
                )
              : undefined,

          posted_after_days:
            postedDays === 'all'
              ? undefined
              : Number(
                  postedDays
                ),

          limit:
            40,
        }) as any[];


      const saved =
        new Set<string>(
          applications.map(
            (application) =>
              application.jobId
          )
        );


      let mapped =
        rows.map(
          (row) =>
            mapJobResult(
              row,
              saved
            )
        );


      if (
        workMode === 'Hybrid'
      ) {
        mapped =
          mapped.filter(
            (job) =>
              job.workMode
              === 'Hybrid'
          );
      }


      if (
        workMode === 'On-site'
      ) {
        mapped =
          mapped.filter(
            (job) =>
              job.workMode
              === 'On-site'
          );
      }


      setJobs(
        mapped
      );

    } catch (
      error: any
    ) {
      showToast(
        error.message ||
        'Could not search jobs',
        'alert'
      );

    } finally {
      setLoading(
        false
      );
    }
  };


  useEffect(
    () => {
      if (
        !jobs.length
      ) {
        void runSearch();
      }
    },
    []
  );


  const shown =
    useMemo(
      () => {
        if (
          sort === 'relevance'
        ) {
          return jobs;
        }

        return [
          ...jobs
        ].sort(
          (
            a,
            b
          ) => {
            if (
              sort === 'match'
            ) {
              return (
                b.matchScore
                - a.matchScore
              );
            }

            if (
              sort === 'salary'
            ) {
              return (
                b.salaryMax
                - a.salaryMax
              );
            }

            return (
              new Date(
                b.postedDate
              ).getTime()
              -
              new Date(
                a.postedDate
              ).getTime()
            );
          }
        );
      },
      [
        jobs,
        sort,
      ]
    );


  return (
    <div className="space-y-6 pb-12">

      {/* SEARCH + FILTERS */}

      <Card className="p-6 bg-white space-y-4">

        <div className="flex flex-col md:flex-row gap-3">

          <div className="relative flex-1">

            <Search
              className="
                w-5
                h-5
                absolute
                left-4
                top-1/2
                -translate-y-1/2
                text-[#171A19]/35
              "
            />

            <input
              value={query}
              onChange={
                (event) =>
                  setQuery(
                    event.target.value
                  )
              }
              onKeyDown={
                (event) => {
                  if (
                    event.key
                    === 'Enter'
                  ) {
                    void runSearch();
                  }
                }
              }
              className="
                w-full
                pl-12
                pr-4
                py-3
                rounded-2xl
                bg-[#FAF9F5]
                border
                border-[#171A19]/10
                focus:outline-none
                focus:ring-2
                focus:ring-[#174C45]/20
              "
              placeholder="e.g. remote junior data analyst SQL Python"
            />

          </div>


          <Button
            onClick={() =>
              void runSearch()
            }
            isLoading={loading}
            icon={
              <Search className="w-4 h-4" />
            }
          >
            Search jobs
          </Button>

        </div>


        <div className="pt-4 border-t border-[#171A19]/10">

          <div className="flex items-center gap-2 mb-3 text-xs font-bold text-[#171A19]/55 uppercase">

            <SlidersHorizontal className="w-4 h-4" />

            4 required filters

          </div>


          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">

            <label className="text-xs font-semibold text-[#171A19]/65">
              Location

              <input
                value={location}
                onChange={
                  (event) =>
                    setLocation(
                      event.target.value
                    )
                }
                placeholder="Any city"
                className="
                  mt-1
                  w-full
                  px-3
                  py-2.5
                  rounded-xl
                  border
                  border-[#171A19]/10
                  bg-[#FAF9F5]
                "
              />
            </label>


            <label className="text-xs font-semibold text-[#171A19]/65">
              Remote / work mode

              <select
                value={workMode}
                onChange={
                  (event) =>
                    setWorkMode(
                      event.target.value
                    )
                }
                className="
                  mt-1
                  w-full
                  px-3
                  py-2.5
                  rounded-xl
                  border
                  border-[#171A19]/10
                  bg-[#FAF9F5]
                "
              >
                <option>
                  All
                </option>

                <option>
                  Remote
                </option>

                <option>
                  Hybrid
                </option>

                <option>
                  On-site
                </option>
              </select>
            </label>


            <label className="text-xs font-semibold text-[#171A19]/65">
              Role level

              <select
                value={level}
                onChange={
                  (event) =>
                    setLevel(
                      event.target.value
                    )
                }
                className="
                  mt-1
                  w-full
                  px-3
                  py-2.5
                  rounded-xl
                  border
                  border-[#171A19]/10
                  bg-[#FAF9F5]
                "
              >
                <option value="all">
                  All
                </option>

                <option value="intern">
                  Intern
                </option>

                <option value="entry">
                  Entry
                </option>

                <option value="mid">
                  Mid
                </option>

                <option value="senior">
                  Senior
                </option>
              </select>
            </label>


            <label className="text-xs font-semibold text-[#171A19]/65">
              Minimum salary

              <select
                value={salaryMin}
                onChange={
                  (event) =>
                    setSalaryMin(
                      event.target.value
                    )
                }
                className="
                  mt-1
                  w-full
                  px-3
                  py-2.5
                  rounded-xl
                  border
                  border-[#171A19]/10
                  bg-[#FAF9F5]
                "
              >
                <option value="">
                  Any
                </option>

                <option value="50000">
                  $50k+
                </option>

                <option value="75000">
                  $75k+
                </option>

                <option value="100000">
                  $100k+
                </option>

                <option value="125000">
                  $125k+
                </option>
              </select>
            </label>


            <label className="text-xs font-semibold text-[#171A19]/65">
              Posted date

              <select
                value={postedDays}
                onChange={
                  (event) =>
                    setPostedDays(
                      event.target.value
                    )
                }
                className="
                  mt-1
                  w-full
                  px-3
                  py-2.5
                  rounded-xl
                  border
                  border-[#171A19]/10
                  bg-[#FAF9F5]
                "
              >
                <option value="7">
                  Past week
                </option>

                <option value="30">
                  Past month
                </option>

                <option value="60">
                  Past 60 days
                </option>

                <option value="all">
                  Any time
                </option>
              </select>
            </label>

          </div>

        </div>

      </Card>


      {/* RESULT HEADER */}

      <div className="flex flex-wrap gap-3 items-center justify-between">

        <div>

          <h2 className="text-xl font-bold font-display">
            {shown.length} relevant roles
          </h2>

          <p className="text-xs text-[#171A19]/55 mt-1">
            Source: synthetic 250-job demo dataset. Match scores are computed against your uploaded resume.
          </p>

        </div>


        <select
          value={sort}
          onChange={(event) =>
              setSort(
                event.target.value as
                'relevance' |
                'match' |
                'salary' |
                'recent'
              )
          }
          className="
            px-3
            py-2
            rounded-xl
            border
            border-[#171A19]/10
            bg-white
            text-xs
            font-semibold
          "
        >
          <option value="relevance">
            Most relevant
          </option>

          <option value="match">
            Highest match
          </option>

          <option value="recent">
            Most recent
          </option>

          <option value="salary">
            Highest salary
          </option>
        </select>

      </div>


      {/* JOB RESULTS */}

      {loading ? (

        <Card className="p-12 text-center">
          Searching the job dataset…
        </Card>

      ) : shown.length === 0 ? (

        <Card className="p-12 text-center">

          <h3 className="font-bold">
            No roles matched those filters.
          </h3>

          <p className="text-sm text-[#171A19]/60 mt-2">
            Try broadening the role level, date, or location.
          </p>

        </Card>

      ) : (

        <div className="space-y-4">

          {shown.map(
            (job) => (
              <Card
                key={job.id}
                hoverEffect
                className="
                  p-6
                  bg-white
                  flex
                  flex-col
                  lg:flex-row
                  lg:items-center
                  gap-5
                "
              >

                {/* JOB INFO */}

                <div className="flex gap-4 flex-1 min-w-0">

                  <div
                    className="
                      w-12
                      h-12
                      rounded-2xl
                      bg-[#171A19]
                      text-white
                      grid
                      place-items-center
                      text-xs
                      font-bold
                      shrink-0
                    "
                  >
                    {job.logo}
                  </div>


                  <div className="min-w-0">

                    <div className="flex flex-wrap gap-2 items-center">

                      <button
                        onClick={() =>
                          openJobDetails(
                            job
                          )
                        }
                        className="
                          text-left
                          font-bold
                          text-lg
                          hover:text-[#174C45]
                        "
                      >
                        {job.title}
                      </button>


                      <span
                        className="
                          text-[10px]
                          px-2
                          py-1
                          rounded-full
                          bg-[#FAF9F5]
                          border
                          border-[#171A19]/10
                        "
                      >
                        {job.experienceLevel}
                      </span>

                    </div>


                    <div
                      className="
                        text-sm
                        text-[#171A19]/60
                        mt-1
                        flex
                        flex-wrap
                        gap-3
                      "
                    >

                      <span>
                        {job.company}
                      </span>


                      <span className="flex items-center gap-1">

                        <MapPin className="w-3.5 h-3.5" />

                        {job.location}

                      </span>


                      <span>
                        {job.workMode}
                      </span>


                      <span>
                        {job.salary}
                      </span>

                    </div>


                    <div className="mt-3 flex flex-wrap gap-1.5">

                      {job.matchingSkills
                        .slice(
                          0,
                          4
                        )
                        .map(
                          (skill) => (
                            <SkillBadge
                              key={`matched-${skill}`}
                              skill={skill}
                              type="matched"
                              size="sm"
                            />
                          )
                        )}


                      {job.missingSkills
                        .slice(
                          0,
                          2
                        )
                        .map(
                          (skill) => (
                            <SkillBadge
                              key={`missing-${skill}`}
                              skill={skill}
                              type="missing"
                              size="sm"
                            />
                          )
                        )}

                    </div>

                  </div>

                </div>


                {/* ACTIONS */}

                <div
                  className="
                    flex
                    flex-wrap
                    lg:flex-col
                    xl:flex-row
                    items-center
                    gap-2
                    shrink-0
                  "
                >

                  <MatchScore
                    score={job.matchScore}
                  />


                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      void saveJob(
                        job
                      )
                    }
                    disabled={job.saved}
                    icon={
                      <Bookmark
                        className={
                          `w-3.5 h-3.5 ${
                            job.saved
                              ? 'fill-current'
                              : ''
                          }`
                        }
                      />
                    }
                  >
                    {job.saved
                      ? 'Saved'
                      : 'Save'}
                  </Button>


                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      startApplicationPrep(
                        job
                      )
                    }
                    icon={
                      <Sparkles className="w-3.5 h-3.5" />
                    }
                  >
                    Prepare
                  </Button>


                  <Button
                    size="sm"
                    onClick={() =>
                      void applyToJob(
                        job
                      )
                    }
                    icon={
                      <ExternalLink className="w-3.5 h-3.5" />
                    }
                  >
                    Apply
                  </Button>

                </div>

              </Card>
            )
          )}

        </div>

      )}

    </div>
  );
};
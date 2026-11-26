import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'

import { Notice, Shell } from '../../../components/shell'
import { getJudy, saveScore } from '../../../server/judy'

export const Route = createFileRoute('/judy/$judyId/')({
  loader: ({ params }) => getJudy({ data: { judyId: params.judyId } }),
  component: ScoringPage,
})

function ScoringPage() {
  const initial = Route.useLoaderData()
  const { user } = Route.useRouteContext()
  const navigate = useNavigate()
  const { judyId } = Route.useParams()
  const [scores, setScores] = useState<Record<string, Record<string, number>>>(
    () =>
      Object.fromEntries(
        initial.teams.map((team) => {
          const existing = initial.scores.find(
            (score) =>
              score.teamId === team.id &&
              score.adjudicatorId === initial.viewerId,
          )
          return [team.id, existing?.scores ?? {}]
        }),
      ),
  )
  const [notes, setNotes] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      initial.teams.map((team) => {
        const existing = initial.scores.find(
          (score) =>
            score.teamId === team.id &&
            score.adjudicatorId === initial.viewerId,
        )
        return [team.id, existing?.notes ?? '']
      }),
    ),
  )
  const [saved, setSaved] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(
      initial.teams.map((team) => [
        team.id,
        initial.scores.some(
          (score) =>
            score.teamId === team.id &&
            score.adjudicatorId === initial.viewerId,
        ),
      ]),
    ),
  )
  const [error, setError] = useState('')
  const [pendingTeam, setPendingTeam] = useState('')

  useEffect(() => {
    if (initial.role === 'creator') {
      void navigate({ to: '/dashboard' })
    }
  }, [initial.role, navigate])

  if (initial.role === 'creator') {
    return (
      <Shell user={user}>
        <p>Creators cannot adjudicate their own Judy.</p>
      </Shell>
    )
  }

  function totalFor(teamId: string) {
    return Object.values(scores[teamId] ?? {}).reduce(
      (sum, value) => sum + (value || 0),
      0,
    )
  }

  return (
    <Shell user={user}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-stone-500">Adjudication</p>
          <h1 className="text-3xl font-semibold tracking-tight">
            {initial.judy.title}
          </h1>
        </div>
        <div className="flex gap-2">
          <Link
            to="/dashboard"
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
          >
            Dashboard
          </Link>
          <Link
            to="/judy/$judyId/results"
            params={{ judyId }}
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
          >
            Results
          </Link>
        </div>
      </div>

      {initial.judy.criteria ? (
        <div className="mb-4 flex flex-col justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:flex-row sm:items-center">
          <p>
            <span className="font-medium">Guidelines are available.</span>{' '}
            <span className="text-sm text-stone-500">
              Review them before scoring.
            </span>
          </p>
          <Link
            to="/judy/$judyId/criteria"
            params={{ judyId }}
            className="rounded-lg bg-stone-900 px-3 py-2 text-center text-sm text-white"
          >
            View criteria
          </Link>
        </div>
      ) : null}

      {initial.judy.locked ? (
        <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-950">
          This Judy is locked. No further changes can be made.
        </p>
      ) : null}
      {error ? (
        <div className="mb-4">
          <Notice>{error}</Notice>
        </div>
      ) : null}

      <div className="space-y-4">
        {initial.teams.map((team) => (
          <section
            key={team.id}
            className="rounded-2xl border border-stone-200 bg-white p-5"
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <h2 className="text-lg font-semibold">
                #{team.teamNumber} — {team.teamName}
              </h2>
              <p className="text-right">
                <span className="block text-xs text-stone-500">Total</span>
                <span className="text-2xl font-semibold">
                  {totalFor(team.id)}
                </span>
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {initial.judy.categories.map((category) => (
                <label key={category.name} className="text-sm font-medium">
                  {category.name}
                  <span className="font-normal text-stone-500">
                    {' '}
                    /{category.maxScore}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={category.maxScore}
                    disabled={initial.judy.locked}
                    value={scores[team.id][category.name] ?? ''}
                    onChange={(event) => {
                      const value = Number.parseInt(event.target.value, 10)
                      if (event.target.value !== '' && Number.isNaN(value))
                        return
                      if (!Number.isNaN(value) && value > category.maxScore) {
                        setError(`Score cannot exceed ${category.maxScore}`)
                        return
                      }
                      setError('')
                      setScores((current) => ({
                        ...current,
                        [team.id]: {
                          ...current[team.id],
                          [category.name]:
                            event.target.value === '' ? 0 : value,
                        },
                      }))
                      setSaved((current) => ({ ...current, [team.id]: false }))
                    }}
                    className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-center"
                  />
                </label>
              ))}
            </div>
            <label className="mt-4 block text-sm font-medium">
              Narrative / remark <span className="text-red-700">*</span>
              <textarea
                value={notes[team.id] ?? ''}
                disabled={initial.judy.locked}
                onChange={(event) => {
                  setNotes((current) => ({
                    ...current,
                    [team.id]: event.target.value,
                  }))
                  setSaved((current) => ({ ...current, [team.id]: false }))
                }}
                placeholder="Enter your narrative or remarks about this team's performance (required)"
                className="mt-1 min-h-28 w-full rounded-lg border border-stone-300 px-3 py-2 font-normal"
              />
            </label>
            <button
              type="button"
              disabled={
                initial.judy.locked || saved[team.id] || pendingTeam === team.id
              }
              className="mt-3 w-full rounded-lg bg-stone-900 px-4 py-2 text-white disabled:opacity-40"
              onClick={() => {
                setPendingTeam(team.id)
                setError('')
                void saveScore({
                  data: {
                    judyId,
                    teamId: team.id,
                    scores: scores[team.id] ?? {},
                    notes: notes[team.id] ?? '',
                  },
                })
                  .then(() => {
                    setSaved((current) => ({ ...current, [team.id]: true }))
                    setPendingTeam('')
                  })
                  .catch((caught: unknown) => {
                    setError(
                      caught instanceof Error
                        ? caught.message
                        : 'Could not save scores',
                    )
                    setPendingTeam('')
                  })
              }}
            >
              {saved[team.id]
                ? 'Saved'
                : pendingTeam === team.id
                  ? 'Saving…'
                  : 'Save'}
            </button>
          </section>
        ))}
      </div>
    </Shell>
  )
}

import { Link, createFileRoute, useRouter } from '@tanstack/react-router'
import { useState } from 'react'

import { Notice, Shell } from '../../../components/shell'
import { rankingsFor } from '../../../lib/rankings'
import {
  addTeam,
  deleteJudy,
  deleteTeam,
  getJudy,
  setLocked,
  updateTeam,
} from '../../../server/judy'

export const Route = createFileRoute('/judy/$judyId/results')({
  loader: ({ params }) => getJudy({ data: { judyId: params.judyId } }),
  component: ResultsPage,
})

function ResultsPage() {
  const detail = Route.useLoaderData()
  const { user } = Route.useRouteContext()
  const { judyId } = Route.useParams()
  const router = useRouter()
  const [tab, setTab] = useState('overview')
  const [remarksTeamId, setRemarksTeamId] = useState<string | null>(null)
  const [manageTeams, setManageTeams] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [teamName, setTeamName] = useState('')
  const [teamNumber, setTeamNumber] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editNumber, setEditNumber] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  const rankings = rankingsFor(detail.teams, detail.scores)
  const isCreator = detail.role === 'creator'

  async function refresh() {
    await router.invalidate()
  }

  function exportCsv() {
    const lines = ['Rank,Team,Average Score']
    for (const rank of rankings) {
      const name = (rank.team?.teamName ?? '').replaceAll('"', '""')
      lines.push(`${rank.rank},"${name}",${rank.average.toFixed(2)}`)
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${detail.judy.title}-results.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  async function run(action: () => Promise<unknown>) {
    setPending(true)
    setError('')
    try {
      await action()
      await refresh()
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : 'Something went wrong',
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <Shell user={user}>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-stone-500">Results and summary</p>
          <h1 className="text-3xl font-semibold tracking-tight">
            {detail.judy.title}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/dashboard"
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
          >
            Dashboard
          </Link>
          {!isCreator ? (
            <Link
              to="/judy/$judyId"
              params={{ judyId }}
              className="rounded-lg bg-stone-900 px-3 py-2 text-sm text-white"
            >
              Score teams
            </Link>
          ) : null}
          <Link
            to="/judy/$judyId/summary"
            params={{ judyId }}
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
          >
            Summary
          </Link>
          <button
            type="button"
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
            onClick={() => void refresh()}
          >
            Refresh
          </button>
          {isCreator ? (
            <>
              <button
                type="button"
                className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
                onClick={() => setManageTeams(true)}
              >
                Teams
              </button>
              <button
                type="button"
                className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
                onClick={exportCsv}
              >
                CSV
              </button>
              <button
                type="button"
                disabled={pending}
                className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
                onClick={() =>
                  void run(() =>
                    setLocked({
                      data: { judyId, locked: !detail.judy.locked },
                    }),
                  )
                }
              >
                {detail.judy.locked ? 'Unlock' : 'Lock'}
              </button>
              <button
                type="button"
                className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-700"
                onClick={() => setConfirmDelete(true)}
              >
                Delete
              </button>
            </>
          ) : null}
        </div>
      </div>

      {error ? (
        <div className="mb-4">
          <Notice>{error}</Notice>
        </div>
      ) : null}

      <section className="rounded-2xl border border-stone-200 bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Final rankings</h2>
          <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs">
            {detail.judy.locked ? 'Locked' : 'Active'}
          </span>
        </div>
        {rankings.length === 0 ? (
          <p className="text-sm text-stone-500">No scores yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-stone-500">
                <tr>
                  <th className="py-2 pr-3">Rank</th>
                  <th className="py-2 pr-3">Team</th>
                  <th className="py-2 pr-3 text-right">Average score</th>
                  <th className="py-2 text-center">Remarks</th>
                </tr>
              </thead>
              <tbody>
                {rankings.map((rank) => (
                  <tr key={rank.teamId} className="border-t border-stone-100">
                    <td className="py-2 pr-3 font-semibold">
                      {rank.rank === 1
                        ? '1st'
                        : rank.rank === 2
                          ? '2nd'
                          : rank.rank === 3
                            ? '3rd'
                            : rank.rank}
                    </td>
                    <td className="py-2 pr-3">{rank.team?.teamName}</td>
                    <td className="py-2 pr-3 text-right font-medium">
                      {rank.average.toFixed(2)}
                    </td>
                    <td className="py-2 text-center">
                      <button
                        type="button"
                        className="text-sm underline"
                        onClick={() => setRemarksTeamId(rank.teamId)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="mt-6 rounded-2xl border border-stone-200 bg-white p-5">
        <h2 className="text-xl font-semibold">
          Detailed scores by adjudicator
        </h2>
        <div className="mt-4 flex gap-2 overflow-x-auto">
          <TabButton
            active={tab === 'overview'}
            onClick={() => setTab('overview')}
          >
            Overview
          </TabButton>
          {detail.adjudicators.map((adjudicator) => (
            <TabButton
              key={adjudicator.id}
              active={tab === adjudicator.id}
              onClick={() => setTab(adjudicator.id)}
            >
              {adjudicator.label}
            </TabButton>
          ))}
        </div>

        {tab === 'overview' ? (
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {detail.adjudicators.map((adjudicator) => {
              const count = detail.scores.filter(
                (score) => score.adjudicatorId === adjudicator.userId,
              ).length
              const completion =
                detail.teams.length > 0
                  ? (count / detail.teams.length) * 100
                  : 0
              return (
                <article
                  key={adjudicator.id}
                  className="rounded-xl border border-stone-200 p-4"
                >
                  <p className="font-medium">{adjudicator.label}</p>
                  {adjudicator.email ? (
                    <p className="text-xs text-stone-500">
                      {adjudicator.email}
                    </p>
                  ) : null}
                  <p className="mt-2 text-sm text-stone-500">
                    {completion.toFixed(0)}% scored
                  </p>
                  <div className="mt-2 h-2 rounded-full bg-stone-100">
                    <div
                      className="h-2 rounded-full bg-stone-900"
                      style={{ width: `${completion}%` }}
                    />
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {detail.teams.map((team) => {
              const adjudicator = detail.adjudicators.find(
                (item) => item.id === tab,
              )
              const score = detail.scores.find(
                (item) =>
                  item.teamId === team.id &&
                  item.adjudicatorId === adjudicator?.userId,
              )
              return (
                <article
                  key={team.id}
                  className="rounded-xl border border-stone-200 p-4"
                >
                  <h3 className="font-semibold">{team.teamName}</h3>
                  {score ? (
                    <>
                      <div className="mt-3 overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr>
                              {detail.judy.categories.map((category) => (
                                <th
                                  key={category.name}
                                  className="px-2 py-1 text-center font-medium"
                                >
                                  {category.name} /{category.maxScore}
                                </th>
                              ))}
                              <th className="px-2 py-1 text-right font-medium">
                                Total
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              {detail.judy.categories.map((category) => (
                                <td
                                  key={category.name}
                                  className="px-2 py-1 text-center"
                                >
                                  {score.scores[category.name] ?? '—'}
                                </td>
                              ))}
                              <td className="px-2 py-1 text-right font-semibold">
                                {score.totalScore}
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                      {score.notes ? (
                        <p className="mt-3 whitespace-pre-wrap text-sm text-stone-600">
                          {score.notes}
                        </p>
                      ) : null}
                    </>
                  ) : (
                    <p className="mt-2 text-sm text-stone-500">
                      No score submitted yet
                    </p>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </section>

      {remarksTeamId ? (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-stone-900/40 p-4">
          <div className="max-h-[80vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-semibold">
                Remarks —{' '}
                {
                  detail.teams.find((team) => team.id === remarksTeamId)
                    ?.teamName
                }
              </h2>
              <button
                type="button"
                className="text-sm"
                onClick={() => setRemarksTeamId(null)}
              >
                Close
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {detail.adjudicators.map((adjudicator) => {
                const score = detail.scores.find(
                  (item) =>
                    item.teamId === remarksTeamId &&
                    item.adjudicatorId === adjudicator.userId,
                )
                return (
                  <article
                    key={adjudicator.id}
                    className="rounded-xl border border-stone-200 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-medium">{adjudicator.label}</p>
                      {score ? (
                        <span className="text-sm text-stone-500">
                          Score: {score.totalScore}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-sm text-stone-600">
                      {score?.notes
                        ? score.notes
                        : score
                          ? 'No remarks provided'
                          : 'Not yet scored'}
                    </p>
                  </article>
                )
              })}
            </div>
          </div>
        </div>
      ) : null}

      {manageTeams ? (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-stone-900/40 p-4">
          <div className="max-h-[80vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-5">
            <div className="flex items-start justify-between">
              <h2 className="text-lg font-semibold">Manage teams</h2>
              <button type="button" onClick={() => setManageTeams(false)}>
                Close
              </button>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <input
                type="number"
                value={teamNumber}
                onChange={(event) => setTeamNumber(event.target.value)}
                placeholder="Number"
                className="rounded-lg border border-stone-300 px-3 py-2"
              />
              <input
                value={teamName}
                onChange={(event) => setTeamName(event.target.value)}
                placeholder="Team name"
                className="col-span-2 rounded-lg border border-stone-300 px-3 py-2"
              />
            </div>
            <button
              type="button"
              disabled={pending}
              className="mt-2 w-full rounded-lg bg-stone-900 px-3 py-2 text-white disabled:opacity-40"
              onClick={() =>
                void run(async () => {
                  await addTeam({
                    data: {
                      judyId,
                      teamName,
                      teamNumber: Number.parseInt(teamNumber, 10),
                    },
                  })
                  setTeamName('')
                  setTeamNumber('')
                })
              }
            >
              Add team
            </button>
            <div className="mt-4 space-y-2">
              {detail.teams.map((team) => (
                <div
                  key={team.id}
                  className="rounded-xl border border-stone-200 p-3"
                >
                  {editingId === team.id ? (
                    <div className="space-y-2">
                      <div className="grid grid-cols-3 gap-2">
                        <input
                          type="number"
                          value={editNumber}
                          onChange={(event) =>
                            setEditNumber(event.target.value)
                          }
                          className="rounded-lg border border-stone-300 px-2 py-1"
                        />
                        <input
                          value={editName}
                          onChange={(event) => setEditName(event.target.value)}
                          className="col-span-2 rounded-lg border border-stone-300 px-2 py-1"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          className="rounded-lg bg-stone-900 px-3 py-1 text-sm text-white"
                          onClick={() =>
                            void run(async () => {
                              await updateTeam({
                                data: {
                                  judyId,
                                  teamId: team.id,
                                  teamName: editName,
                                  teamNumber: Number.parseInt(editNumber, 10),
                                },
                              })
                              setEditingId(null)
                            })
                          }
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          className="rounded-lg border border-stone-300 px-3 py-1 text-sm"
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <p>
                        <span className="font-semibold">
                          #{team.teamNumber}
                        </span>{' '}
                        {team.teamName}
                      </p>
                      <div className="flex gap-2 text-sm">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(team.id)
                            setEditName(team.teamName)
                            setEditNumber(String(team.teamNumber))
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="text-red-700"
                          onClick={() => {
                            if (
                              !window.confirm(
                                'Delete this team? All associated scores will be deleted.',
                              )
                            ) {
                              return
                            }
                            void run(() =>
                              deleteTeam({ data: { judyId, teamId: team.id } }),
                            )
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {confirmDelete ? (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-stone-900/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5">
            <h2 className="text-lg font-semibold">Delete Judy</h2>
            <p className="mt-2 text-sm text-stone-600">
              Delete “{detail.judy.title}”? Teams, scores, and adjudicator
              invitations go with it.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
                onClick={() => setConfirmDelete(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="rounded-lg bg-red-700 px-3 py-2 text-sm text-white"
                onClick={() => {
                  setPending(true)
                  void deleteJudy({ data: { judyId } })
                    .then(() => router.navigate({ to: '/dashboard' }))
                    .catch((caught: unknown) => {
                      setError(
                        caught instanceof Error
                          ? caught.message
                          : 'Could not delete Judy',
                      )
                      setPending(false)
                      setConfirmDelete(false)
                    })
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </Shell>
  )
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full px-3 py-1 text-sm ${
        active ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-700'
      }`}
    >
      {children}
    </button>
  )
}

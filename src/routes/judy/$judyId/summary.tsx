import { Link, createFileRoute } from '@tanstack/react-router'
import { useRef, useState } from 'react'

import { Shell } from '../../../components/shell'
import { maxPossible, rankingsFor } from '../../../lib/rankings'
import { getJudy } from '../../../server/judy'

export const Route = createFileRoute('/judy/$judyId/summary')({
  loader: ({ params }) => getJudy({ data: { judyId: params.judyId } }),
  component: SummaryPage,
})

function SummaryPage() {
  const detail = Route.useLoaderData()
  const { user } = Route.useRouteContext()
  const { judyId } = Route.useParams()
  const summaryRef = useRef<HTMLDivElement>(null)
  const [exporting, setExporting] = useState(false)
  const [error, setError] = useState('')
  const rankings = rankingsFor(detail.teams, detail.scores)
  const maxScore = maxPossible(detail.judy.categories)
  const noComments = rankings.every((rank) => {
    const notes = detail.scores.filter(
      (score) => score.teamId === rank.teamId && score.notes?.trim(),
    )
    return notes.length === 0
  })

  async function exportImage() {
    if (!summaryRef.current) return
    setExporting(true)
    setError('')
    try {
      const html2canvas = (await import('html2canvas')).default
      const canvas = await html2canvas(summaryRef.current, {
        scale: 1.5,
        backgroundColor: '#f6f3ee',
        useCORS: true,
      })
      const link = document.createElement('a')
      link.download = `${detail.judy.title}-summary.png`
      link.href = canvas.toDataURL('image/jpeg', 0.9)
      link.click()
    } catch (caught) {
      console.error(caught)
      setError('Could not export the summary image')
    } finally {
      setExporting(false)
    }
  }

  return (
    <Shell user={user}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-stone-500">Summary report</p>
          <h1 className="text-3xl font-semibold tracking-tight">
            {detail.judy.title}
          </h1>
        </div>
        <div className="flex gap-2">
          <Link
            to="/judy/$judyId/results"
            params={{ judyId }}
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
          >
            Results
          </Link>
          <button
            type="button"
            disabled={exporting}
            onClick={() => void exportImage()}
            className="rounded-lg bg-stone-900 px-3 py-2 text-sm text-white disabled:opacity-40"
          >
            {exporting ? 'Preparing…' : 'Download image'}
          </button>
        </div>
      </div>
      {error ? <p className="mb-4 text-sm text-red-700">{error}</p> : null}

      <div ref={summaryRef} className="space-y-6 bg-[#f6f3ee] p-2">
        <header className="border-b border-stone-200 pb-6 text-center">
          <img
            src="/judy.png"
            alt=""
            className="mx-auto h-20 w-20 rounded-xl object-cover"
          />
          <h2 className="mt-4 text-3xl font-semibold">{detail.judy.title}</h2>
          <p className="mt-1 text-sm text-stone-500">
            Adjudication summary ·{' '}
            {new Date(detail.judy.createdAt).toLocaleDateString()}
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2 text-xs">
            <span className="rounded-full bg-white px-2 py-1">
              {detail.teams.length} teams
            </span>
            <span className="rounded-full bg-white px-2 py-1">
              {detail.adjudicators.length} adjudicators
            </span>
            <span className="rounded-full bg-white px-2 py-1">
              {detail.judy.categories.length} categories
            </span>
            <span className="rounded-full bg-white px-2 py-1">
              {detail.judy.locked ? 'Locked' : 'In progress'}
            </span>
          </div>
        </header>

        <section className="rounded-2xl border border-stone-200 bg-white p-5">
          <h3 className="text-lg font-semibold">Final rankings</h3>
          <table className="mt-3 w-full text-left text-sm">
            <thead className="text-stone-500">
              <tr>
                <th className="py-2">Rank</th>
                <th className="py-2">Team</th>
                <th className="py-2 text-right">Average score</th>
              </tr>
            </thead>
            <tbody>
              {rankings.map((rank) => (
                <tr key={rank.teamId} className="border-t border-stone-100">
                  <td className="py-2">#{rank.rank}</td>
                  <td className="py-2">{rank.team?.teamName}</td>
                  <td className="py-2 text-right">
                    {rank.average.toFixed(2)} / {maxScore}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="rounded-2xl border border-stone-200 bg-white p-5">
          <h3 className="text-lg font-semibold">Adjudicator comments</h3>
          {noComments ? (
            <p className="mt-3 text-center text-sm text-stone-500">
              No comments recorded.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {rankings.map((rank) => {
                const remarks = detail.scores
                  .filter(
                    (score) =>
                      score.teamId === rank.teamId && score.notes?.trim(),
                  )
                  .map((score) => {
                    const index = detail.adjudicators.findIndex(
                      (adjudicator) =>
                        adjudicator.userId === score.adjudicatorId,
                    )
                    return {
                      label:
                        index >= 0 ? detail.adjudicators[index]?.label : 'Adj.',
                      note: score.notes ?? '',
                    }
                  })
                if (remarks.length === 0) return null
                return (
                  <div key={rank.teamId}>
                    <h4 className="border-b border-stone-100 pb-1 font-medium">
                      <span className="mr-2 text-stone-400">#{rank.rank}</span>
                      {rank.team?.teamName}
                    </h4>
                    <div className="mt-2 space-y-2">
                      {remarks.map((remark) => (
                        <div
                          key={remark.label + remark.note}
                          className="rounded-lg bg-stone-50 p-3"
                        >
                          <p className="text-xs text-stone-500">
                            {remark.label}
                          </p>
                          <p className="mt-1 whitespace-pre-wrap text-sm">
                            {remark.note}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        <section className="overflow-x-auto rounded-2xl border border-stone-200 bg-white p-5">
          <h3 className="text-lg font-semibold">
            Detailed scores by adjudicator
          </h3>
          <table className="mt-3 w-full text-left text-sm">
            <thead className="text-stone-500">
              <tr>
                <th className="py-2 pr-3">Team</th>
                {detail.adjudicators.map((adjudicator) => (
                  <th key={adjudicator.id} className="px-2 py-2 text-center">
                    {adjudicator.label}
                  </th>
                ))}
                <th className="py-2 text-center">Average</th>
              </tr>
            </thead>
            <tbody>
              {rankings.map((rank) => (
                <tr key={rank.teamId} className="border-t border-stone-100">
                  <td className="py-2 pr-3">
                    <span className="mr-2 text-stone-400">#{rank.rank}</span>
                    {rank.team?.teamName}
                  </td>
                  {detail.adjudicators.map((adjudicator) => {
                    const score = detail.scores.find(
                      (item) =>
                        item.teamId === rank.teamId &&
                        item.adjudicatorId === adjudicator.userId,
                    )
                    return (
                      <td
                        key={adjudicator.id}
                        className="px-2 py-2 text-center"
                      >
                        {score ? `${score.totalScore}/${maxScore}` : '—'}
                      </td>
                    )
                  })}
                  <td className="py-2 text-center font-semibold">
                    {rank.average.toFixed(1)}/{maxScore}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="overflow-x-auto rounded-2xl border border-stone-200 bg-white p-5">
          <h3 className="text-lg font-semibold">Score breakdown by category</h3>
          <table className="mt-3 w-full text-left text-sm">
            <thead className="text-stone-500">
              <tr>
                <th className="py-2 pr-3">Team</th>
                {detail.judy.categories.map((category) => (
                  <th key={category.name} className="px-2 py-2 text-center">
                    {category.name} (/{category.maxScore})
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rankings.map((rank) => {
                const teamScores = detail.scores.filter(
                  (score) => score.teamId === rank.teamId,
                )
                return (
                  <tr key={rank.teamId} className="border-t border-stone-100">
                    <td className="py-2 pr-3">
                      <span className="mr-2 text-stone-400">#{rank.rank}</span>
                      {rank.team?.teamName}
                    </td>
                    {detail.judy.categories.map((category) => {
                      const values = teamScores
                        .map((score) => score.scores[category.name])
                        .filter((value) => Number.isFinite(value))
                      const average =
                        values.length === 0
                          ? null
                          : values.reduce((sum, value) => sum + value, 0) /
                            values.length
                      return (
                        <td
                          key={category.name}
                          className="px-2 py-2 text-center"
                        >
                          {average === null ? '—' : average.toFixed(1)}
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </section>

        <p className="border-t border-stone-200 pt-4 text-center text-xs text-stone-500">
          Generated by Judy · {new Date().toLocaleDateString()} at{' '}
          {new Date().toLocaleTimeString()}
        </p>
      </div>
    </Shell>
  )
}

import { Link, createFileRoute } from '@tanstack/react-router'

import { Shell } from '../../../components/shell'
import { getJudy } from '../../../server/judy'

export const Route = createFileRoute('/judy/$judyId/criteria')({
  loader: ({ params }) => getJudy({ data: { judyId: params.judyId } }),
  component: CriteriaPage,
})

function CriteriaPage() {
  const detail = Route.useLoaderData()
  const { user } = Route.useRouteContext()
  const { judyId } = Route.useParams()

  return (
    <Shell user={user}>
      <p className="text-sm text-stone-500">{detail.judy.title}</p>
      <h1 className="text-3xl font-semibold tracking-tight">
        Adjudication criteria
      </h1>
      <p className="mt-1 text-stone-600">
        Review these guidelines before scoring teams.
      </p>

      <section className="mt-6 rounded-2xl border border-stone-200 bg-white p-6">
        {detail.judy.criteria ? (
          <pre className="whitespace-pre-wrap font-sans text-sm leading-6">
            {detail.judy.criteria}
          </pre>
        ) : (
          <div className="py-8 text-center">
            <h2 className="text-xl font-semibold">No criteria set</h2>
            <p className="mt-2 text-stone-600">
              The creator has not provided specific adjudication criteria for
              this Judy.
            </p>
          </div>
        )}
      </section>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        {detail.role === 'adjudicator' ? (
          <Link
            to="/judy/$judyId"
            params={{ judyId }}
            className="flex-1 rounded-lg bg-stone-900 px-4 py-2 text-center text-white"
          >
            Go to adjudication
          </Link>
        ) : null}
        <Link
          to="/judy/$judyId/results"
          params={{ judyId }}
          className="flex-1 rounded-lg border border-stone-300 px-4 py-2 text-center"
        >
          View results
        </Link>
      </div>
    </Shell>
  )
}

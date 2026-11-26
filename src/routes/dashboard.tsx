import { Link, createFileRoute } from '@tanstack/react-router'

import { GuideContent } from '../components/guide-content'
import { PageTitle, Shell } from '../components/shell'
import { listJudies } from '../server/judy'

export const Route = createFileRoute('/dashboard')({
  loader: () => listJudies(),
  component: DashboardPage,
})

function DashboardPage() {
  const { user } = Route.useRouteContext()
  const judies = Route.useLoaderData()

  return (
    <Shell user={user}>
      <PageTitle
        title="Your Judies"
        description="Campaigns you created or were invited to judge."
        action={
          <Link
            to="/create-judy"
            className="rounded-full bg-stone-900 px-4 py-2 text-sm text-white hover:bg-stone-700"
          >
            Create new Judy
          </Link>
        }
      />

      {judies.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <h2 className="text-xl font-semibold">No Judies yet</h2>
          <p className="mt-2 text-stone-600">
            Create your first Judy to start adjudicating hackathon teams.
          </p>
          <Link
            to="/create-judy"
            className="mt-4 inline-block rounded-full bg-stone-900 px-4 py-2 text-sm text-white"
          >
            Create your first Judy
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {judies.map((judy) => (
            <article
              key={judy.id}
              className="rounded-2xl border border-stone-200 bg-white p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold">{judy.title}</h2>
                  <p className="mt-1 text-sm text-stone-500">
                    Created {new Date(judy.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs">
                    {judy.locked ? 'Locked' : 'Active'}
                  </span>
                  {judy.role === 'creator' ? (
                    <span className="rounded-full border border-stone-200 px-2 py-0.5 text-xs">
                      Creator
                    </span>
                  ) : null}
                </div>
              </div>
              <p className="mt-4 text-sm text-stone-500">
                {judy.categoryCount} categories
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Link
                  to="/judy/$judyId/criteria"
                  params={{ judyId: judy.id }}
                  className="rounded-lg border border-stone-200 px-3 py-2 text-center text-sm hover:bg-stone-50"
                >
                  Criteria
                </Link>
                <Link
                  to="/judy/$judyId/results"
                  params={{ judyId: judy.id }}
                  className="rounded-lg bg-stone-900 px-3 py-2 text-center text-sm text-white"
                >
                  Explore
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}

      <details className="mt-8 rounded-2xl border border-stone-200 bg-white p-5">
        <summary className="cursor-pointer font-medium">Platform guide</summary>
        <div className="mt-4">
          <GuideContent />
        </div>
      </details>
    </Shell>
  )
}

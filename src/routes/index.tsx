import { Link, createFileRoute } from '@tanstack/react-router'

import { Shell } from '../components/shell'

export const Route = createFileRoute('/')({
  component: Home,
})

const features = [
  {
    title: 'Several judges, one sheet',
    description:
      'Each adjudicator scores independently. Rankings use the average of submitted totals.',
  },
  {
    title: 'Categories you define',
    description: 'Set a maximum for every category. Scores cannot go past it.',
  },
  {
    title: 'Only participants see a campaign',
    description:
      'Creators and invited adjudicators can open a Judy. Everyone else cannot.',
  },
  {
    title: 'Remarks are required',
    description: 'A score is saved only with a written note about that team.',
  },
  {
    title: 'Lock when judging ends',
    description: 'The creator can lock the campaign so scores stop changing.',
  },
  {
    title: 'Rankings and an image export',
    description:
      'Review averages, per-judge breakdowns, a CSV, and a summary image.',
  },
]

function Home() {
  const { user } = Route.useRouteContext()

  return (
    <Shell user={user}>
      <section className="mx-auto max-w-3xl py-8 text-center">
        <img
          src="/judy.png"
          alt="Judy"
          className="mx-auto h-36 w-36 rounded-2xl object-cover shadow-md"
        />
        <h1 className="mt-6 text-5xl font-semibold tracking-tight sm:text-6xl">
          Judy, Her Majesty
        </h1>
        <p className="mt-4 text-xl text-stone-600">
          Collaborative hackathon adjudication
        </p>
        <p className="mx-auto mt-3 max-w-xl text-stone-600">
          Run a judging round with shared categories, separate score sheets, and
          a ranking when the scores are in. You are signed in as {user.email}.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/dashboard"
            className="rounded-full bg-stone-900 px-6 py-3 text-white hover:bg-stone-700"
          >
            Open dashboard
          </Link>
          <Link
            to="/create-judy"
            className="rounded-full border border-stone-300 bg-white px-6 py-3 hover:bg-stone-50"
          >
            Create a Judy
          </Link>
        </div>
        <Link
          to="/guide"
          className="mt-6 inline-block text-sm underline decoration-stone-300"
        >
          Learn how Judy works
        </Link>
      </section>

      <section className="mt-8">
        <h2 className="text-center text-3xl font-semibold tracking-tight">
          What you need for a judging round
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <article
              key={feature.title}
              className="rounded-2xl border border-stone-200 bg-white p-5"
            >
              <h3 className="font-semibold">{feature.title}</h3>
              <p className="mt-2 text-sm text-stone-600">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-10 rounded-3xl bg-stone-900 px-6 py-10 text-center text-stone-50">
        <h2 className="text-3xl font-semibold tracking-tight">
          Start a campaign
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-stone-300">
          Name the round, set the categories, invite at least three judges, and
          add the teams.
        </p>
        <Link
          to="/create-judy"
          className="mt-6 inline-block rounded-full bg-white px-6 py-3 text-stone-900"
        >
          Create your first Judy
        </Link>
      </section>

      <footer className="mt-12 border-t border-stone-200 py-8 text-center text-sm text-stone-500">
        <div className="flex justify-center gap-4">
          <a
            href="https://twitter.com/andrewkimjoseph"
            target="_blank"
            rel="noreferrer"
          >
            Twitter
          </a>
          <a
            href="https://github.com/andrewkimjoseph"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
          <a
            href="https://t.me/andrewkimjoseph"
            target="_blank"
            rel="noreferrer"
          >
            Telegram
          </a>
        </div>
        <p className="mt-4">
          © 2026 Judy, Her Majesty. Built for hackathon communities.
        </p>
        <p className="mt-1">
          Created by Andrew Kim Joseph for{' '}
          <a
            href="https://github.com/Salamander-Tech-Hub"
            className="underline"
            target="_blank"
            rel="noreferrer"
          >
            Salamander Tech Hub
          </a>
          .
        </p>
      </footer>
    </Shell>
  )
}

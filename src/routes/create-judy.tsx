import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'

import { Notice, PageTitle, Shell } from '../components/shell'
import type { Category } from '../lib/types'
import { createJudy } from '../server/judy'

export const Route = createFileRoute('/create-judy')({
  component: CreateJudyPage,
})

const defaultCategories: Category[] = [
  { name: 'Identity', maxScore: 35 },
  { name: 'Specialness', maxScore: 25 },
  { name: 'UI/UX', maxScore: 20 },
  { name: 'Functionality', maxScore: 15 },
  { name: 'Bonus', maxScore: 5 },
]

function CreateJudyPage() {
  const { user } = Route.useRouteContext()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [title, setTitle] = useState('')
  const [criteria, setCriteria] = useState('')
  const [categories, setCategories] = useState<Category[]>(defaultCategories)
  const [categoryName, setCategoryName] = useState('')
  const [categoryScore, setCategoryScore] = useState('')
  const [adjudicatorEmail, setAdjudicatorEmail] = useState('')
  const [adjudicators, setAdjudicators] = useState<string[]>([])
  const [teamName, setTeamName] = useState('')
  const [teams, setTeams] = useState<string[]>([])
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  const total = categories.reduce((sum, category) => sum + category.maxScore, 0)

  function canProceed() {
    if (step === 1) return title.trim().length > 0
    if (step === 2) return true
    if (step === 3) return categories.length > 0
    if (step === 4) return adjudicators.length >= 3
    return teams.length >= 1
  }

  function addAdjudicator() {
    const email = adjudicatorEmail.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email')
      return
    }
    if (email === user.email.toLowerCase()) {
      setError('You cannot add your own email as an adjudicator')
      return
    }
    if (adjudicators.includes(email)) {
      setError('This email is already added')
      return
    }
    setAdjudicators([...adjudicators, email])
    setAdjudicatorEmail('')
    setError('')
  }

  async function handleCreate() {
    setPending(true)
    setError('')
    try {
      const created = await createJudy({
        data: { title, criteria, categories, adjudicators, teams },
      })
      await navigate({
        to: '/judy/$judyId/results',
        params: { judyId: created.id },
      })
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : 'Could not create Judy',
      )
      setPending(false)
    }
  }

  return (
    <Shell user={user}>
      <PageTitle
        title="Create new Judy"
        description="Five steps. You can go back before you create it."
      />
      <ol className="mb-6 flex items-center">
        {[1, 2, 3, 4, 5].map((item) => (
          <li key={item} className="flex flex-1 items-center">
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold ${
                item <= step
                  ? 'bg-stone-900 text-white'
                  : 'bg-stone-200 text-stone-500'
              }`}
            >
              {item}
            </span>
            {item < 5 ? (
              <span
                className={`mx-2 h-0.5 flex-1 ${item < step ? 'bg-stone-900' : 'bg-stone-200'}`}
              />
            ) : null}
          </li>
        ))}
      </ol>

      <section className="rounded-2xl border border-stone-200 bg-white p-6">
        <h2 className="text-xl font-semibold">
          {step === 1 && 'Campaign details'}
          {step === 2 && 'Adjudication criteria'}
          {step === 3 && 'Configure categories'}
          {step === 4 && 'Add adjudicators'}
          {step === 5 && 'Add teams'}
        </h2>
        <p className="mt-1 text-sm text-stone-500">
          {step === 1 && 'Give your Judy a descriptive name'}
          {step === 2 &&
            'Set guidelines for adjudicators (optional but recommended)'}
          {step === 3 && 'Set up scoring categories and maximum scores'}
          {step === 4 && 'Invite adjudicators to score (minimum 3 required)'}
          {step === 5 && 'Add the teams that will be judged'}
        </p>

        <div className="mt-6 space-y-4">
          {error ? <Notice>{error}</Notice> : null}

          {step === 1 ? (
            <label className="block text-sm font-medium">
              Campaign title
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g., TechHacks 2024 Final Round"
                className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
              />
            </label>
          ) : null}

          {step === 2 ? (
            <label className="block text-sm font-medium">
              Adjudication guidelines and criteria
              <textarea
                value={criteria}
                onChange={(event) => setCriteria(event.target.value)}
                rows={12}
                placeholder={
                  '1. Do not leave a trace of your real name in the adjudication sheet.\n2. Keep the sheet clean to allow clean tallying at the end.\n3. Adjudicate along the following lines:\n   - Identity - Does it embody the vision?\n   - Specialness - Is it unique?\n   - UI/UX - Does it look good on mobile and web?\n   - Completeness - Does it work as intended?\n   - Bonus - Have they deployed it? Added comments?'
                }
                className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
              />
              <span className="mt-1 block font-normal text-stone-500">
                These guidelines are shown to adjudicators before they score.
              </span>
            </label>
          ) : null}

          {step === 3 ? (
            <div className="space-y-3">
              <p className="flex items-center justify-between rounded-lg bg-stone-100 px-3 py-2">
                <span className="font-medium">Total max score</span>
                <span className="text-lg font-semibold">{total}</span>
              </p>
              {categories.map((category, index) => (
                <div
                  key={`${category.name}-${index}`}
                  className="flex items-center justify-between rounded-lg bg-stone-50 px-3 py-2"
                >
                  <span>
                    {category.name}{' '}
                    <span className="text-stone-500">
                      (Max: {category.maxScore})
                    </span>
                  </span>
                  <button
                    type="button"
                    className="text-sm text-stone-500"
                    onClick={() =>
                      setCategories(
                        categories.filter((_, item) => item !== index),
                      )
                    }
                  >
                    Remove
                  </button>
                </div>
              ))}
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  value={categoryName}
                  onChange={(event) => setCategoryName(event.target.value)}
                  placeholder="Category name"
                  className="flex-1 rounded-lg border border-stone-300 px-3 py-2"
                />
                <input
                  value={categoryScore}
                  onChange={(event) => setCategoryScore(event.target.value)}
                  type="number"
                  min={1}
                  placeholder="Max"
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 sm:w-28"
                />
                <button
                  type="button"
                  className="rounded-lg border border-stone-300 px-3 py-2"
                  onClick={() => {
                    const maxScore = Number.parseInt(categoryScore, 10)
                    if (
                      !categoryName.trim() ||
                      !Number.isInteger(maxScore) ||
                      maxScore < 1
                    ) {
                      setError('Enter a category name and a max score')
                      return
                    }
                    setCategories([
                      ...categories,
                      { name: categoryName.trim(), maxScore },
                    ])
                    setCategoryName('')
                    setCategoryScore('')
                    setError('')
                  }}
                >
                  Add
                </button>
              </div>
            </div>
          ) : null}

          {step === 4 ? (
            <div className="space-y-3">
              {adjudicators.length < 3 ? (
                <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-950">
                  You need at least 3 adjudicators (currently:{' '}
                  {adjudicators.length}). They do not need an account yet. You
                  are added separately and cannot score this Judy.
                </p>
              ) : null}
              {adjudicators.map((email, index) => (
                <div
                  key={email}
                  className="flex items-center justify-between rounded-lg bg-stone-50 px-3 py-2"
                >
                  <span>{email}</span>
                  <button
                    type="button"
                    className="text-sm text-stone-500"
                    onClick={() =>
                      setAdjudicators(
                        adjudicators.filter((_, item) => item !== index),
                      )
                    }
                  >
                    Remove
                  </button>
                </div>
              ))}
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="email"
                  value={adjudicatorEmail}
                  onChange={(event) => setAdjudicatorEmail(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault()
                      addAdjudicator()
                    }
                  }}
                  placeholder="adjudicator@example.com"
                  className="flex-1 rounded-lg border border-stone-300 px-3 py-2"
                />
                <button
                  type="button"
                  className="rounded-lg border border-stone-300 px-3 py-2"
                  onClick={addAdjudicator}
                >
                  Add
                </button>
              </div>
            </div>
          ) : null}

          {step === 5 ? (
            <div className="space-y-3">
              {teams.map((team, index) => (
                <div
                  key={`${team}-${index}`}
                  className="flex items-center justify-between rounded-lg bg-stone-50 px-3 py-2"
                >
                  <span>
                    <span className="font-medium">Team {index + 1}:</span>{' '}
                    {team}
                  </span>
                  <button
                    type="button"
                    className="text-sm text-stone-500"
                    onClick={() =>
                      setTeams(teams.filter((_, item) => item !== index))
                    }
                  >
                    Remove
                  </button>
                </div>
              ))}
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  value={teamName}
                  onChange={(event) => setTeamName(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault()
                      if (!teamName.trim()) return
                      setTeams([...teams, teamName.trim()])
                      setTeamName('')
                    }
                  }}
                  placeholder="Team name"
                  className="flex-1 rounded-lg border border-stone-300 px-3 py-2"
                />
                <button
                  type="button"
                  className="rounded-lg border border-stone-300 px-3 py-2"
                  onClick={() => {
                    if (!teamName.trim()) return
                    setTeams([...teams, teamName.trim()])
                    setTeamName('')
                  }}
                >
                  Add
                </button>
              </div>
            </div>
          ) : null}

          <div className="flex justify-between pt-2">
            {step > 1 ? (
              <button
                type="button"
                className="rounded-lg border border-stone-300 px-4 py-2"
                onClick={() => {
                  setError('')
                  setStep(step - 1)
                }}
              >
                Back
              </button>
            ) : (
              <span />
            )}
            {step < 5 ? (
              <button
                type="button"
                disabled={!canProceed()}
                className="rounded-lg bg-stone-900 px-4 py-2 text-white disabled:opacity-40"
                onClick={() => {
                  setError('')
                  setStep(step + 1)
                }}
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                disabled={!canProceed() || pending}
                className="rounded-lg bg-stone-900 px-4 py-2 text-white disabled:opacity-40"
                onClick={() => void handleCreate()}
              >
                {pending ? 'Creating…' : 'Create Judy'}
              </button>
            )}
          </div>
        </div>
      </section>
    </Shell>
  )
}

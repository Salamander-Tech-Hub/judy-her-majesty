import type { ScoreView, Team } from './types'

export function rankingsFor(teams: Team[], scores: ScoreView[]) {
  const totals = new Map<string, { total: number; count: number }>()
  for (const score of scores) {
    const current = totals.get(score.teamId) ?? { total: 0, count: 0 }
    current.total += score.totalScore
    current.count += 1
    totals.set(score.teamId, current)
  }
  return [...totals.entries()]
    .map(([teamId, data]) => ({
      teamId,
      average: data.count > 0 ? data.total / data.count : 0,
      team: teams.find((team) => team.id === teamId),
    }))
    .sort((a, b) => b.average - a.average)
    .map((item, index) => ({ ...item, rank: index + 1 }))
}

export function maxPossible(categories: { maxScore: number }[]) {
  return categories.reduce((sum, category) => sum + category.maxScore, 0)
}

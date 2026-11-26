import type {
  AdjudicatorView,
  Category,
  CreateJudyInput,
  JudyDetail,
  JudyListItem,
  ScoreView,
  Team,
} from '../lib/types'
import { requireUser } from './auth.server'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type JudyRow = {
  id: string
  creator_id: string
  title: string
  categories: string
  criteria: string | null
  locked: number
  created_at: string
}

type TeamRow = {
  id: string
  team_name: string
  team_number: number
}

type AdjudicatorRow = {
  id: string
  user_id: string | null
  email: string
  status: string
}

type ScoreRow = {
  team_id: string
  adjudicator_id: string
  scores: string
  total_score: number
  notes: string | null
}

async function db() {
  const { env } = await import('cloudflare:workers')
  return env.DB
}

function assertId(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error('Not found')
}

function parseCategories(raw: string): Category[] {
  const value = JSON.parse(raw) as Category[]
  if (!Array.isArray(value)) return []
  return value
}

function cleanCategories(categories: Category[]) {
  if (
    !Array.isArray(categories) ||
    categories.length === 0 ||
    categories.length > 30
  ) {
    throw new Error('Add at least one scoring category')
  }
  return categories.map((category) => {
    const name = category.name.trim()
    const maxScore = Number(category.maxScore)
    if (!name || name.length > 80) throw new Error('Each category needs a name')
    if (!Number.isInteger(maxScore) || maxScore < 1 || maxScore > 1000) {
      throw new Error(`Max score for ${name} must be a positive whole number`)
    }
    return { name, maxScore }
  })
}

function cleanEmail(email: string) {
  const value = email.trim().toLowerCase()
  if (!EMAIL_RE.test(value) || value.length > 320)
    throw new Error('Enter a valid email')
  return value
}

async function loadParticipant(judyId: string, userId: string) {
  const database = await db()
  const judy = await database
    .prepare(
      'SELECT id, creator_id, title, categories, criteria, locked, created_at FROM judies WHERE id = ?',
    )
    .bind(judyId)
    .first<JudyRow>()
  if (!judy) throw new Error('Judy not found')

  const adjudicator = await database
    .prepare(
      'SELECT id, user_id, email, status FROM judy_adjudicators WHERE judy_id = ? AND user_id = ?',
    )
    .bind(judyId, userId)
    .first<{ id: string; user_id: string; email: string; status: string }>()

  const isCreator = judy.creator_id === userId
  if (!isCreator && !adjudicator)
    throw new Error('You do not have access to this Judy')
  return { judy, isCreator, isAdjudicator: Boolean(adjudicator) }
}

function mapTeams(rows: TeamRow[]): Team[] {
  return rows.map((team) => ({
    id: team.id,
    teamName: team.team_name,
    teamNumber: team.team_number,
  }))
}

function mapScores(rows: ScoreRow[]): ScoreView[] {
  return rows.map((score) => ({
    teamId: score.team_id,
    adjudicatorId: score.adjudicator_id,
    scores: JSON.parse(score.scores) as Record<string, number>,
    totalScore: score.total_score,
    notes: score.notes,
  }))
}

async function judyDetail(judyId: string): Promise<JudyDetail> {
  const user = await requireUser()
  const { judy, isCreator } = await loadParticipant(judyId, user.id)
  const database = await db()

  const [teamResult, adjudicatorResult, scoreResult, creator] =
    await Promise.all([
      database
        .prepare(
          'SELECT id, team_name, team_number FROM judy_teams WHERE judy_id = ? ORDER BY team_number',
        )
        .bind(judyId)
        .all<TeamRow>(),
      database
        .prepare(
          `SELECT id, user_id, email, status
         FROM judy_adjudicators
         WHERE judy_id = ? AND email != (SELECT email FROM users WHERE id = ?)
         ORDER BY invited_at, email`,
        )
        .bind(judyId, judy.creator_id)
        .all<AdjudicatorRow>(),
      database
        .prepare(
          'SELECT team_id, adjudicator_id, scores, total_score, notes FROM judy_scores WHERE judy_id = ?',
        )
        .bind(judyId)
        .all<ScoreRow>(),
      database
        .prepare('SELECT email FROM users WHERE id = ?')
        .bind(judy.creator_id)
        .first<{ email: string }>(),
    ])

  const adjudicators: AdjudicatorView[] = adjudicatorResult.results
    .filter((row) => row.email.toLowerCase() !== creator?.email.toLowerCase())
    .map((row, index) => ({
      id: row.id,
      userId: row.user_id,
      email: isCreator ? row.email : null,
      label: `Adj. ${index + 1}`,
      status: row.status,
    }))

  return {
    judy: {
      id: judy.id,
      title: judy.title,
      categories: parseCategories(judy.categories),
      criteria: judy.criteria,
      locked: judy.locked === 1,
      creatorId: judy.creator_id,
      createdAt: judy.created_at,
    },
    role: isCreator ? 'creator' : 'adjudicator',
    teams: mapTeams(teamResult.results),
    adjudicators,
    scores: mapScores(scoreResult.results),
    viewerId: user.id,
  }
}

export async function listJudies() {
  const user = await requireUser()
  const database = await db()
  const rows = await database
    .prepare(
      `SELECT j.id, j.title, j.created_at, j.locked, j.categories, j.creator_id
       FROM judies j
       WHERE j.creator_id = ?
          OR EXISTS (
            SELECT 1 FROM judy_adjudicators a
            WHERE a.judy_id = j.id AND a.user_id = ?
          )
       ORDER BY j.created_at DESC`,
    )
    .bind(user.id, user.id)
    .all<JudyRow>()

  const items: JudyListItem[] = rows.results.map((row) => ({
    id: row.id,
    title: row.title,
    createdAt: row.created_at,
    locked: row.locked === 1,
    categoryCount: parseCategories(row.categories).length,
    role: row.creator_id === user.id ? 'creator' : 'adjudicator',
  }))
  return items
}

export async function getJudy(data: { judyId: string }) {
  assertId(data.judyId)
  return judyDetail(data.judyId)
}

export async function createJudy(data: CreateJudyInput) {
  const user = await requireUser()
  const title = data.title.trim()
  if (!title || title.length > 200) throw new Error('Give the campaign a title')
  const criteria = data.criteria.trim()
  if (criteria.length > 20000) throw new Error('Criteria is too long')
  const categories = cleanCategories(data.categories)

  const emails = data.adjudicators.map(cleanEmail)
  if (new Set(emails).size !== emails.length)
    throw new Error('Each adjudicator email must be unique')
  if (emails.length < 3) throw new Error('Add at least 3 adjudicators')
  if (emails.length > 50) throw new Error('Too many adjudicators')
  if (emails.includes(user.email.toLowerCase())) {
    throw new Error('You cannot add your own email as an adjudicator')
  }

  const teams = data.teams.map((team) => team.trim()).filter(Boolean)
  if (teams.length < 1) throw new Error('Add at least one team')
  if (teams.length > 200) throw new Error('Too many teams')
  if (teams.some((team) => team.length > 120))
    throw new Error('Team names must be 120 characters or fewer')
  const teamKeys = new Set(teams.map((team) => team.toLowerCase()))
  if (teamKeys.size !== teams.length)
    throw new Error('Each team name must be unique')

  const judyId = crypto.randomUUID()
  const database = await db()
  const statements = [
    database
      .prepare(
        'INSERT INTO judies (id, creator_id, title, categories, criteria) VALUES (?, ?, ?, ?, ?)',
      )
      .bind(
        judyId,
        user.id,
        title,
        JSON.stringify(categories),
        criteria || null,
      ),
    database
      .prepare(
        `INSERT INTO judy_adjudicators (id, judy_id, user_id, email, status)
           VALUES (?, ?, ?, ?, 'accepted')`,
      )
      .bind(crypto.randomUUID(), judyId, user.id, user.email),
    ...emails.map((email) =>
      database
        .prepare(
          `INSERT INTO judy_adjudicators (id, judy_id, email, status)
             VALUES (?, ?, ?, 'pending')`,
        )
        .bind(crypto.randomUUID(), judyId, email),
    ),
    ...teams.map((team, index) =>
      database
        .prepare(
          'INSERT INTO judy_teams (id, judy_id, team_name, team_number) VALUES (?, ?, ?, ?)',
        )
        .bind(crypto.randomUUID(), judyId, team, index + 1),
    ),
  ]

  try {
    await database.batch(statements)
  } catch (error) {
    console.error('create judy', error)
    throw new Error('Could not create Judy')
  }

  return { id: judyId }
}

export async function saveScore(data: {
  judyId: string
  teamId: string
  scores: Record<string, number>
  notes: string
}) {
  assertId(data.judyId)
  assertId(data.teamId)
  const user = await requireUser()
  const { judy, isCreator } = await loadParticipant(data.judyId, user.id)
  if (isCreator) throw new Error('Creators cannot adjudicate their own Judy')
  if (judy.locked === 1) throw new Error('This Judy is locked')

  const notes = data.notes.trim()
  if (!notes) throw new Error('Please add a narrative/remark before saving')
  if (notes.length > 10000) throw new Error('Remarks are too long')

  const categories = parseCategories(judy.categories)
  const scores: Record<string, number> = {}
  let total = 0
  for (const category of categories) {
    const raw = data.scores[category.name] as number | undefined
    const value =
      raw === undefined || Number.isNaN(Number(raw)) ? 0 : Number(raw)
    if (!Number.isInteger(value) || value < 0 || value > category.maxScore) {
      throw new Error(
        `${category.name} must be a whole number from 0 to ${category.maxScore}`,
      )
    }
    scores[category.name] = value
    total += value
  }

  const database = await db()
  const team = await database
    .prepare('SELECT id FROM judy_teams WHERE id = ? AND judy_id = ?')
    .bind(data.teamId, data.judyId)
    .first<{ id: string }>()
  if (!team) throw new Error('Team not found')

  const adjudicator = await database
    .prepare(
      'SELECT id FROM judy_adjudicators WHERE judy_id = ? AND user_id = ?',
    )
    .bind(data.judyId, user.id)
    .first<{ id: string }>()
  if (!adjudicator) throw new Error('You are not authorized to score this Judy')

  await database
    .prepare(
      `INSERT INTO judy_scores
           (id, judy_id, adjudicator_id, team_id, scores, total_score, notes, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
         ON CONFLICT (judy_id, adjudicator_id, team_id) DO UPDATE SET
           scores = excluded.scores,
           total_score = excluded.total_score,
           notes = excluded.notes,
           updated_at = excluded.updated_at`,
    )
    .bind(
      crypto.randomUUID(),
      data.judyId,
      user.id,
      data.teamId,
      JSON.stringify(scores),
      total,
      notes,
    )
    .run()

  return { total }
}

export async function setLocked(data: { judyId: string; locked: boolean }) {
  assertId(data.judyId)
  data = { judyId: data.judyId, locked: Boolean(data.locked) }
  const user = await requireUser()
  const { isCreator } = await loadParticipant(data.judyId, user.id)
  if (!isCreator) throw new Error('Only the creator can lock this Judy')
  const database = await db()
  await database
    .prepare('UPDATE judies SET locked = ? WHERE id = ? AND creator_id = ?')
    .bind(data.locked ? 1 : 0, data.judyId, user.id)
    .run()
  return { locked: data.locked }
}

export async function deleteJudy(data: { judyId: string }) {
  assertId(data.judyId)
  const user = await requireUser()
  const { isCreator } = await loadParticipant(data.judyId, user.id)
  if (!isCreator) throw new Error('Only the creator can delete this Judy')
  const database = await db()
  await database.batch([
    database
      .prepare('DELETE FROM judy_scores WHERE judy_id = ?')
      .bind(data.judyId),
    database
      .prepare('DELETE FROM judy_teams WHERE judy_id = ?')
      .bind(data.judyId),
    database
      .prepare('DELETE FROM judy_adjudicators WHERE judy_id = ?')
      .bind(data.judyId),
    database
      .prepare('DELETE FROM judies WHERE id = ? AND creator_id = ?')
      .bind(data.judyId, user.id),
  ])
  return { ok: true as const }
}

async function assertCreator(judyId: string) {
  const user = await requireUser()
  const { isCreator } = await loadParticipant(judyId, user.id)
  if (!isCreator) throw new Error('Only the creator can manage teams')
  return user
}

export async function addTeam(data: {
  judyId: string
  teamName: string
  teamNumber: number
}) {
  assertId(data.judyId)
  await assertCreator(data.judyId)
  const teamName = data.teamName.trim()
  const teamNumber = Number(data.teamNumber)
  if (!teamName || teamName.length > 120) throw new Error('Enter a team name')
  if (!Number.isInteger(teamNumber) || teamNumber < 1 || teamNumber > 9999) {
    throw new Error('Enter a team number')
  }
  const database = await db()
  const existing = await database
    .prepare('SELECT team_name, team_number FROM judy_teams WHERE judy_id = ?')
    .bind(data.judyId)
    .all<Pick<TeamRow, 'team_name' | 'team_number'>>()
  if (existing.results.some((team) => team.team_number === teamNumber)) {
    throw new Error('A team with this number already exists')
  }
  if (
    existing.results.some(
      (team) => team.team_name.toLowerCase() === teamName.toLowerCase(),
    )
  ) {
    throw new Error('A team with this name already exists')
  }
  await database
    .prepare(
      'INSERT INTO judy_teams (id, judy_id, team_name, team_number) VALUES (?, ?, ?, ?)',
    )
    .bind(crypto.randomUUID(), data.judyId, teamName, teamNumber)
    .run()
  return { ok: true as const }
}

export async function updateTeam(data: {
  judyId: string
  teamId: string
  teamName: string
  teamNumber: number
}) {
  assertId(data.judyId)
  assertId(data.teamId)
  await assertCreator(data.judyId)
  const teamName = data.teamName.trim()
  const teamNumber = Number(data.teamNumber)
  if (!teamName || teamName.length > 120)
    throw new Error('Team name cannot be empty')
  if (!Number.isInteger(teamNumber) || teamNumber < 1 || teamNumber > 9999) {
    throw new Error('Enter a team number')
  }
  const database = await db()
  const existing = await database
    .prepare(
      'SELECT id, team_name, team_number FROM judy_teams WHERE judy_id = ?',
    )
    .bind(data.judyId)
    .all<TeamRow>()
  if (!existing.results.some((team) => team.id === data.teamId))
    throw new Error('Team not found')
  if (
    existing.results.some(
      (team) => team.id !== data.teamId && team.team_number === teamNumber,
    )
  ) {
    throw new Error('A team with this number already exists')
  }
  if (
    existing.results.some(
      (team) =>
        team.id !== data.teamId &&
        team.team_name.toLowerCase() === teamName.toLowerCase(),
    )
  ) {
    throw new Error('A team with this name already exists')
  }
  await database
    .prepare(
      'UPDATE judy_teams SET team_name = ?, team_number = ? WHERE id = ? AND judy_id = ?',
    )
    .bind(teamName, teamNumber, data.teamId, data.judyId)
    .run()
  return { ok: true as const }
}

export async function deleteTeam(data: { judyId: string; teamId: string }) {
  assertId(data.judyId)
  assertId(data.teamId)
  await assertCreator(data.judyId)
  const database = await db()
  await database.batch([
    database
      .prepare('DELETE FROM judy_scores WHERE team_id = ? AND judy_id = ?')
      .bind(data.teamId, data.judyId),
    database
      .prepare('DELETE FROM judy_teams WHERE id = ? AND judy_id = ?')
      .bind(data.teamId, data.judyId),
  ])
  return { ok: true as const }
}

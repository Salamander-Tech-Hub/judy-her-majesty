export type Category = {
  name: string
  maxScore: number
}

export type SessionUser = {
  id: string
  email: string
  linkedInvitations: number
  dev: boolean
}

export type JudyListItem = {
  id: string
  title: string
  createdAt: string
  locked: boolean
  categoryCount: number
  role: 'creator' | 'adjudicator'
}

export type Team = {
  id: string
  teamName: string
  teamNumber: number
}

export type AdjudicatorView = {
  id: string
  userId: string | null
  email: string | null
  label: string
  status: string
}

export type ScoreView = {
  teamId: string
  adjudicatorId: string
  scores: Record<string, number>
  totalScore: number
  notes: string | null
}

export type JudyDetail = {
  judy: {
    id: string
    title: string
    categories: Category[]
    criteria: string | null
    locked: boolean
    creatorId: string
    createdAt: string
  }
  role: 'creator' | 'adjudicator'
  teams: Team[]
  adjudicators: AdjudicatorView[]
  scores: ScoreView[]
  viewerId: string
}

export type CreateJudyInput = {
  title: string
  criteria: string
  categories: Category[]
  adjudicators: string[]
  teams: string[]
}

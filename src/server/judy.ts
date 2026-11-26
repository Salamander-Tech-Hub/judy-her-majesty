import { createServerFn } from '@tanstack/react-start'

import type { CreateJudyInput } from '../lib/types'

function assertId(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error('Not found')
}

export const listJudies = createServerFn({ method: 'GET' }).handler(
  async () => {
    const { listJudies: load } = await import('./judy.server')
    return load()
  },
)

export const getJudy = createServerFn({ method: 'GET' })
  .validator((data: { judyId: string }) => {
    assertId(data.judyId)
    return data
  })
  .handler(async ({ data }) => {
    const { getJudy: load } = await import('./judy.server')
    return load(data)
  })

export const createJudy = createServerFn({ method: 'POST' })
  .validator((data: CreateJudyInput) => data)
  .handler(async ({ data }) => {
    const { createJudy: create } = await import('./judy.server')
    return create(data)
  })

export const saveScore = createServerFn({ method: 'POST' })
  .validator(
    (data: {
      judyId: string
      teamId: string
      scores: Record<string, number>
      notes: string
    }) => {
      assertId(data.judyId)
      assertId(data.teamId)
      return data
    },
  )
  .handler(async ({ data }) => {
    const { saveScore: save } = await import('./judy.server')
    return save(data)
  })

export const setLocked = createServerFn({ method: 'POST' })
  .validator((data: { judyId: string; locked: boolean }) => {
    assertId(data.judyId)
    return { judyId: data.judyId, locked: Boolean(data.locked) }
  })
  .handler(async ({ data }) => {
    const { setLocked: update } = await import('./judy.server')
    return update(data)
  })

export const deleteJudy = createServerFn({ method: 'POST' })
  .validator((data: { judyId: string }) => {
    assertId(data.judyId)
    return data
  })
  .handler(async ({ data }) => {
    const { deleteJudy: remove } = await import('./judy.server')
    return remove(data)
  })

export const addTeam = createServerFn({ method: 'POST' })
  .validator(
    (data: { judyId: string; teamName: string; teamNumber: number }) => {
      assertId(data.judyId)
      return data
    },
  )
  .handler(async ({ data }) => {
    const { addTeam: add } = await import('./judy.server')
    return add(data)
  })

export const updateTeam = createServerFn({ method: 'POST' })
  .validator(
    (data: {
      judyId: string
      teamId: string
      teamName: string
      teamNumber: number
    }) => {
      assertId(data.judyId)
      assertId(data.teamId)
      return data
    },
  )
  .handler(async ({ data }) => {
    const { updateTeam: update } = await import('./judy.server')
    return update(data)
  })

export const deleteTeam = createServerFn({ method: 'POST' })
  .validator((data: { judyId: string; teamId: string }) => {
    assertId(data.judyId)
    assertId(data.teamId)
    return data
  })
  .handler(async ({ data }) => {
    const { deleteTeam: remove } = await import('./judy.server')
    return remove(data)
  })

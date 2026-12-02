import { getPayload, Payload } from 'payload'
import config from '@/payload.config'

import { describe, it, beforeAll, expect } from 'vitest'

let payload: Payload

describe('API', () => {
  beforeAll(async () => {
    const payloadConfig = await config
    payload = await getPayload({ config: payloadConfig })
  })

  it('fetches users', async () => {
    const users = await payload.find({
      collection: 'users',
    })
    expect(users).toBeDefined()
  })

  it('allows public registration without allowing a public admin role', async () => {
    const email = `registration-${crypto.randomUUID()}@example.com`
    let userId: number | string | undefined

    try {
      const user = await payload.create({
        collection: 'users',
        data: {
          email,
          password: 'a-strong-test-password',
          role: 'admin',
        },
        overrideAccess: false,
      })
      userId = user.id

      expect(user.role).toBe('user')
    } finally {
      if (userId !== undefined) {
        await payload.delete({
          collection: 'users',
          id: userId,
          overrideAccess: true,
        })
      }
    }
  })
})

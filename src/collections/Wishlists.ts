import type { CollectionConfig } from 'payload'

export const Wishlists: CollectionConfig = {
  slug: 'wishlists',

  access: {
    read: ({ req: { user } }) => (user ? { customer: { equals: user.id } } : false),

    update: ({ req: { user } }) => (user ? { customer: { equals: user.id } } : false),

    delete: ({ req: { user } }) => (user ? { customer: { equals: user.id } } : false),

    create: ({ req: { user } }) => Boolean(user),
  },
  hooks: {
    beforeChange: [
      ({ data, req }) => {
        if (req.user) {
          data.customer = req.user.id
        }
        return data
      },
    ],
  },

  fields: [
    {
      name: 'customer',
      type: 'relationship',
      relationTo: 'users',
      required: true,
    },
    {
      name: 'products',
      type: 'relationship',
      relationTo: 'products',
      hasMany: true,
      required: true,
    },
  ],
}

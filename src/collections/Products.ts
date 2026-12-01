import type { CollectionConfig } from 'payload'

export const Products: CollectionConfig = {
  slug: 'products',
  access: {
    read: () => true,

    create: ({ req: { user } }) => user?.role === 'admin',

    update: ({ req: { user } }) => user?.role === 'admin',

    delete: ({ req: { user } }) => user?.role === 'admin',
  },

  admin: {
    useAsTitle: 'name',
  },

  hooks: {
    beforeChange: [
      ({ data }) => {
        if (data.name) {
          data.name = data.name.toUpperCase()
        }

        return data
      },
    ],
    afterChange: [
      async ({ doc, req }) => {
        const lowStockLimit = 5

        if (doc.stockQuantity <= lowStockLimit) {
          req.payload.logger.warn(
            `LOW STOCK ALERT: ${doc.name} has only ${doc.stockQuantity} items remaining!`,
          )
        }
      },
    ],
  },

  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      required: false,
    },
    {
      name: 'price',
      type: 'number',
      required: true,
      min: 1,
      max: 1000000,
    },
    {
      name: 'costPrice',
      type: 'number',
      access: {
        read: ({ req: { user } }) => user?.role === 'admin',
        update: ({ req: { user } }) => user?.role === 'admin',
      },
    },
    {
      name: 'description',
      type: 'textarea',
    },
    {
      name: 'details',
      type: 'richText',
    },
    {
      name: 'inStock',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      required: false,
    },
    {
      name: 'stockQuantity',
      type: 'number',
      label: 'Available Stock',
      defaultValue: 0,
      min: 0,
      required: true,
    },
  ],
}

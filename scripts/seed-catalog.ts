import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config.js'

const catalog = [
  {
    name: 'NOVA STUDIO HEADPHONES',
    category: 'Audio',
    price: 5499,
    description: 'Comfort-first wireless sound with rich, balanced audio.',
  },
  {
    name: 'NOVA ACTIVE SMARTWATCH',
    category: 'Wearables',
    price: 3999,
    description: 'A clear everyday companion for movement, messages, and more.',
  },
  {
    name: 'NOVA MINI BLUETOOTH SPEAKER',
    category: 'Audio',
    price: 2499,
    description: 'Room-filling sound in a compact, easy-to-carry design.',
  },
  {
    name: 'NOVA MECHANICAL KEYBOARD',
    category: 'Accessories',
    price: 4499,
    description: 'A satisfying, comfortable typing upgrade for your desk.',
  },
  {
    name: 'NOVA 20,000 MAH POWER BANK',
    category: 'Accessories',
    price: 1799,
    description: 'Reliable backup power for long days away from an outlet.',
  },
  {
    name: 'NOVA 8-IN-1 USB-C HUB',
    category: 'Accessories',
    price: 3299,
    description: 'One tidy hub to connect your everyday work essentials.',
  },
]

const payload = await getPayload({ config: await config })
const categoryIds = new Map<string, number>()

for (const name of new Set(catalog.map((product) => product.category))) {
  const found = await payload.find({
    collection: 'categories',
    where: { name: { equals: name } },
    limit: 1,
    overrideAccess: true,
  })

  const category =
    found.docs[0] ??
    (await payload.create({
      collection: 'categories',
      data: { name },
      overrideAccess: true,
    }))

  categoryIds.set(name, Number(category.id))
}

let created = 0

for (const product of catalog) {
  const existing = await payload.find({
    collection: 'products',
    where: { name: { equals: product.name } },
    limit: 1,
    overrideAccess: true,
  })

  if (existing.docs.length > 0) continue

  await payload.create({
    collection: 'products',
    data: {
      name: product.name,
      price: product.price,
      description: product.description,
      category: categoryIds.get(product.category),
      inStock: true,
      stockQuantity: 24,
    },
    overrideAccess: true,
  })

  created += 1
}

console.log(`Catalog seed complete: ${created} new products added.`)
process.exit(0)

'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/auth'
import { toSlug } from '@/lib/utils'
import { fetchEbayPrices } from '@/app/actions/prices'

export async function createFigure(formData: FormData) {
  await requireAdmin()
  const name = (formData.get('name') as string).trim()
  const character = (formData.get('character') as string).trim()
  const series = (formData.get('series') as string).trim()
  const arc = (formData.get('arc') as string | null)?.trim() || null
  const releaseDateRaw = formData.get('releaseDate') as string | null
  const msrpRaw = formData.get('msrp') as string | null
  const isWebExclusive = formData.get('isWebExclusive') === 'true'
  const isRerelease = formData.get('isRerelease') === 'true'
  const isThirdParty = formData.get('isThirdParty') === 'true'
  const brand = isThirdParty ? (formData.get('brand') as string | null)?.trim() || null : null
  const accessories = formData.getAll('accessories').map((a) => (a as string).trim()).filter(Boolean)

  if (!name || !character || !series) {
    throw new Error('Name, character, and series are required.')
  }

  const baseSlug = toSlug(name)
  // Ensure uniqueness by appending a suffix if needed
  let slug = baseSlug
  let suffix = 1
  while (await prisma.figure.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${suffix++}`
  }

  const figure = await prisma.figure.create({
    data: {
      slug,
      name,
      character,
      series,
      arc: arc || null,
      releaseDate: releaseDateRaw ? new Date(releaseDateRaw) : null,
      msrp: msrpRaw ? parseFloat(msrpRaw) : null,
      isWebExclusive,
      isRerelease,
      isThirdParty,
      brand,
      accessories,
      images: [],
    },
  })

  revalidatePath('/admin')
  revalidatePath('/')

  return figure.id
}

export async function updateFigure(id: string, formData: FormData) {
  await requireAdmin()
  const name = (formData.get('name') as string).trim()
  const character = (formData.get('character') as string).trim()
  const series = (formData.get('series') as string).trim()
  const arc = (formData.get('arc') as string | null)?.trim() || null
  const releaseDateRaw = formData.get('releaseDate') as string | null
  const msrpRaw = formData.get('msrp') as string | null
  const isWebExclusive = formData.get('isWebExclusive') === 'true'
  const isRerelease = formData.get('isRerelease') === 'true'
  const isThirdParty = formData.get('isThirdParty') === 'true'
  const brandValue = formData.get('brand')
  const brand = isThirdParty && typeof brandValue === 'string' ? brandValue.trim() || null : undefined

  if (!name || !character || !series) {
    throw new Error('Name, character, and series are required.')
  }

  const figure = await prisma.figure.findUnique({ where: { id }, select: { slug: true } })
  if (!figure) throw new Error('Figure not found.')

  await prisma.figure.update({
    where: { id },
    data: {
      name,
      character,
      series,
      arc: arc || null,
      releaseDate: releaseDateRaw ? new Date(releaseDateRaw) : null,
      msrp: msrpRaw ? parseFloat(msrpRaw) : null,
      isWebExclusive,
      isRerelease,
      isThirdParty,
      brand: isThirdParty ? brand : null,
    },
  })

  revalidatePath('/admin')
  revalidatePath('/')
  revalidatePath(`/figures/${figure.slug}`)
}

export async function deleteFigure(id: string) {
  await requireAdmin()
  const figure = await prisma.figure.findUnique({ where: { id }, select: { slug: true } })
  if (!figure) throw new Error('Figure not found.')

  await prisma.figure.delete({ where: { id } })

  revalidatePath('/admin')
  revalidatePath('/')
  revalidatePath(`/figures/${figure.slug}`)
}

export async function scrapeFigures(): Promise<{ imported: number; skipped: number; figures: number }> {
  await requireAdmin()

  const figures = await prisma.figure.findMany({ select: { id: true } })

  let imported = 0
  let skipped = 0

  for (const figure of figures) {
    const result = await fetchEbayPrices(figure.id, 3)
    imported += result.imported
    skipped += result.skipped
  }

  return { imported, skipped, figures: figures.length }
}

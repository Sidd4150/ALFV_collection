'use server'

import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { randomUUID } from 'node:crypto'
import { CollectionStatus, Prisma } from '@/generated/prisma'

async function getOrCreateUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  if (!user.email) throw new Error('An email address is required')
  const preferred = typeof user.user_metadata?.username === 'string'
    ? user.user_metadata.username.trim() : user.email.split('@')[0]
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await prisma.user.upsert({
        where: { supabaseId: user.id },
        update: {},
        create: {
          supabaseId: user.id,
          email: user.email,
          username: attempt === 0 ? preferred || 'Collector' : `${preferred || 'Collector'}-${randomUUID()}`,
        },
      })
    } catch (error) {
      if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2002') throw error
      const existing = await prisma.user.findUnique({ where: { supabaseId: user.id } })
      if (existing) return existing
      if (attempt === 2) throw error
    }
  }
  throw new Error('Could not create your profile')
}

export async function upsertCollection(
  figureId: string,
  status: CollectionStatus,
  purchasePrice?: number,
  condition?: string,
  notes?: string,
  quantity?: number
) {
  if (!Object.values(CollectionStatus).includes(status)) throw new Error('Invalid status')
  if (quantity !== undefined && (!Number.isSafeInteger(quantity) || quantity < 1)) throw new Error('Quantity must be a positive integer')
  if (purchasePrice !== undefined && (!Number.isFinite(purchasePrice) || purchasePrice < 0)) throw new Error('Invalid purchase price')
  const dbUser = await getOrCreateUser()

  await prisma.userCollection.upsert({
    where: { userId_figureId: { userId: dbUser.id, figureId } },
    update: { status, purchasePrice: purchasePrice ?? null, condition: condition ?? null, notes: notes ?? null, quantity: quantity ?? 1 },
    create: { userId: dbUser.id, figureId, status, purchasePrice: purchasePrice ?? null, condition: condition ?? null, notes: notes ?? null, quantity: quantity ?? 1 },
  })

  revalidatePath('/collection')
  revalidatePath(`/figures/[slug]`, 'page')
}

export async function removeFromCollection(figureId: string) {
  const dbUser = await getOrCreateUser()

  await prisma.userCollection.deleteMany({
    where: { userId: dbUser.id, figureId },
  })

  revalidatePath('/collection')
  revalidatePath(`/figures/[slug]`, 'page')
}

export async function batchRemoveFromCollection(figureIds: string[]) {
  if (figureIds.length === 0) return
  const dbUser = await getOrCreateUser()

  await prisma.userCollection.deleteMany({
    where: { userId: dbUser.id, figureId: { in: figureIds } },
  })

  revalidatePath('/collection')
  revalidatePath(`/figures/[slug]`, 'page')
}

export async function batchAddToCollection(figureIds: string[]) {
  if (figureIds.length === 0) return
  const dbUser = await getOrCreateUser()

  await prisma.userCollection.createMany({
    data: figureIds.map((figureId) => ({
      userId: dbUser.id,
      figureId,
      status: CollectionStatus.OWNED,
    })),
    skipDuplicates: true,
  })

  revalidatePath('/collection')
  revalidatePath(`/figures/[slug]`, 'page')
}

export async function getCollectionEntry(figureId: string) {
  try {
    const dbUser = await getOrCreateUser()
    return prisma.userCollection.findUnique({
      where: { userId_figureId: { userId: dbUser.id, figureId } },
    })
  } catch {
    return null
  }
}

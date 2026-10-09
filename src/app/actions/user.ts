'use server'

import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'

export async function deleteAccount() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  try {
    // Roll back collection deletion if the auth service refuses deletion.
    await prisma.$transaction(async (tx) => {
      await tx.user.deleteMany({ where: { supabaseId: user.id } })
      const { error } = await supabaseAdmin.auth.admin.deleteUser(user.id)
      if (error) throw error
    }, { timeout: 15000 })
  } catch (error) {
    console.error('Account deletion failed', error)
    return { error: 'Account deletion could not be completed. Please retry or contact support.' }
  }

  // Sign out the session
  await supabase.auth.signOut()

  redirect('/')
}

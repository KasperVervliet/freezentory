import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Drawer, Freezer, Item } from '../types'

export function useInventory(enabled: boolean) {
  const [freezers, setFreezers] = useState<Freezer[]>([])
  const [drawers, setDrawers] = useState<Drawer[]>([])
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setError(null)
    const [f, d, i] = await Promise.all([
      supabase.from('freezers').select('*').order('position'),
      supabase.from('drawers').select('*').order('position'),
      supabase.from('items').select('*').order('name'),
    ])
    if (f.error || d.error || i.error) {
      setError(f.error?.message ?? d.error?.message ?? i.error?.message ?? 'Failed to load')
      setLoading(false)
      return
    }
    setFreezers(f.data as Freezer[])
    setDrawers(d.data as Drawer[])
    setItems(i.data as Item[])
    setLoading(false)
  }, [])

  useEffect(() => {
    if (!enabled) return
    load()

    const channel = supabase
      .channel('inventory-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'freezers' }, load)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'drawers' }, load)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'items' }, load)
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [enabled, load])

  // ── Mutations ─────────────────────────────────────────────────────────────
  const addItem = useCallback(async (drawerId: string, name: string, quantity: number) => {
    await supabase.from('items').insert({ drawer_id: drawerId, name, quantity })
    await load()
  }, [load])

  const setItemQuantity = useCallback(async (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      await supabase.from('items').delete().eq('id', itemId)
    } else {
      await supabase.from('items').update({ quantity }).eq('id', itemId)
    }
    await load()
  }, [load])

  const renameItem = useCallback(async (itemId: string, name: string) => {
    await supabase.from('items').update({ name }).eq('id', itemId)
    await load()
  }, [load])

  const deleteItem = useCallback(async (itemId: string) => {
    await supabase.from('items').delete().eq('id', itemId)
    await load()
  }, [load])

  const addDrawer = useCallback(async (freezerId: string, name: string, position: number) => {
    await supabase.from('drawers').insert({ freezer_id: freezerId, name, position })
    await load()
  }, [load])

  const deleteDrawer = useCallback(async (drawerId: string) => {
    await supabase.from('drawers').delete().eq('id', drawerId)
    await load()
  }, [load])

  const renameFreezer = useCallback(async (freezerId: string, name: string) => {
    await supabase.from('freezers').update({ name }).eq('id', freezerId)
    await load()
  }, [load])

  return {
    freezers,
    drawers,
    items,
    loading,
    error,
    reload: load,
    addItem,
    setItemQuantity,
    renameItem,
    deleteItem,
    addDrawer,
    deleteDrawer,
    renameFreezer,
  }
}

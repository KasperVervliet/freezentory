import { useMemo, useState } from 'react'
import { isSupabaseConfigured } from '../lib/supabase'
import { useInventory } from '../hooks/useInventory'
import { DrawerCard } from './DrawerCard'

export function Inventory() {
  const inv = useInventory(true)
  const [activeFreezerId, setActiveFreezerId] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  // Default to the first freezer once data loads.
  const freezerId = activeFreezerId ?? inv.freezers[0]?.id ?? null

  const freezerDrawers = useMemo(
    () => inv.drawers.filter((d) => d.freezer_id === freezerId),
    [inv.drawers, freezerId],
  )

  const query = search.trim().toLowerCase()
  const matchingItemIds = useMemo(() => {
    if (!query) return null
    return new Set(inv.items.filter((i) => i.name.toLowerCase().includes(query)).map((i) => i.id))
  }, [inv.items, query])

  const addDrawer = () => {
    if (!freezerId) return
    const name = prompt('Name this drawer (e.g. "Top Drawer")')?.trim()
    if (name) inv.addDrawer(freezerId, name, freezerDrawers.length)
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6 text-center">
        <div className="mb-3 text-5xl">🧊</div>
        <h1 className="text-2xl font-bold text-white">Freezentory</h1>
        <div className="mt-4 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-200">
          Supabase isn't configured yet. Add your project URL and anon key to a{' '}
          <code className="rounded bg-black/30 px-1">.env</code> file, then restart the dev server.
        </div>
      </div>
    )
  }

  if (inv.loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-500">
        <div className="animate-pulse text-4xl">🧊</div>
      </div>
    )
  }

  if (inv.error) {
    return (
      <div className="mx-auto max-w-md p-6">
        <p className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
          {inv.error}
        </p>
        <button onClick={inv.reload} className="mt-3 text-sm text-frost-400 underline">
          Try again
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-md">
      <header className="sticky top-0 z-10 border-b border-slate-800 bg-slate-900/90 px-4 pb-3 pt-4 backdrop-blur">
        <div className="mb-3">
          <h1 className="text-xl font-bold text-white">🧊 Freezentory</h1>
        </div>

        {/* Freezer switcher */}
        <div className="flex gap-2">
          {inv.freezers.map((f) => (
            <button
              key={f.id}
              onClick={() => setActiveFreezerId(f.id)}
              onDoubleClick={() => {
                const name = prompt('Rename freezer', f.name)?.trim()
                if (name) inv.renameFreezer(f.id, name)
              }}
              className={`flex-1 rounded-xl px-3 py-2 text-sm font-medium transition ${
                f.id === freezerId
                  ? 'bg-frost-500 text-white'
                  : 'bg-slate-800 text-slate-400 active:bg-slate-700'
              }`}
            >
              {f.name}
            </button>
          ))}
        </div>

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search all food…"
          className="mt-3 w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-frost-500 focus:outline-none"
        />
      </header>

      <main className="space-y-4 px-4 py-4 pb-24">
        {freezerDrawers.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">
            No drawers yet. Add one below.
          </p>
        )}

        {freezerDrawers.map((drawer) => {
          const drawerItems = inv.items
            .filter((i) => i.drawer_id === drawer.id)
            .filter((i) => !matchingItemIds || matchingItemIds.has(i.id))

          // While searching, hide drawers with no matches.
          if (query && drawerItems.length === 0) return null

          return (
            <DrawerCard
              key={drawer.id}
              name={drawer.name}
              items={drawerItems}
              onAddItem={(name, qty) => inv.addItem(drawer.id, name, qty)}
              onSetQuantity={inv.setItemQuantity}
              onRenameItem={inv.renameItem}
              onDeleteItem={inv.deleteItem}
              onDeleteDrawer={() => inv.deleteDrawer(drawer.id)}
            />
          )
        })}

        {!query && (
          <button
            onClick={addDrawer}
            className="w-full rounded-2xl border border-dashed border-slate-700 py-3 text-sm font-medium text-slate-400 active:bg-slate-800"
          >
            + Add drawer
          </button>
        )}
      </main>
    </div>
  )
}

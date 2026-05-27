import type { Item } from '../types'
import { ItemRow } from './ItemRow'
import { AddItemForm } from './AddItemForm'

interface Props {
  name: string
  items: Item[]
  onAddItem: (name: string, quantity: number) => void
  onSetQuantity: (id: string, quantity: number) => void
  onRenameItem: (id: string, name: string) => void
  onDeleteItem: (id: string) => void
  onDeleteDrawer: () => void
}

export function DrawerCard({
  name,
  items,
  onAddItem,
  onSetQuantity,
  onRenameItem,
  onDeleteItem,
  onDeleteDrawer,
}: Props) {
  const total = items.reduce((sum, i) => sum + i.quantity, 0)

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
      <header className="mb-3 flex items-center justify-between">
        <h2 className="font-semibold text-white">
          {name}
          <span className="ml-2 text-sm font-normal text-slate-500">
            {total} {total === 1 ? 'item' : 'items'}
          </span>
        </h2>
        <button
          onClick={() => {
            if (confirm(`Delete "${name}" and everything in it?`)) onDeleteDrawer()
          }}
          className="text-xs text-slate-500 active:text-red-400"
        >
          Remove drawer
        </button>
      </header>

      <div className="space-y-2">
        {items.length === 0 && (
          <p className="px-1 py-2 text-sm text-slate-500">Empty — add something below.</p>
        )}
        {items.map((item) => (
          <ItemRow
            key={item.id}
            item={item}
            onSetQuantity={onSetQuantity}
            onRename={onRenameItem}
            onDelete={onDeleteItem}
          />
        ))}
        <AddItemForm onAdd={onAddItem} />
      </div>
    </section>
  )
}

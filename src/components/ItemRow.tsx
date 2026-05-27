import { useState } from 'react'
import type { Item } from '../types'

interface Props {
  item: Item
  onSetQuantity: (id: string, quantity: number) => void
  onRename: (id: string, name: string) => void
  onDelete: (id: string) => void
}

export function ItemRow({ item, onSetQuantity, onRename, onDelete }: Props) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(item.name)

  const saveName = () => {
    const trimmed = name.trim()
    if (trimmed && trimmed !== item.name) onRename(item.id, trimmed)
    else setName(item.name)
    setEditing(false)
  }

  return (
    <div className="flex items-center gap-2 rounded-xl bg-slate-800/60 px-3 py-2">
      {editing ? (
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={saveName}
          onKeyDown={(e) => e.key === 'Enter' && saveName()}
          className="min-w-0 flex-1 rounded-lg bg-slate-700 px-2 py-1 text-white focus:outline-none"
        />
      ) : (
        <button
          onClick={() => setEditing(true)}
          className="min-w-0 flex-1 truncate text-left text-white"
          title="Tap to rename"
        >
          {item.name}
        </button>
      )}

      <div className="flex items-center gap-1.5">
        <button
          onClick={() => onSetQuantity(item.id, item.quantity - 1)}
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-700 text-lg text-white active:scale-95"
          aria-label="Decrease quantity"
        >
          −
        </button>
        <span className="w-7 text-center font-semibold tabular-nums text-white">
          {item.quantity}
        </span>
        <button
          onClick={() => onSetQuantity(item.id, item.quantity + 1)}
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-frost-600 text-lg text-white active:scale-95"
          aria-label="Increase quantity"
        >
          +
        </button>
      </div>

      <button
        onClick={() => onDelete(item.id)}
        className="ml-1 flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 active:scale-95 active:text-red-400"
        aria-label="Remove item"
      >
        🗑
      </button>
    </div>
  )
}

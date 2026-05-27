import { useState } from 'react'

interface Props {
  onAdd: (name: string, quantity: number) => void
}

export function AddItemForm({ onAdd }: Props) {
  const [name, setName] = useState('')
  const [quantity, setQuantity] = useState(1)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    onAdd(trimmed, quantity)
    setName('')
    setQuantity(1)
  }

  return (
    <form onSubmit={submit} className="flex items-center gap-2 pt-1">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Add food…"
        className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-white placeholder-slate-500 focus:border-frost-500 focus:outline-none"
      />
      <div className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-1.5 py-1">
        <button
          type="button"
          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-lg text-slate-300 active:scale-95"
          aria-label="Decrease"
        >
          −
        </button>
        <span className="w-5 text-center tabular-nums text-white">{quantity}</span>
        <button
          type="button"
          onClick={() => setQuantity((q) => q + 1)}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-lg text-slate-300 active:scale-95"
          aria-label="Increase"
        >
          +
        </button>
      </div>
      <button
        type="submit"
        className="rounded-xl bg-frost-500 px-4 py-2 font-semibold text-white active:scale-95"
      >
        Add
      </button>
    </form>
  )
}

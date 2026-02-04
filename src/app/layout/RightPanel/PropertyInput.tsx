interface PropertyInputProps {
  label: string
  value: number
  onChange: (value: number) => void
  suffix?: string
}

export function PropertyInput({ label, value, onChange, suffix }: PropertyInputProps) {
  return (
    <div className="flex items-center gap-1">
      <label className="text-xs text-neutral-500 w-4">{label}</label>
      <div className="flex-1 relative">
        <input
          type="number"
          value={Math.round(value * 100) / 100}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          className="w-full px-2 py-1 text-sm bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
        />
        {suffix && (
          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-neutral-400">
            {suffix}
          </span>
        )}
      </div>
    </div>
  )
}

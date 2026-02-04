interface SectionProps {
  title: string
  children: React.ReactNode
}

export function Section({ title, children }: SectionProps) {
  return (
    <div className="px-4 py-3 border-b border-neutral-100">
      <h4 className="text-xs font-medium text-neutral-500 uppercase tracking-wide mb-2">
        {title}
      </h4>
      {children}
    </div>
  )
}

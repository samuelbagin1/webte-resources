import { Button } from "@/components/ui/button"

/** Props prepínača jednej hodnoty. */
export type ParamChoiceProps = {
  label: string
  value: string
  options: readonly string[]
  onChange: (value: string) => void
}

/** Skupina tlačidiel; vybrané má `aria-pressed` a znak `✓`, nie iba farbu. */
export function ParamChoice({ label, value, options, onChange }: ParamChoiceProps) {
  return (
    <div role="group" aria-label={label} className="flex min-w-0 flex-wrap items-center gap-1.5">
      <span className="font-mono text-xs text-muted-foreground">{label}</span>
      {options.map((option) => (
        <Button
          key={option}
          type="button"
          size="xs"
          variant={option === value ? "secondary" : "outline"}
          aria-pressed={option === value}
          onClick={() => onChange(option)}
          className="font-mono"
        >
          {option === value && <span aria-hidden>✓ </span>}
          {option}
        </Button>
      ))}
    </div>
  )
}

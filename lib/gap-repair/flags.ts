// Non-written module flags. Default off. Students do not see shells unless
// the owner turns a flag on locally. No production database flag is written.

export const SHELL_FLAGS = [
  'listening',
  'speaking',
  'performance',
  'creation',
  'portfolio',
  'fieldwork',
  'project',
  'practical',
] as const

export type ShellFlag = (typeof SHELL_FLAGS)[number]

export const SHELL_FLAG_DEFAULTS: Record<ShellFlag, false> = {
  listening: false,
  speaking: false,
  performance: false,
  creation: false,
  portfolio: false,
  fieldwork: false,
  project: false,
  practical: false,
}

export const LOCAL_SHELL_FLAG_KEY = 'dse_gap_repair_local_shell_flags'

export function isShellFlag(value: string): value is ShellFlag {
  return (SHELL_FLAGS as readonly string[]).includes(value)
}

export function envFlagName(flag: ShellFlag): string {
  return `GAP_REPAIR_SHELL_${flag.toUpperCase()}`
}

export function readEnvShellFlag(flag: ShellFlag, env: Record<string, string | undefined> = process.env): boolean {
  return env[envFlagName(flag)] === 'true'
}

export function readLocalShellFlags(): Partial<Record<ShellFlag, boolean>> {
  try {
    const raw = localStorage.getItem(LOCAL_SHELL_FLAG_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, unknown>
    const out: Partial<Record<ShellFlag, boolean>> = {}
    for (const flag of SHELL_FLAGS) {
      if (parsed[flag] === true) out[flag] = true
    }
    return out
  } catch {
    return {}
  }
}

export function writeLocalShellFlag(flag: ShellFlag, on: boolean): void {
  try {
    const next = { ...readLocalShellFlags(), [flag]: on }
    localStorage.setItem(LOCAL_SHELL_FLAG_KEY, JSON.stringify(next))
  } catch {
    /* storage blocked */
  }
}

export function isShellEnabled(
  flag: ShellFlag,
  options: { env?: Record<string, string | undefined>; localOn?: boolean; allowLocal?: boolean } = {},
): boolean {
  if (readEnvShellFlag(flag, options.env ?? process.env)) return true
  if (options.allowLocal && options.localOn) return true
  return SHELL_FLAG_DEFAULTS[flag]
}

// Local form-shell flags. Server-only usage. Default closed.
// Only the exact string "true" opens a flag. Never NEXT_PUBLIC_.

function flagOn(name: string): boolean {
  return process.env[name] === 'true'
}

export function localFormsPreviewOpen(
  nodeEnv: string | undefined = process.env.NODE_ENV,
  flag: string | undefined = process.env.LOCAL_FORMS_PREVIEW,
): boolean {
  return nodeEnv !== 'production' && flag === 'true'
}

export function listeningShellEnabled(): boolean {
  return flagOn('LOCAL_FORMS_LISTENING')
}

export function speakingShellEnabled(): boolean {
  return flagOn('LOCAL_FORMS_SPEAKING')
}

export function sbaSupportShellEnabled(): boolean {
  return flagOn('LOCAL_FORMS_SBA_SUPPORT')
}

export function practicalShellEnabled(): boolean {
  return flagOn('LOCAL_FORMS_PRACTICAL')
}

export function shellFlagState() {
  return {
    listening: listeningShellEnabled(),
    speaking: speakingShellEnabled(),
    sbaSupport: sbaSupportShellEnabled(),
    practical: practicalShellEnabled(),
  }
}

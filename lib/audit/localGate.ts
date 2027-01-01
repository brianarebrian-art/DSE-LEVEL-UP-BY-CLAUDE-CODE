// Local-only preview gate. Production and unset flags both stay closed.
export function isLocalAuditPreviewOpen(
  nodeEnv: string | undefined = process.env.NODE_ENV,
  flag: string | undefined = process.env.LOCAL_AUDIT_PREVIEW,
): boolean {
  return nodeEnv !== 'production' && flag === 'true'
}

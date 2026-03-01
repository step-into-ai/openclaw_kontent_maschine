export function buildHookPayload(ctx, cfg) {
  return {
    format: '9:16',
    date: ctx.date,
    title: 'OpenCLAW Update',
    versionText: `Version ${ctx.version}`,
    logoPath: cfg.logoPath,
    remotionMode: 'claude-code + remotion-best-practices'
  };
}

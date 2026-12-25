// The flying sheet uses a shadow root so duplicate SVG and form ids never
// interfere with the next job. Next emits both linked CSS and development styles.
export function panelStyles(): string {
  return Array.from(document.styleSheets, (sheet) => {
    if (sheet.disabled || (sheet.href && new URL(sheet.href).origin !== location.origin)) return '';
    return Array.from(sheet.cssRules, (rule) => rule.cssText).join('\n');
  }).join('\n');
}

// This program runs before CSS paints the page. Only known attributes are set.
// The storage key is a data attribute. User values never become executable code.
const init = `(() => {
  try {
    const key = document.currentScript.dataset.storage;
    const value = JSON.parse(localStorage.getItem(key));
    if (!value || !['tide', 'graphite', 'orchid', 'amber'].includes(value.backdrop)) return;
    if (typeof value.neutralUI !== 'boolean' || typeof value.neutralBackdrop !== 'boolean') return;
    const ui = document.documentElement.dataset;
    ui.uiMaterial = ['glass', 'solid'].includes(value.material) ? value.material : 'auto';
    ui.uiNeutral = String(value.neutralUI);
    ui.uiBackdrop = value.backdrop;
    ui.uiBackdropNeutral = String(value.neutralBackdrop);
  } catch {}
})();`;

/** Optional for server-rendered pages. Place in head with the same key as GlassProvider. */
export function AppearanceScript({
  storageKey = 'glass.appearance.v1',
  nonce,
}: {
  storageKey?: string;
  nonce?: string;
}) {
  return (
    <script nonce={nonce} data-storage={storageKey}>
      {init}
    </script>
  );
}

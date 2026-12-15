/**
 * Public assets (files in `public/`) are referenced with root-absolute
 * paths, but the GitHub Pages deploy builds with `--base=/BBC/`.
 * Prefixing keeps those URLs working under the sub-path.
 */
export const assetUrl = (path: string): string => {
  const base = import.meta.env.BASE_URL || '/';
  if (path.startsWith('/')) return `${base}${path.slice(1)}`;
  return `${base}${path}`;
};

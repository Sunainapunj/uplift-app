/** Prefixes a file in /public with the deploy base path ("/" locally, "/uplift-app/" on GitHub Pages). */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;

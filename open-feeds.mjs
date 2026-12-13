import { cp, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const releasedFeeds = new URL('./released/feeds/', import.meta.url);
const releasedDemos = new URL('./released/code-video/demos/', import.meta.url);

// Portal builds serve the already released feed and its offline demos byte for byte.
export async function copyReleasedCourses(distDir) {
  const { items } = JSON.parse(await readFile(new URL('open-labs/catalog.json', releasedFeeds), 'utf8'));
  await cp(releasedFeeds, join(distDir, 'feeds'), { recursive: true });
  await cp(releasedDemos, join(distDir, 'code-video/demos'), { recursive: true });
  return items;
}

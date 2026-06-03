export function extractIdFromUrl(url: string): number {
  const segment = url.split('/').pop();
  return Number(segment ?? 0);
}

export function extractIdsFromUrls(urls: string[]): number[] {
  return urls.map(extractIdFromUrl).filter((id) => id > 0);
}

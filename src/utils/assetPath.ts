export function assetPath(filename: string): string {
  return `${import.meta.env.BASE_URL.replace(/\/$/, "")}/images/${filename}`;
}

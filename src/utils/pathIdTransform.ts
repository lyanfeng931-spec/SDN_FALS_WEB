export function transformIdToPath(id: string) {
  return `/monitorsystem/N${id.replaceAll('@', 'r')}S`
}

export function transformPathToId(path: string) {
  return path.replace('/monitorsystem/', '').replace(/[NSr]/g, match => match === 'r' ? '@' : '')
}

import { omitBy } from 'es-toolkit'

export function omitFalsy<T extends Record<string, any>>(obj: T) {
  return omitBy(obj, value => !value && value !== 0)
}

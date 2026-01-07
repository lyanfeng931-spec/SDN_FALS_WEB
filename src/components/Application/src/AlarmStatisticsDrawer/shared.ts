import type { RowVO } from './types'

export function formatName({ row }: { row: RowVO }) {
  const name = row.TreeNodeBaseInfos.map(item => `[${item.TreeNodeName}]`).join('')
  return `${name}[${row.QuantityName}]`
}

import type { VxeTableDefines } from 'vxe-table'

export function getPrefixConfig(icon: string): VxeTableDefines.MenuFirstOption['prefixConfig'] {
  return { icon: () => <span innerHTML={icon} />, className: 'vxe-menu--prefix-icon' }
}

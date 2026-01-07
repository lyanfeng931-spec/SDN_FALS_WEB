import type { App, Directive, DirectiveBinding } from 'vue'
import { debounce } from 'es-toolkit/function'

interface AutoPageSizeBinding {
  callback: (pageSize: number) => void
  minRows: number
}

const autoPageSizeDirective: Directive<HTMLElement, AutoPageSizeBinding> = {
  mounted(el, binding: DirectiveBinding<AutoPageSizeBinding>) {
    const { callback, minRows = 5 } = binding.value
    if (typeof callback !== 'function') return

    const computePageSize = () => {
      const availableHeight = el.clientHeight

      const rowHeight = 38

      const usableHeight = availableHeight - 38 - 42 // 减去表头的高度和分页的高度

      const pageSize = Math.max(Math.floor(usableHeight / rowHeight), minRows)
      callback(pageSize)
    }

    const debounceCompute = debounce(computePageSize, 0)

    computePageSize()

    window.addEventListener('resize', debounceCompute);

    (el as any)._autoPageSizeCleanup = () => {
      window.removeEventListener('resize', debounceCompute)
    }
  },

  beforeUnmount(el: any) {
    if (el._autoPageSizeCleanup) {
      el._autoPageSizeCleanup()
    }
  },
}

export function setupAutoPageSizeDirective(app: App) {
  app.directive('auto-page-size', autoPageSizeDirective)
}

export default autoPageSizeDirective

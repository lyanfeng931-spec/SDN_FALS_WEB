import { ref } from 'vue'
import { ErrorHandle } from '@/common/common'
import { defHttp } from '@/utils/http/axios'

export type EagleType = 'device' | 'quantity' | 'cabinet'
export const TEMPLATE_NAME = 'room2DMapTemplate'
export interface CabinetT {
  eaglename: string
  eaglesign: string
  eagletype: string
}
export const clickData = ref<CabinetT>({
  eaglename: '',
  eaglesign: '',
  eagletype: '',
})
export function clickDataset(data: CabinetT) {
  clickData.value = data
}
export function useRoomSvg() {
  const svgContent = ref('')
  async function loadSvgContent(name: string) {
    try {
      svgContent.value = await defHttp.get<never, string>({ url: `/pwsvg/svg/${name}.svg` }, { isTransformResponse: false })
    } catch (err: any) {
      if (err.response.status === 404) {
        svgContent.value = await defHttp.get<never, string>({ url: `/pwsvg/svg/${TEMPLATE_NAME}.svg` }, { isTransformResponse: false })
        throw new Error('资源获取失败，将使用模版图')
      } else {
        ErrorHandle(err)
      }
    }
  }
  function getSignFromSvg(element: SVGElement, nodeType: EagleType, selector: string) { // name   eaglesign  type
    return Array.from(element.querySelectorAll(`[data-eagletype="${nodeType}"]`)).map(el => el.getAttribute(selector))
  }

  return {
    svgContent,
    loadSvgContent,
    getSignFromSvg,
  }
}

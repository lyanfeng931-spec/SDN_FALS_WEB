import { BasicDrawer } from '@/components/Drawer/index'
import Colorcfg from '@/views/powercomweb/datacfg/colorcfg/components/colorcfg.vue'
import { datacfgStore } from '@/views/powercomweb/datacfg/components/datacfg'
import AlarmCfg from '@/views/powercomweb/datacfg/globalcfg/index.vue'
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'SettingDrawer',
  setup(_, { attrs }) {
    const datacfgInstance = datacfgStore()
    function OpenDrawer(visible) {
      if (!visible) {
        datacfgInstance.setUpdateColorPage()
      }
    }

    return () => (
      <BasicDrawer
        {...attrs}
        title="项目配置"
        width={520}
        wrapClassName="setting-drawer"
        onAfterVisibleChange={OpenDrawer}
      >
        <div class="bg-[#40aeff] text-white w-[520px] flex justify-center">告警颜色设置</div>
        <Colorcfg />
        <div class="bg-[#40aeff] text-white w-[520px] flex justify-center">告警弹窗设置</div>
        <AlarmCfg />
      </BasicDrawer>
    )
  },
})

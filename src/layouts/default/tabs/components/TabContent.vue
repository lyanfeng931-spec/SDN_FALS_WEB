<script lang="ts">
import type { PropType } from 'vue'
import type { RouteLocationNormalized } from 'vue-router'
import type { TabContentProps } from '../types'

import { RedoOutlined } from '@ant-design/icons-vue'
import { message, Modal } from 'ant-design-vue'
import { computed, defineComponent, ref, unref, watch } from 'vue'

import { useRouter } from 'vue-router'

import { SjKey } from '@/components/Application/src/AlarmDistribution'
import { Dropdown } from '@/components/Dropdown/index'
import { Icon } from '@/components/Icon'
import { useDesign } from '@/hooks/web/useDesign'
import { useI18n } from '@/hooks/web/useI18n'
import { useMultipleTabStore } from '@/store/modules/multipleTab'
import { useTabDropdown } from '../useTabDropdown'

export let commcuid
export default defineComponent({
  name: 'TabContent',
  components: {
    Dropdown,
    Icon,
    RedoOutlined,
  },
  props: {
    tabItem: {
      type: Object as PropType<RouteLocationNormalized>,
      default: null,
    },
    isExtra: Boolean,
  },
  setup(props) {
    const { prefixCls } = useDesign('multiple-tabs-content')
    const { t } = useI18n()
    const SjKeysl = SjKey()
    const routerName = ref('')
    // SjKeysl.$onAction(({ name, args }) => {
    //   if (name == 'setAmPageName' && args.length == 1) {
    //     setTimeout(() => {
    //       routerName.value = SjKeysl.getAmPageName
    //     }, 10)
    //   }
    // })
    const recordRouter = ref('') as any
    let cfgpath = ''
    const Tabjudgment = ref('Monitorsystem')
    const strID = ref('-1') // 站点信息节点的id
    const cuID = ref('-1') as any // 采集管理节点的CUid
    const cutype = ref('-1') // 采集管理节点的类型
    const deviceid = ref('-1') as any // 采集管理节点的deviceid
    const refreshjudgment = ref(false)
    function refreshjudgmentfun() {
      refreshjudgment.value = !refreshjudgment.value
    }

    const getTitle = computed(() => {
      const { tabItem: { meta } = {} } = props
      return meta && t(meta.title as string)
    })

    const DisplayTypejudgment = ref()
    const eTreeNodeTypejudgment = ref()
    watch(
      () => SjKeysl.getAmPageName,
      (name) => {
        if (name?.includes('AMconfig')) {
          const n = name.split('/')
          Tabjudgment.value = 'AMconfig'
          cuID.value = n?.[2] ? decodeURIComponent(n[2]) : '-1'
          deviceid.value = n?.[3] ? decodeURIComponent(n[3]) : '-1'

          if (n.length == 4) {
            cutype.value = 'device'
            SjKeysl.createmenucuid([deviceid.value, cutype.value])
          } else if (n.length == 3) {
            cutype.value = 'unit'
            SjKeysl.createmenucuid([cuID.value, cutype.value])
          } else if (n.length == 1) {
            SjKeysl.createmenucuid([cuID.value, cutype.value])
            cutype.value = 'root'
          } else {
            cutype.value = '-1'
          }

          if (cutype.value === 'device') {
            SjKeysl.createcuIDcutype([deviceid.value, cutype.value, cuID.value])
          } else {
            SjKeysl.createcuIDcutype([cuID.value, cutype.value])
          }
        }
      },
      { immediate: true },
    )

    const getIsTabs = computed(() => !props.isExtra)

    const getTrigger = computed((): ('contextmenu' | 'click' | 'hover')[] =>
      unref(getIsTabs) ? ['contextmenu'] : ['click'],
    )
    // const { getDropMenuList, handleMenuEvent, handleContextMenu } = useTabDropdown(
    //   props as TabContentProps,
    //   getIsTabs,
    // );
    const { getDropMenuList, handleMenuEvent } = useTabDropdown(
      props as TabContentProps,
      getIsTabs,
    )

    const Sitemenujudgment = ref(false)
    const AMcfgmenujudgment = ref(false)
    const strtreenodeid = ref()

    const lsgjpd = ref(false)

    // console.log(TreeInfo);
    const onContextMenuClick = (treeKey: string, menuKey: string) => {
      // console.log(treeKey, menuKey);
      if (Tabjudgment.value == 'AMconfig') {
        SjKeysl.createcuIDmenukey([treeKey, menuKey])
      } else {
        SjKeysl.createcuIDmenukey(['', menuKey])
      }
    }

    function handleContext(e) {
      e.preventDefault()
      Sitemenujudgment.value = false
      AMcfgmenujudgment.value = false
      let rightjudgment = false
      recordRouter.value = router.currentRoute.value
      const tname = router.currentRoute.value.name?.toString()
      const nameList = tname?.split('/')
      if (tname?.includes('AMconfig')) {
        Sitemenujudgment.value = false
        if (tname == 'AMconfig') {
          if (cuID.value == '-1') {
            rightjudgment = true
          }
        } else if (tname?.split('/').length == 3) {
          if (cuID.value == nameList?.[2] && router.currentRoute.value.meta.title == getTitle.value) {
            rightjudgment = true
          }
        } else if (tname?.split('/').length == 4) {
          // const match2 = t(tname as string).match(/S(.*)/);
          // if (match2) {
          // if (deviceid.value == match2[1].replace(/r/g, '@')) {
          rightjudgment = true
          // }
          // }
        }
      } else if (tname?.includes('Monitorsystem')) {
        Sitemenujudgment.value = true
        AMcfgmenujudgment.value = false
        cfgpath = router.currentRoute.value.path
      }
      if (rightjudgment == true) {
        if (Tabjudgment.value == 'AMconfig') {
          AMcfgmenujudgment.value = true
          // console.log(cuID.value, cutype.value);
        }
      }
    }
    function gopacfg() {
      let TreeNodeID = cfgpath.replace(/\/monitorsystem\/N|S|r/g, (match) => {
        if (match === '/monitorsystem/N') return ''
        if (match === 'S') return ''
        if (match === 'r') return '@'
      })
      localStorage.setItem('TreeNodeID', JSON.stringify({ HisTreeID: TreeNodeID, Qinfo: '' }))
      router.push('/datacfg/managecfg')
    }
    function goRpacfg(key) {
      SjKeysl.setRpaMenu(key)
    }
    const tabStore = useMultipleTabStore()
    const router = useRouter()
    function DellAllTab() {
      Modal.confirm({
        title: '温馨提示',
        content: '是否要关闭打开的所有标签页',
        onOk() {
          tabStore.closeAllTab(router)
        },
        onCancel() {},
        class: 'DefaultConfirm',
      })
    }
    return {
      DellAllTab,
      prefixCls,
      getDropMenuList,
      handleMenuEvent,
      handleContext,
      getTrigger,
      getIsTabs,
      getTitle,
      onContextMenuClick,
      Sitemenujudgment,
      AMcfgmenujudgment,
      strtreenodeid,
      lsgjpd,
      cuID,
      cutype,
      refreshjudgment,
      refreshjudgmentfun,
      DisplayTypejudgment,
      eTreeNodeTypejudgment,
      routerName,
      gopacfg,
      recordRouter,
      goRpacfg,
    }
  },
})
</script>

<template>
  <Dropdown @menu-event="handleMenuEvent">
    <div v-if="getIsTabs" :class="`${prefixCls}__info`" @contextmenu="handleContext" @click="handleContext">
      <a-dropdown :trigger="['contextmenu']">
        <span class="ml-1">{{ getTitle }}</span>
        <template #overlay>
          <a-menu v-if="AMcfgmenujudgment" @click="({ key: menuKey }) => onContextMenuClick(cuID, menuKey)">
            <a-menu-item v-if="cutype == 'root'" key="1"><template #icon><Icon icon="添加节点|svg" /></template>添加采集单元</a-menu-item>

            <a-menu-item v-if="cutype == 'device'" key="CancleCancleQuantityShieldInfos"><template #icon><Icon icon="详细信息|svg" /></template>批量取消屏蔽</a-menu-item>
            <a-menu-item key="14"><template #icon><Icon icon="详细信息|svg" /></template>查询当前屏蔽量</a-menu-item>
            <a-menu-item key="25"><template #icon><Icon icon="历史告警|svg" /></template>查询历史屏蔽量</a-menu-item>

            <a-menu-item key="6"><template #icon><Icon icon="详细信息|svg" /></template>查询当前量告警</a-menu-item>
            <a-menu-item v-if="['root', 'unit', 'device'].includes(cutype)" key="10"><template #icon><Icon icon="历史告警|svg" /></template>查询历史量告警</a-menu-item>
            <a-menu-item key="GetHisvideo"><template #icon><Icon icon="详细信息|svg" /></template>查询历史告警视频</a-menu-item>
            <a-menu-item v-if="['root'].includes(cutype)" key="8"><template #icon><Icon icon="查询诊断历史|svg" /></template>查询历史采集单元通信状态</a-menu-item>
            <a-menu-item v-if="['unit'].includes(cutype)" key="9"><template #icon><Icon icon="查询诊断历史|svg" /></template>查询历史设备通信状态</a-menu-item>

            <a-menu-item v-if="cutype == 'device' && !refreshjudgment" key="11" @click="refreshjudgmentfun"><RedoOutlined />&nbsp; 关闭刷新</a-menu-item>
            <a-menu-item v-else-if="cutype == 'device' && refreshjudgment" key="12" @click="refreshjudgmentfun"><RedoOutlined />&nbsp; 开启刷新</a-menu-item>
            <a-menu-item v-if="['device'].includes(cutype)" key="13"><template #icon><Icon icon="清除选中行|svg" /></template>清除所选行</a-menu-item>

            <a-menu-item v-if="['root', 'unit'].includes(cutype)" key="7"><RedoOutlined />&nbsp; 刷新当前通信状态</a-menu-item>
            <a-menu-item @click="DellAllTab"><template #icon> <Icon icon="删除节点|svg" /></template>关闭所有标签</a-menu-item>
          </a-menu>
          <a-menu v-else-if="Sitemenujudgment" @click="({ key: menuKey }) => onContextMenuClick(cuID, menuKey)">
            <a-menu-item key="1" @click="gopacfg"><template #icon><Icon icon="跳转|svg" /></template>跳转配置管理</a-menu-item>
            <a-menu-item key="CancleCancleQuantityShieldInfos"><template #icon><Icon icon="详细信息|svg" /></template>批量取消屏蔽</a-menu-item>
            <a-menu-item key="GetCurrentShieldInfos"><template #icon><Icon icon="详细信息|svg" /></template>查询当前屏蔽量</a-menu-item>
            <a-menu-item key="1" @click="DellAllTab"><template #icon><Icon icon="删除节点|svg" /></template>关闭所有标签</a-menu-item>
          </a-menu>
          <!-- <a-menu v-else-if="recordRouter.name === 'InspectManage'">
            <a-menu-item key="1" @click="goRpacfg('1')"><template #icon><Icon  icon="巡检配置|svg"/> </template>巡检配置</a-menu-item>
            <a-menu-item key="1" @click="DellAllTab"><template #icon><Icon  icon="删除节点|svg"/></template>关闭所有标签</a-menu-item>
          </a-menu> -->
          <a-menu v-else>
            <a-menu-item key="1" @click="DellAllTab"><template #icon><Icon icon="删除节点|svg" /> </template>关闭所有标签</a-menu-item>
          </a-menu>
        </template>
      </a-dropdown>
    </div>
  </Dropdown>
</template>

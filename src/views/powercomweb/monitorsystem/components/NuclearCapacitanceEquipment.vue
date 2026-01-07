<script lang="ts">
import { BasicModal, useModalInner } from '@/components/Modal'
import { getTreeListStore } from '@/views/powercomweb/monitorsystem/components/treeDataStore'

import { message } from 'ant-design-vue'
import $ from 'jquery'
import { defineComponent, ref } from 'vue'
import Network from './Network'

export default defineComponent({
  components: { BasicModal },
  setup() {
    const loading = ref(true)
    const [register, { setModalProps, closeModal }] = useModalInner()

    const columns1 = ref([
      {
        title: '站名称',
        dataIndex: 'StationName',
        width: 200,
        align: 'center',
        ellipsis: true,
      },
      {
        title: '设备名称',
        dataIndex: 'DeviceName',
        width: 200,
        align: 'center',
        ellipsis: true,
      },
      {
        title: '第1组工作状态',
        dataIndex: 'SWstatus1',
        width: 120,
        align: 'center',
        ellipsis: true,
      },
      {
        title: '第1组放电容量',
        dataIndex: 'DC1',
        width: 120,
        ellipsis: true,
        align: 'center',
      },
      {
        title: '第1组放电时间',
        dataIndex: 'DT1',
        width: 120,
        align: 'center',
        ellipsis: true,
      },
      {
        title: '第1组终止原因',
        dataIndex: 'TR1',
        width: 200,
        align: 'center',
        ellipsis: true,
      },
      {
        title: '第1组核容电流',
        dataIndex: 'NCcurrent1',
        width: 120,
        align: 'center',
        ellipsis: true,
      },
      {
        title: '第1组蓄电池组端电压',
        dataIndex: 'BPvoltage1',
        width: 160,
        align: 'center',
        ellipsis: true,
      },
      {
        title: '第1组最后一次核容结束时间',
        dataIndex: 'NCendtime1',
        width: 160,
        align: 'center',
        ellipsis: true,
      },
      {
        title: '第2组工作状态',
        dataIndex: 'SWstatus2',
        width: 120,
        align: 'center',
        ellipsis: true,
      },
      {
        title: '第2组放电容量',
        dataIndex: 'DC2',
        width: 120,
        ellipsis: true,
        align: 'center',
      },
      {
        title: '第2组放电时间',
        dataIndex: 'DT2',
        width: 120,
        align: 'center',
        ellipsis: true,
      },
      {
        title: '第2组终止原因',
        dataIndex: 'TR2',
        width: 200,
        align: 'center',
        ellipsis: true,
      },
      {
        title: '第2组核容电流',
        dataIndex: 'NCcurrent2',
        width: 120,
        align: 'center',
        ellipsis: true,
      },
      {
        title: '第2组蓄电池组端电压',
        dataIndex: 'BPvoltage2',
        width: 160,
        align: 'center',
        ellipsis: true,
      },
      {
        title: '第2组最后一次核容结束时间',
        dataIndex: 'NCendtime2',
        width: 160,
        align: 'center',
        ellipsis: true,
      },
    ])
    const data1 = ref([])
    let key
    let strTreeNodeNameArr
    let judgment = false

    const TreeListStore = getTreeListStore()
    let SvgData = null as any

    async function handleShow(visible: boolean) {
      if (visible) {
        const treenode = (TreeListStore.getAllTreeNodeInfos as any).varAllTreeNodeInfos
        // console.log(treenode);

        const filteredNodes = treenode.filter(
          node => node.ExtraData && node.ExtraData.DisplayType === 'Batterynuclearcapacity',
        )
        const strTreeNodeArr = filteredNodes.map(node => [
          node.strRefObjectID || node.strTreeNodeID,
          node.strTreeNodeName,
          node.strTreeNodeID,
        ])
        data1.value.length = 0
        key = 1
        strTreeNodeNameArr = []
        judgment = false
        const ParentTreeNodeName = ref([]) as any
        // message.info({ content: '数据加载中。。。', key: '1', duration: 30 });
        for (let i = 0; i < strTreeNodeArr.length; i++) {
          if (i == strTreeNodeArr.length - 1) {
            judgment = true
          }
          const ParentTreeNodeID = strTreeNodeArr[i][2].substring(
            0,
            strTreeNodeArr[i][2].length - 3,
          )
          for (let j = 0; j < treenode.length; j++) {
            if (ParentTreeNodeID == treenode[j].strTreeNodeID) {
              ParentTreeNodeName.value[i] = treenode[j].strTreeNodeName
              break
            }
          }
          // console.log(ParentTreeNodeID,ParentTreeNodeName.value[i])
          // console.log(strTreeNodeArr, i, strTreeNodeArr.length, judgment);
          await GetSvg(strTreeNodeArr[i][0], strTreeNodeArr[i][1], ParentTreeNodeName.value[i], judgment)
        }

        loading.value = false
        setModalProps({ loading: false, confirmLoading: false })
      }
    }
    async function GetSvg(strTreeNodeID, strTreeNodeName, parenttreenodename, forjudgment) {
      return new Promise((resolve, reject) => {
        Network.get(`/pwsvg/svg/${strTreeNodeID}.svg`)
          .then((result) => {
            let $svg = $(result).find('svg')
            $svg.prevObject = $svg.prevObject.attr('id', 'svg_main')
            let objHaveSignID = $svg.prevObject.find('[eaglesign]')
            let objSignIDs = new Set()
            $.each(objHaveSignID, (index, e) => {
              objSignIDs.add(e.getAttribute('eaglesign'))
              index = index
            })
            let objIDArray = Array.from(objSignIDs)
            // console.log(objIDArray);

            let strJSON = JSON.stringify(objIDArray)
            let strjson = eval(`(${strJSON})`)
            TreeListStore.getSvgdata(strjson)
              .then((strjson) => {
                SvgData = Object.values(strjson as any)
                let SWstatus = ['无效', '无效'] as any
                let DC = [] as any
                let DT = [] as any
                let TR = [] as any
                let NCcurrent = [] as any
                let BPvoltage = [] as any
                let NCendtime = [] as any
                const dataMapping = [
                  {
                    key: '第1组通信蓄电池远程核容系统工作状态',
                    target: SWstatus,
                    index: 0,
                    transform: BatteryState,
                  },
                  {
                    key: '第2组通信蓄电池远程核容系统工作状态',
                    target: SWstatus,
                    index: 1,
                    transform: BatteryState,
                  },
                  { key: '第1组核容测试终止时的已放电容量', target: DC, index: 0, unit: 'Ah' },
                  { key: '第2组核容测试终止时的已放电容量', target: DC, index: 1, unit: 'Ah' },
                  {
                    key: '第1组核容测试终止时的已放电时间',
                    target: DT,
                    index: 0,
                    transform2: timeconversion,
                  },
                  {
                    key: '第2组核容测试终止时的已放电时间',
                    target: DT,
                    index: 1,
                    transform2: timeconversion,
                  },
                  { key: '第1组核容测试终止原因', target: TR, index: 0, transform: StopReason },
                  { key: '第2组核容测试终止原因', target: TR, index: 1, transform: StopReason },
                  {
                    key: '第1组核容测试终止时的核容电流',
                    target: NCcurrent,
                    index: 0,
                    unit: 'A',
                  },
                  {
                    key: '第2组核容测试终止时的核容电流',
                    target: NCcurrent,
                    index: 1,
                    unit: 'A',
                  },
                  {
                    key: '第1组核容测试终止时的蓄电池组端电压',
                    target: BPvoltage,
                    index: 0,
                    unit: 'V',
                  },
                  {
                    key: '第2组核容测试终止时的蓄电池组端电压',
                    target: BPvoltage,
                    index: 1,
                    unit: 'V',
                  },
                  {
                    key: '第1组最后一次核容结束时间',
                    target: NCendtime,
                    index: 0,
                    transform3: timeconversion2,
                  },
                  {
                    key: '第2组最后一次核容结束时间',
                    target: NCendtime,
                    index: 1,
                    transform3: timeconversion2,
                  },
                ]
                for (let i = 0; i < SvgData.length; i++) {
                  const nodeName = SvgData[i].NodesName
                  const nodeValue = SvgData[i].NodesValue.trim()

                  for (const mapping of dataMapping) {
                    if (nodeName.includes(mapping.key)) {
                      const targetArray = mapping.target
                      const index = mapping.index

                      if (mapping.transform) {
                        targetArray[index]
                            = nodeValue === '无效'
                            ? '无效'
                            : mapping.transform(Math.floor(nodeValue))
                      }
                      else if (mapping.transform2) {
                        targetArray[index]
                            = nodeValue === '无效' ? '无效' : mapping.transform2(nodeValue)
                      }
                      else if (mapping.transform3) {
                        targetArray[index]
                            = nodeValue === '无效' ? '无效' : mapping.transform3(nodeValue)
                      }
                      else {
                        targetArray[index]
                            = nodeValue === '无效' ? '无效' : nodeValue + (mapping.unit || '')
                      }

                      break
                    }
                  }
                }
                if (
                  SWstatus[0] == '预充电'
                  || SWstatus[0] == '核容测试'
                  || SWstatus[1] == '预充电'
                  || SWstatus[1] == '核容测试'
                ) {
                  (data1.value as any).push({
                    StationName: parenttreenodename,
                    DeviceName: strTreeNodeName,
                    SWstatus1: SWstatus[0],
                    DC1: DC[0],
                    DT1: DT[0],
                    TR1: TR[0],
                    NCcurrent1: NCcurrent[0],
                    BPvoltage1: BPvoltage[0],
                    NCendtime1: NCendtime[0],
                    SWstatus2: SWstatus[1],
                    DC2: DC[1],
                    DT2: DT[1],
                    TR2: TR[1],
                    NCcurrent2: NCcurrent[1],
                    BPvoltage2: BPvoltage[1],
                    NCendtime2: NCendtime[1],
                    key,
                  })
                  key++
                }
                else {
                  strTreeNodeNameArr.push([parenttreenodename, strTreeNodeName, SWstatus[0], SWstatus[1]])
                  // console.log(strTreeNodeNameArr);
                }
                // console.log(forjudgment,parenttreenodename)
                if (forjudgment) {
                  // console.log(strTreeNodeNameArr);
                  const newData = strTreeNodeNameArr.map(
                    ([parenttreenodename, deviceName, swstatus1, swstatus2]) => ({
                      StationName: parenttreenodename,
                      DeviceName: deviceName,
                      SWstatus1: swstatus1,
                      DC1: '',
                      DT1: '',
                      TR1: '',
                      NCcurrent1: '',
                      BPvoltage1: '',
                      NCendtime1: '',
                      SWstatus2: swstatus2,
                      DC2: '',
                      DT2: '',
                      TR2: '',
                      NCcurrent2: '',
                      BPvoltage2: '',
                      NCendtime2: '',
                      key: key++,
                    }),
                  );
                  (data1.value as any).push(...newData)
                  // message.success({ content: '数据加载完成', key: '1' });
                }
                // console.log(SvgData, data1.value, strTreeNodeNameArr);
                resolve(undefined)
              })
              .catch((err) => {
                console.log(err)
                reject(err)
                message.error({ content: '数据加载异常', key: '1' })
              })
          })
          .catch(() => {
            message.error({ content: '当前节点的svg图形不存在,请查看其他内容', key: '1' })
            reject()
          })
      })
    }
    function BatteryState(type) {
      const stateMapping = {
        0: '在线浮充',
        1: '预充电',
        2: '核容测试',
        3: '停电放电',
        4: '内阻测试',
        5: 'K1/D1测试',
        6: '停电不放电',
      }

      return stateMapping[type] || '无效'
    }
    function timeconversion(time) {
      let originalHours = time
      if (originalHours >= 1) {
        let integerPart = Math.floor(originalHours)
        let decimalPart = originalHours - integerPart
        let convertedMinutes = Math.round(decimalPart * 60)
        return `${integerPart}小时 ${convertedMinutes}分钟`
      }
      else {
        let convertedMinutes = Math.round(originalHours * 60)
        return `${convertedMinutes}分钟`
      }
    }
    function timeconversion2(inputseconds) {
      const startDate = new Date(0) // 时间戳起始日期为 1970-01-01 00:00:00
      startDate.setSeconds(inputseconds - 28800)

      const year = startDate.getFullYear()
      const month = `0${startDate.getMonth() + 1}`.slice(-2)
      const day = `0${startDate.getDate()}`.slice(-2)
      const hours = `0${startDate.getHours()}`.slice(-2)
      const minutes = `0${startDate.getMinutes()}`.slice(-2)
      const seconds = `0${startDate.getSeconds()}`.slice(-2)

      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
    }
    function StopReason(number) {
      const valuemap = {
        0: '设备掉电终止',
        1: '手动终止',
        2: '放电时间到终止',
        3: '放电容量到终止',
        4: '单体电压下限到终止',
        5: '单体温度上限终止',
        6: '组端电压下限到终止',
        7: '市电中断终止',
        8: '单体模块通信异常终止',
        9: '存储数据满终止',
        10: '机内温度异常终止',
        11: '放电电流异常终止',
        12: '后台通信中断终止',
        13: '内部程序异常终止',
        14: '电源电压高终止',
        15: '协转通信异常',
        16: '其他',
        17: '外部输入干接点终止',
      }
      let newvalue = valuemap[number]
      return `${newvalue}(${number})`
    }

    return {
      register,
      loading,
      handleShow,
      closeModal,
      columns1,
      data1,
      pagination: {
        defaultPageSize: 20,
        pageSizeOptions: ['20', '50', '75', '100'],
      },
    }
  },
})
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    title="核容设备"
    width="1400px"
    :closable="false"
    @register="register"
    @visible-change="handleShow"
  >
    <template v-if="!loading">
      <div class="lhx_HistoryModal">
        <a-card style="width: 100%">
          <a-table
            :columns="columns1"
            :data-source="data1"
            :scroll="{ x: 800, y: 'calc(100vh - 65px)' }"
            :pagination="pagination"
            size="small"
            bordered
            style="min-height: 200px"
          />
        </a-card>
      </div>
    </template>
    <template #footer>
      <a-button type="primary" @click="closeModal()">
        确定
      </a-button>
    </template>
  </BasicModal>
</template>

<style scoped></style>

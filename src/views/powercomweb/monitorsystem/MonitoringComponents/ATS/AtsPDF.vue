<script lang="ts">
import { defineComponent, onMounted, onBeforeUnmount, watch, nextTick, markRaw, ref } from 'vue'
import * as echarts from 'echarts'
import { Popover, Button, message } from 'ant-design-vue'
import { CloseOutlined, EyeOutlined, EyeInvisibleOutlined, ExportOutlined } from '@ant-design/icons-vue'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import {isEqual} from 'es-toolkit'
import ListtypeModal from '@/views/powercomweb/monitorsystem/components/ListtypeModal.vue'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'
import blq from '../images/powerMap/避雷器.png'
import A from '../images/powerMap/A.png'
import B from '../images/powerMap/B.png'
import C from '../images/powerMap/C.png'
import N from '../images/powerMap/N.png'
import DLS from '../images/powerMap/断路器竖.png'
import ZLMK from '../images/powerMap/整流模块.png'
import XDC from '../images/powerMap/蓄电池.png'
import RSH from '../images/powerMap/熔丝横.png'
import RSS from '../images/powerMap/熔丝竖.png'
import DJJCQ from '../images/powerMap/单级接触器.png'
import JLSR from '../images/powerMap/交流输入.png'
import HSDLQP1 from '../images/powerMap/互锁断路器P1.png'
import HSDLQP2 from '../images/powerMap/互锁断路器P2.png'
import HSDLQP3 from '../images/powerMap/互锁断路器P3.png'
import { datacfgStore } from '@/views/powercomweb/datacfg/components/datacfg'
import { SjKey } from '@/components/Application/src/AlarmDistribution'
import { useModal } from '@/components/Modal'
import CancleShieldModal from '@/views/powercomweb/datacfg/AMconfig/components/CancleShieldModal.vue'

export default defineComponent({
  components: {
    APopover: Popover,
    AButton: Button,
    CloseOutlined,
    EyeOutlined,
    EyeInvisibleOutlined,
    ExportOutlined,
    ListtypeModal,
    CancleShieldModal,
  },
  props: ['ATSInfo', 'QINFO'],
  setup(props) {
     const SjKeysl = SjKey();
     const [registerCancleShieldModal,{openModal:openCancleShieldModal}] = useModal()
    SjKeysl.$onAction(({ name, args }) => {
      if(name == 'setcuIDmenukey'){
        setTimeout(()=>{
          if(SjKeysl.getcuIDmenukey[1] == 'CancleCancleQuantityShieldInfos'){
            setTimeout(()=>{
              openCancleShieldModal(true)
            },200)
          }
        },200)
          
      }
    });

    function Upadtedata3(){
      TreeMenuRouteStore.setReshQuantityInfosFormIDs()
    }

    const datacfgInstance = datacfgStore()
    datacfgInstance.$onAction(({ name, args }) => {
      if (name == 'setSystemConfigInfos' && args.length == 1) {
        setTimeout(() => {
          CreatColorMap()
          setTimeout(() => {
            //更新图表颜色
            updateNodePositions()
          }, 100)
        }, 10)
      }
    })
    //统计状态颜色
    let colorMap = null as any //data3
    async function CreatColorMap() {
      const {result} = datacfgInstance.getSystemConfigInfos
      let SystemColror = result.Colors
      colorMap = {
        '未知/无效': { background: SystemColror[0].TreeNodeStateColor }, 
        屏蔽: { background: SystemColror[2].TreeNodeStateColor },
        有效: {
          正常: { background: SystemColror[1].TreeNodeStateColor },
          告警恢复: { background: SystemColror[1].TreeNodeStateColor },
          '提示告警/已确认': { background: SystemColror[3].TreeNodeStateColor },
          '次要告警/已确认': { background: SystemColror[4].TreeNodeStateColor },
          '主要告警/已确认': { background: SystemColror[5].TreeNodeStateColor },
          '紧急告警/已确认': { background: SystemColror[6].TreeNodeStateColor },
          提示告警: { background: SystemColror[7].TreeNodeStateColor },
          次要告警: { background: SystemColror[8].TreeNodeStateColor },
          主要告警: { background: SystemColror[9].TreeNodeStateColor },
          紧急告警: { background: SystemColror[10].TreeNodeStateColor },
        },
      }
    }

    let chart = null as any
    let ZLoadVl = [] as any //直流输出电压电流
    const TreeMenuRouteStore = getTreeMenuRouteStore()
    let Flag = true
    let PintNum = 0
    //导出文件文件名
    let pdfTitle = '通信电源'
    let recCount = 0 as any //整流模块数量 最大支持15个
    let batCount = 0 as any //电池数量  最大支持2个
    let DCOutputBranchCount = 0 as any //直流输出支路数量，最大支持4个
    let ACOutputBranchCount = 0 as any //交流输出支路数量 最大支持15个
    let outsideATS = 0 as any //0：没有外置 ATS 1：外置单 ATS 2：外置双ATS ，只接受三012三种状态
    //采集值
    let ACInputValue = [] as any //交流输入电压，外部有ATS为1组值，无ATS为三组值  0:第一路输入 1：第二路输入 2：内部ATS输出 和outsideATS值相关
    let ACOutputValue = [] as any //【电压，电流】1-15路交流线电输出 数量和ACOutputBranchCount相关 无----
    let DCOutputValue = [] as any //【电压，电流】 1-4路直流输出，数量和DCOutputBranchCount相关 无----
    let batteryValue = [] as any //[电压，电流]，蓄电池组电压电流，和batCount数量相关 有----
    let recValue = [] as any //[电压，电流] 整流模块电压电流，和recCount相关     有----
    let batFuseValue = [] as any //电池熔丝状态，数量和 batCount相关 有---
    //电源输入参数>>
    let popover = ref([]) as any
    let isOpenCard = ref(false) as any
    let powerMapChart = null as any

    //拖动参数
    const mainDiv = ref(null) as any
    const chartContainer = ref(null) as any
    const ChartRow2Row1 = ref(null) as any
    let isDragging = false as any
    let dragged = false
    let startX = 0 as any
    let startY = 0 as any
    let scrollLeft = 0 as any
    let scrollTop = 0 as any
    let resizeObserver = null as any
    onMounted(() => {
      nextTick(() => {
        CreatColorMap()
        pdfTitle = props.ATSInfo.TreeNodeName
        preInitPowerMapChart() //初始化接线图框架
        chart = echarts.init(ChartRow2Row1.value)
        resizeObserver = new ResizeObserver((entries) => {
          const { width, height } = entries[0].contentRect
          chart.resize()
        })
        PintNum = 0
        resizeObserver.observe(ChartRow2Row1.value)
        InitData(props.QINFO)
      })
    })
    watch(
      () => props.QINFO,
      (data, olData) => {
        if (data.length !== 0) {
          if (!isEqual(data, olData)) {
            Flag = true
            InitData(data)
          }
        }
      },
      { deep: true }
    )
    onBeforeUnmount(() => {
      resizeObserver.disconnect()
      if (chart) {
        chart.clear()
      }
    })
    async function InitData(data) {
      await HandelData(data)
      await initPowerMapChart() //根据输入参数绘制接线图可变部分和
    }
    //传入的num为正整数时就是查找1.2.3路, 为0就是没有几路,直接找文字
    function MatchRegExp(A, B, num, nodesMap) {
      const romanNum = RomanNumerals(num)
      let regex = new RegExp(`(?=.*${A})(?=.*${B})`)
      // const excludePart = C ? `^(?!.*${C})` : "^";
      // return new RegExp(
      //   `${excludePart}(?=.*${A})(?=.*${B}).*(?:0?${num}|${romanNum})(?!\\w)`
      // );
      if (num > 0) {
        regex = new RegExp(`(?=.*${A})(?=.*${B}).*(?:0?${num}|${romanNum})(?!\\w)`)
      }
      // const regex = new RegExp(`^(?=.*${A})(?=.*${B}).*(?:0?[${num}]|${romanNum})(?=\\W|$).*$`);
      for (const [key, value] of nodesMap) {
        // 直接迭代 Map
        if (regex.test(key)) {
          return value // 返回匹配的值
        }
      }
      return false // 无匹配时返回空字符串
    }
    function communicationInputRegExp1(A, B, num, nodesMap) {
      const romanNum = RomanNumerals(num)
      const chinesenum = ChineseNum(num)
      let regex

      if (num > 0) {
        regex = new RegExp(`(?=.*${A})(?=.*${B}).*(?:0?${num}路|${romanNum}路|${chinesenum}路)`)
      } else {
        // 只匹配 A
        regex = new RegExp(`(?=.*${A})`)
      }

      for (const [key, value] of nodesMap) {
        if (regex.test(key)) {
          return value
        }
      }
      return false
    }
    function MatchYCYXRegExp(A, B, C, num, nodesMap) {
      const romanNum = RomanNumerals(num)
      let regex = new RegExp(`(?=.*${A})(?=.*${B})`)
      // const excludePart = C ? `^(?!.*${C})` : "^";
      // return new RegExp(
      //   `${excludePart}(?=.*${A})(?=.*${B}).*(?:0?${num}|${romanNum})(?!\\w)`
      // );
      if (num > 0) {
        regex = new RegExp(`(?=.*${A})(?=.*${B}).*(?:0?${num}|${romanNum})(?!\\w)`)
      }
      // const regex = new RegExp(`^(?=.*${A})(?=.*${B}).*(?:0?[${num}]|${romanNum})(?=\\W|$).*$`);
      for (const [key, value] of nodesMap) {
        // 直接迭代 Map
        //这里需要匹配遥信还是遥测 
        if (value.NodeType == C){
          if (regex.test(key)) {
            return value // 返回匹配的值
          }
        }
      }
      return false // 无匹配时返回空字符串
    }
    function HandelData(Qinfo) {
      ZLoadVl = []
      recValue = []
      batFuseValue = []
      batteryValue = []
      ACInputValue = []

      // 整理查找逻辑，避免多次重复查找
      const nodesMap = new Map(Qinfo.map((item) => [item.NodesName, item]))
      // 获取整流屏直流输出电压和负载电流
      // const rectVoltage = MatchRegExp('直流', '电压', 0, nodesMap)
      // const rectCurrent = MatchRegExp('负载', '电流', 0, nodesMap)
      const rectVoltage = MatchYCYXRegExp('直流', '电压', '遥测', 0, nodesMap) || MatchYCYXRegExp('直流', '电压', '遥信', 0, nodesMap)
      const rectCurrent = MatchYCYXRegExp('负载', '电流', '遥测', 0, nodesMap) || MatchYCYXRegExp('负载', '电流', '遥信', 0, nodesMap)
      // const rectVoltage = nodesMap.get('整流屏 直流输出电压');
      // const rectCurrent = nodesMap.get('整流屏 负载电流');
      // const rectVoltage = nodesMap.get('直流电压');
      // const rectCurrent = nodesMap.get('负载电流');
      if (rectVoltage && rectCurrent) {
        ZLoadVl.push(
          rectVoltage?.QuantityValueUnit ?? '',
          rectCurrent?.QuantityValueUnit ?? '',
          rectVoltage?.NodeState ?? '',
          rectCurrent?.NodeState ?? '',
          rectVoltage?.Block ?? '',
          rectCurrent?.Block ?? '',
        )
      } else {
        ZLoadVl = []
      }

      // 整流模块
      recCount = props.ATSInfo.TreeNodeResData.EpolicyResourceinfo.recCount || 0

      for (let i = 0; i < recCount; i++) {
        // const moduleNameV = `整流模块${i + 1}输出电压`;
        // const moduleNameA = `整流模块${i + 1}输出电流`;

        // const moduleV = nodesMap.get(moduleNameV);
        // const moduleA = nodesMap.get(moduleNameA);
        const moduleV = MatchRegExp('模块', '输出电压', i + 1, nodesMap) || MatchRegExp('充电机', '输出电压', i + 1, nodesMap) || MatchRegExp('充电机', '输出电压', i + 1, nodesMap) || MatchRegExp('整流器', '电压', i + 1, nodesMap)
 
        const moduleA = MatchRegExp('模块', '输出电流', i + 1, nodesMap) || MatchRegExp('充电机', '输出电流', i + 1, nodesMap) || MatchRegExp('充电机', '输出电流', i + 1, nodesMap) || MatchRegExp('整流器', '电流', i + 1, nodesMap)

        recValue.push([
          moduleV?.QuantityValueUnit ?? '',
          moduleA?.QuantityValueUnit ?? '',
          moduleV?.NodeState ?? '',
          moduleA?.NodeState ?? '',
          moduleV?.Block ?? '',
          moduleA?.Block ?? '',
        ])
      }

      // 蓄电池熔丝及电压/电流
      const a = props.ATSInfo.TreeNodeResData.EpolicyResourceinfo?.['蓄电池组号']
      if (a && typeof a === 'string') {
        batCount = props.ATSInfo.TreeNodeResData.EpolicyResourceinfo['蓄电池组号'].split(',')
      } else {
        batCount = Array.from({ length: props.ATSInfo.TreeNodeResData.EpolicyResourceinfo.batCount || 0 }, (_, i) => i + 1)
      }
      for (let i = 0; i < batCount.length; i++) {
        // const fuseName = `蓄电池组${i + 1}熔丝`;
        // const voltageName = `蓄电池组${i + 1}电压`;
        // const currentName = `蓄电池组${i + 1}电流`;

        // const fuse = nodesMap.get(fuseName);
        // const voltage = nodesMap.get(voltageName);
        // const current = nodesMap.get(currentName);
        const fuse = MatchRegExp('电池', '熔丝', batCount[i], nodesMap)
        const voltage = MatchRegExp('电池', '电压', batCount[i], nodesMap)
        const current = MatchRegExp('电池', '电流', batCount[i], nodesMap)

        batFuseValue.push({ value: fuse?.QuantityValueUnit ?? '', state: fuse?.NodeState ?? '' })

        batteryValue.push([
          voltage?.QuantityValueUnit ?? '',
          current?.QuantityValueUnit ?? '',
          voltage?.NodeState ?? '',
          current?.NodeState ?? '',
          voltage?.Block ?? '',
          current?.Block ?? '',
        ])
      }

      // 交流输入输出电压
      DCOutputBranchCount = props.ATSInfo.TreeNodeResData.EpolicyResourceinfo.DCOutputBranchCount ?? 0
      ACOutputBranchCount = props.ATSInfo.TreeNodeResData.EpolicyResourceinfo.ACOutputBranchCount ?? 0
      outsideATS = props.ATSInfo.TreeNodeResData.EpolicyResourceinfo.outsideATS ?? 0

      if (outsideATS === 0) {
        // 有无ATS
        for (let i = 0; i < 2; i++) {
          const dataA = nodesMap.get(`交流${RomanNumerals(i + 1)}路A`) ||//这里的'交流Ⅰ路A'要优先匹配
                        (communicationInputRegExp1('交流', 'A', i + 1, nodesMap) ?? '') || 
                        (communicationInputRegExp1('输入电压', 'AB/A', i + 1, nodesMap) ?? '') || 
                        (MatchRegExp('交流采样', 'Ua', i + 1, nodesMap) ?? '') || 
                        (communicationInputRegExp1('交流', 'UV', i + 1, nodesMap) ?? '')
                        // || (MatchRegExp('交流', 'A', i + 1, nodesMap) ?? '')

          const dataB = nodesMap.get(`交流${RomanNumerals(i + 1)}路B`) ||
                        (communicationInputRegExp1('交流', 'B', i + 1, nodesMap) ?? '') || 
                        (communicationInputRegExp1('输入电压', 'BC/B', i + 1, nodesMap) ?? '') ||
                        (MatchRegExp('交流采样', 'Ub', i + 1, nodesMap) ?? '') || 
                        (communicationInputRegExp1('交流', 'VW', i + 1, nodesMap) ?? '')
                        // || (MatchRegExp('交流', 'B', i + 1, nodesMap) ?? '')

          const dataC = nodesMap.get(`交流${RomanNumerals(i + 1)}路C`) ||
                        (communicationInputRegExp1('交流', 'C', i + 1, nodesMap) ?? '') || 
                        (communicationInputRegExp1('输入电压', 'CA/C', i + 1, nodesMap) ?? '') ||
                        (MatchRegExp('交流采样', 'Uc', i + 1, nodesMap) ?? '') ||
                        (communicationInputRegExp1('交流', 'WU', i + 1, nodesMap) ?? '')
                        // ||  (MatchRegExp('交流', 'C', i + 1, nodesMap) ?? '')
          if (dataA) {
            const A = dataA.QuantityValueUnit
            // const ABlock = nodesMap.get(`整流屏 交流输入${i + 1}路 A相电压`)?.Block ?? '';
            const ABlock = dataA.Block
            const B = dataB.QuantityValueUnit
            const BBlock = dataB.Block
            const C = dataC.QuantityValueUnit
            const CBlock = dataC.Block
            // const AS = nodesMap.get(`整流屏 交流输入${i + 1}路 A相电压`)?.NodeState ?? '';
            const AS = dataA.NodeState
            const BS = dataB.NodeState
            const CS = dataC.NodeState
            ACInputValue.push([A, B, C, AS, BS, CS, ABlock, BBlock, CBlock])
          }
          // // const A = nodesMap.get(`整流屏 交流输入${i + 1}路 A相电压`)?.QuantityValueUnit ?? '';
          // const A = (communicationInputRegExp1('交流', i + 1, nodesMap)?.QuantityValueUnit ?? '') || (communicationInputRegExp1('输入电压', i + 1, nodesMap)?.QuantityValueUnit ?? '') || (communicationInputRegExp1('交流采样', i + 1, nodesMap)?.QuantityValueUnit ?? '') || (MatchRegExp('交流', 'A', i + 1, nodesMap)?.QuantityValueUnit ?? '')
          // // const ABlock = nodesMap.get(`整流屏 交流输入${i + 1}路 A相电压`)?.Block ?? '';
          // const ABlock = MatchRegExp('交流', 'A', i + 1, nodesMap)?.Block ?? ''
          // const B = MatchRegExp('交流', 'B', i + 1, nodesMap)?.QuantityValueUnit ?? ''
          // const BBlock = MatchRegExp('交流', 'B', i + 1, nodesMap)?.Block ?? ''
          // const C = MatchRegExp('交流', 'C', i + 1, nodesMap)?.QuantityValueUnit ?? ''
          // const CBlock = MatchRegExp('交流', 'C', i + 1, nodesMap)?.Block ?? ''
          // // const AS = nodesMap.get(`整流屏 交流输入${i + 1}路 A相电压`)?.NodeState ?? '';
          // const AS = MatchRegExp('交流', 'A', i + 1, nodesMap)?.NodeState ?? ''
          // const BS = MatchRegExp('交流', 'B', i + 1, nodesMap)?.NodeState ?? ''
          // const CS = MatchRegExp('交流', 'C', i + 1, nodesMap)?.NodeState ?? ''

          // ACInputValue.push([A, B, C, AS, BS, CS, ABlock, BBlock, CBlock])
        }
      }
      // const A = nodesMap.get('整流屏 交流输出 A相电压')?.QuantityValueUnit ?? '';
      const A = MatchRegExp('输出', 'A', 0, nodesMap)?.QuantityValueUnit ?? ''
      const ABlock = MatchRegExp('输出', 'A', 0, nodesMap)?.Block ?? ''
      const B = MatchRegExp('输出', 'B', 0, nodesMap)?.QuantityValueUnit ?? ''
      const BBlock = MatchRegExp('输出', 'B', 0, nodesMap)?.Block ?? ''
      const C = MatchRegExp('输出', 'C', 0, nodesMap)?.QuantityValueUnit ?? ''
      const CBlock = MatchRegExp('输出', 'C', 0, nodesMap)?.Block ?? ''
      const AS = MatchRegExp('输出', 'A', 0, nodesMap)?.NodeState ?? ''
      const BS = MatchRegExp('输出', 'B', 0, nodesMap)?.NodeState ?? ''
      const CS = MatchRegExp('输出', 'C', 0, nodesMap)?.NodeState ?? ''

      ACInputValue.push([A, B, C, AS, BS, CS, ABlock, BBlock, CBlock])
    }

    const startDrag = (e) => {
      isDragging = true
      dragged = false
      startX = e.pageX - chartContainer.value.getBoundingClientRect().left
      startY = e.pageY - chartContainer.value.getBoundingClientRect().top
      scrollLeft = chartContainer.value.scrollLeft
      scrollTop = chartContainer.value.scrollTop
    }

    const onDrag = (e) => {
      if (!isDragging) return
      e.preventDefault()
      const x = e.pageX - chartContainer.value.getBoundingClientRect().left
      const y = e.pageY - chartContainer.value.getBoundingClientRect().top
      const walkX = x - startX
      const walkY = y - startY
      chartContainer.value.scrollLeft = scrollLeft - walkX
      chartContainer.value.scrollTop = scrollTop - walkY
      dragged = true
    }

    const endDrag = () => {
      if (!isDragging) return
      isDragging = false
      if (dragged) {
        closeAllPopovers()
        updateNodePositions()
      }
    }

    // ★★★★ 需要根据实际情况修改显示内容的颜色，体现是否告警,这个item目前是一个字符串
    const getColor = (index, NodeState) => {
      if (
        NodeState &&
        NodeState[index] &&
        NodeState[index] !== '正常' &&
        NodeState[index].indexOf('无效') === -1 &&
        NodeState[index].indexOf('屏蔽') === -1
      ) {
        return colorMap['有效'][NodeState[index]].background
      } else if (NodeState && NodeState[index] && NodeState[index] === '无效') {
        return colorMap['未知/无效'].background // 默认返回蓝色
      } else if (NodeState && NodeState[index] && NodeState[index] === '正常') {
        return colorMap['有效']['正常'].background // 默认返回蓝色
      } else if (NodeState && NodeState[index] && NodeState[index] === '屏蔽') {
        return colorMap['屏蔽'].background
      } else {
        return colorMap['未知/无效'].background // 默认返回蓝色
      }
    }

    //初始化接线图框架
    const preInitPowerMapChart = () => {
      powerMapChart = markRaw(echarts.init(ChartRow2Row1.value))
      const nodes = [
        {
          // x: 2398,//2398,
          // y: 370,
          x: 4458,
          y: 370,
          nodeName: '避雷器',
          img: blq,
          symbolSize: [125, 125],
          isContainData: false,
        },
        {
          x: 435,
          y: 600,
          nodeName: '',
          img: A,
          symbolSize: [16, 20],
          isContainData: false,
        },
        {
          x: 480,
          y: 570,
          nodeName: '',
          img: B,
          symbolSize: [16, 20],
          isContainData: false,
        },
        {
          x: 520,
          y: 540,
          nodeName: '',
          img: C,
          symbolSize: [16, 20],
          isContainData: false,
        },
        {
          x: 560,
          y: 520,
          nodeName: '',
          img: N,
          symbolSize: [16, 20],
          isContainData: false,
        },
        {
          x: 999,
          y: 850,
          nodeName: '馈线开关',
          img: DLS,
          symbolSize: [50, 50],
          isContainData: true,
        },
        // {
        //   x: 1100,
        //   y: 850,
        //   nodeName: '总负载',
        //   img: '/images/powerMap/断路器竖.png',
        //   symbolSize: [50, 50],
        //   isContainData: true,
        // },
      ]
      const linesDataACInput = [
        //AC输入到N 输入到输出母线
        {
          id: 'inputACToNLine1',
          coords: [
            // 及N旁边那条线
            [555, 200],
            [555, 510],
            // [1500, 510],
          ],
        },
        {
          id: 'mainAToOutput',
          coords: [
            //里边左侧那条线
            // [2420, 600],
            // [2420, 900],
            [4500, 600],
            [4500, 900],
          ],
        },
        {
          id: 'mainBToOutput',
          coords: [
            //里边右侧那条线
            // [2450, 570],
            // [2450, 900],
            [4580, 570],
            [4580, 900],
          ],
        },
      ]
      const linesDataMainAC = [
        //A B C N交流母线
        {
          id: 'acPhaseA',
          coords: [
            // [600, 600],
            // [2420, 600],
            [447, 600],
            [4500, 600],
          ],
        },
        {
          id: 'acPhaseB',
          coords: [
            // [620, 570],
            // [2450, 570],
            [490, 570],
            [4580, 570],
          ],
        },
        {
          id: 'acPhaseC',
          coords: [
            // [640, 540],
            // [2420, 540],
            [538, 540],
            [4500, 540],
          ],
        },
        {
          id: 'acPhaseN',
          coords: [
            [560, 510],
            [4300, 510], // 4300 是默认的，后续在绘制中动态计算了
          ],
        },
        {
          //馈线开关上面那条
          id: 'acOutput',
          coords: [
            // [1250, 900],
            // [2450, 900],
            [1300, 900],
            [4580, 900],
          ],
        },
      ]
      const linesDataLightningArrester = [
        //避雷器连接线
        {
          id: 'lightningArresterA',
          coords: [
            // [2421, 370],
            // [2421, 600],
            [4500, 370],
            [4500, 540],
          ],
        },
        {
          id: 'lightningArresterB',
          coords: [
            // [2398, 370],
            // [2398, 570],
            [4457, 370],
            [4457, 570],
          ],
        },
        {
          id: 'lightningArresterC',
          coords: [
            // [2372, 370],
            // [2372, 540],
            [4409, 370],
            [4409, 600],
          ],
        },
      ]
      const linesDataMainDC = [
        //A B C N交流母线
        {
          id: 'dcRec',
          coords: [
            [880, 800],
            [4300, 800], // 4300 是默认的，后续在绘制中动态计算了
          ],
        },
        {
          id: 'dcOutput',
          coords: [
            //快线开关上左侧
            [800, 900],
            [1200, 900],
          ],
        },
        {
          id: 'dcBattery',
          coords: [
            [800, 830],
            [800, 970],
          ],
        },
      ]
      const charts = {
        nodes: nodes.map((node) => ({
          nodeName: node.nodeName,
          value: [node.x, node.y],
          symbolSize: node.symbolSize || 50,
          symbol: 'image://' + node.img,
        })),
      }

      const option = {
        // xAxis: { max: 2550, min: 0, show: false, type: 'value' },
        // yAxis: { max: 1200, min: 0, show: false, type: 'value' },
        xAxis: { max: 4800, min: 0, show: false, type: 'value' },
        yAxis: { max: 1200, min: 0, show: false, type: 'value' },
        grid: { width: '100%', height: '100%', left: 'center', top: 'center' },
        roam: false, // 禁用默认的拖动行为
        cursor: 'grab',
        series: [
          {
            type: 'graph',
            coordinateSystem: 'cartesian2d',
            cursor: 'pointer',
            label: {
              show: true,
              position: 'left',
              formatter: function (item) {
                if (item.data.nodeName.length > 2) {
                  return item.data.nodeName.split('').join('\n\n')
                } else {
                  return item.data.nodeName
                }
              },
              align: 'center',
              verticalAlign: 'middle',
              distance: 12,
              color: '#fff',
              fontSize: 14,
            },
            data: charts.nodes,
            z: 100,
          },
          {
            type: 'lines',
            polyline: true,
            coordinateSystem: 'cartesian2d',
            lineStyle: {
              type: 'solid',
              width: 2,
              color: 'rgb(255,255,255)',
              curveness: 0.3,
              opacity: 1,
            },
            data: linesDataMainAC,
          },
          {
            type: 'lines',
            polyline: true,
            coordinateSystem: 'cartesian2d',
            lineStyle: {
              type: 'solid',
              width: 1,
              color: 'rgb(255,255,255)',
              curveness: 0.3,
              opacity: 1,
            },
            data: linesDataLightningArrester,
          },
          {
            type: 'lines',
            polyline: true,
            coordinateSystem: 'cartesian2d',
            lineStyle: {
              type: 'solid',
              width: 2,
              color: 'rgb(255,255,255)',
              curveness: 0.3,
              opacity: 1,
            },
            data: linesDataMainDC,
          },
          {
            type: 'lines',
            polyline: true,
            coordinateSystem: 'cartesian2d',
            lineStyle: {
              type: 'solid',
              width: 1,
              color: 'rgb(255,255,255)',
              curveness: 0.3,
              opacity: 1,
            },
            data: linesDataACInput,
          },
        ],
      }

      powerMapChart.setOption(option, true, false)
      // 监听鼠标移动事件，动态改变鼠标指针样式
      powerMapChart.getZr().on('mousemove', function (params) {
        let pointInPixel = [params.offsetX, params.offsetY]
        if (powerMapChart.containPixel('series', pointInPixel)) {
          powerMapChart.getZr().setCursorStyle('grab') // 鼠标移动到节点时变为箭头
        } else {
          powerMapChart.getZr().setCursorStyle('pointer') // 其他区域为 grab
        }
      })
      window.addEventListener('resize', () => {
        //powerMapChart.resize();
        updateNodePositions()
      })
    }
    //根据输入参数绘制接线图可变部分
    const initPowerMapChart = () => {
      let option = powerMapChart?.getOption()
      option.series.splice(5)
      option.series[0].data.splice(6)

      if (Flag) {
        //绘制总负载
        let node = {
          nodeName: '',
          value: [0, 0],
          symbolSize: [0, 0],
          data: [],
          NodeState: [],
        } as any
        node.nodeName = '总负载'
        node.value = [1100, 850]
        node.isContainData = true
        if (ZLoadVl.length > 0) {
          node.data.push(ZLoadVl[4] + '直流输出电压:' + ZLoadVl[0])
          node.data.push(ZLoadVl[5] + '总负载:' + ZLoadVl[1])
          node.NodeState.push(ZLoadVl[2], ZLoadVl[3])
        } else {
          node.data = []
        }
        node.symbolSize = [0, 0]
        option.series[0].data.push(node)
        //绘制整流模块和整流模块连接线缆<<
        let startPositionRec = { x: 900, y: 700 } //第一个整流模块初始位置
        let spacingRec = 140 //两个整流模块之间的距离
        if (recCount <= 12) {
          spacingRec = 260
        } else if (recCount > 12 && recCount <= 15) {
          spacingRec = 230
        } else if (recCount > 15 && recCount <= 18) {
          spacingRec = 200
        } else if (recCount > 18 && recCount <= 22) {
          spacingRec = 160
        }

        option.series[1].data[3].coords[1][0] = option.series[3].data[0].coords[1][0] =
          910 + (recCount - 1) * spacingRec // 这是设置 N 线到最后一个模块的长度，也就是结束位置的x

        for (let i = 0; i < recCount; i++) {
          let node = {
            nodeName: '',
            value: [0, 0],
            symbol: '',
            symbolSize: [0, 0],
            data: [],
            NodeState: [],
          } as any
          node.nodeName = '模块' + (i + 1)
          node.value = [startPositionRec.x + i * spacingRec, startPositionRec.y]
          node.isContainData = true
          if (recValue.length > 0 && recValue[i]) {
            if (recValue[i][0] === '' && recValue[i][1] === '') {
              node.data = []
            } else {
              node.data.push(recValue[i][4] + '电压: ' + recValue[i][0])
              node.data.push(recValue[i][5] + '电流: ' + recValue[i][1])
              node.NodeState.push(recValue[i][2])
              node.NodeState.push(recValue[i][3])
            }
          } else {
            node.data = []
          }
          node.symbol = 'image://' + ZLMK
          node.symbolSize = [40, 40]
          option.series[0].data.push(node)
          //添加整流模块线缆
          let lines = {
            type: 'lines',
            polyline: true,
            coordinateSystem: 'cartesian2d',
            lineStyle: {
              type: 'solid',
              width: 1,
              color: 'rgba(255,255,255,1)',
              curveness: 0.3,
              opacity: 1,
            },
            effect: {
              show: false,
              trailLength: 0.03,
              symbol: 'circle',
              color: 'lightgreen',
              symbolSize: 10,
              period: 13, // 注意：属性名是小写的 'period'，表示移动速度，值越大速度越慢
              z: 30,
            },
            data: [
              {
                id: 'recOutputToMain' + (i + 1),
                coords: [
                  //左侧那条线
                  [890 + i * spacingRec, 600 - 30 * ((i / 10) | 0)],
                  [890 + i * spacingRec, 800],
                ],
              },
            ],
          }

          option.series.push(lines)
          let lines2 = {
            type: 'lines',
            polyline: true,
            coordinateSystem: 'cartesian2d',
            lineStyle: {
              type: 'solid',
              width: 1,
              color: 'rgba(255,255,255,1)',
              curveness: 0.3,
              opacity: 1,
            },
            effect: {
              show: false,
            },
            data: [
              {
                id: 'NtoRec' + (i + 1),
                coords: [
                  //右侧那条线
                  [910 + i * spacingRec, 510],
                  [910 + i * spacingRec, 700],
                ],
              },
            ],
          }
          option.series.push(lines2)
        }
        //绘制整流模块和整流模块连接线缆>>
        //绘制蓄电池组合连接线缆<<
        let startPositionBat = { x: 150, y: 830 } //第一个蓄电池初始位置
        let spacingBat = 140 //两个蓄电池之间的距离
        let SpacingBatFuse = 150 //熔丝模块到蓄电池和到单级接触器的距离
        for (let i = 0; i < batCount.length; i++) {
          //添加蓄电池节点
          let node = {
            nodeName: '',
            value: [0, 0],
            symbol: '',
            symbolSize: [0, 0],
            data: [],
            NodeState: [],
          } as any
          node.nodeName = `电池组${batCount[i]}`
          node.value = [startPositionBat.x, startPositionBat.y + i * spacingBat]
          node.isContainData = true
          if (batteryValue.length > 0 && batteryValue[i]) {
            if (batteryValue[i][0] === '' && batteryValue[i][1] === '') {
              node.data = []
            } else {
              node.data.push(batteryValue[i][4] + '电压: ' + batteryValue[i][0])
              node.data.push(batteryValue[i][5] + '电流: ' + batteryValue[i][1])
              node.NodeState.push(batteryValue[i][2])
              node.NodeState.push(batteryValue[i][3])
            }
          } else {
            node.data = []
          }
          node.symbol = 'image://' + XDC
          node.symbolSize = [110, 110]
          option.series[0].data.push(node)

          //添加熔丝节点
          let node1 = {
            nodeName: '',
            value: [0, 0],
            symbol: '',
            symbolSize: [0, 0],
            label: {
              position: 'top',
            },
            data: [],
            NodeState: [],
          } as any
          node1.nodeName = `熔丝${batCount[i]}`
          node1.value = [startPositionBat.x + SpacingBatFuse, startPositionBat.y + i * spacingBat]
          node1.isContainData = true
          if (batFuseValue[i].value != '') {
            node1.data.push(`熔丝${batCount[i]}:${batFuseValue[i].value}`)
            node1.NodeState.push(batFuseValue[i].state)
          } else {
            node1.data = []
          }

          node1.symbol = 'image://' + RSH
          node1.symbolSize = [60, 60]
          option.series[0].data.push(node1)

          //添加单极接触器节点
          let node2 = { nodeName: '', value: [0, 0], symbol: '', symbolSize: [0, 0] } as any
          node2.nodeName = `接触器${batCount[i]}`
          node2.value = [startPositionBat.x + SpacingBatFuse * 2, startPositionBat.y + i * spacingBat]
          node2.isContainData = false
          node2.symbol = 'image://' + DJJCQ
          node2.symbolSize = [60, 60]
          option.series[0].data.push(node2)

          //添加蓄电池连接线缆
          let lines = {
            type: 'lines',
            polyline: true,
            coordinateSystem: 'cartesian2d',
            lineStyle: {
              type: 'solid',
              width: 1,
              color: 'rgba(255,255,255,1)',
              curveness: 0.3,
              opacity: 1,
            },
            effect: {
              show: false,
              trailLength: 0.03,
              symbol: 'circle',
              color: 'lightgreen',
              symbolSize: 10,
              period: 13, // 注意：属性名是小写的 'period'，表示移动速度，值越大速度越慢
              z: 30,
            },
            data: [
              {
                id: 'dcOutputToBat1' + (i + 1),
                coords: [
                  //第一段
                  [1000, 900],
                  [800, 900],
                  [800, 828 + i * spacingBat],
                  [470, 828 + i * spacingBat],
                ],
              },
              {
                id: 'dcOutputToBat2' + (i + 1),
                coords: [
                  //第二段
                  [430, 828 + i * spacingBat],
                  [150, 828 + i * spacingBat],
                ],
              },
            ],
          }

          option.series.push(lines)
        }
        //绘制蓄电池组合连接线缆>>

        //绘制直流输出支路<<
        let startPositionDCOutputBranch = { x: 880, y: 1100 } //第一个直流输出分支初始位置
        let spacingDCOutputBranch = 100 //两个分支之间的距离
        for (let i = 0; i < DCOutputBranchCount; i++) {
          let node = {
            nodeName: '',
            value: [0, 0],
            symbol: '',
            symbolSize: [0, 0],
            data: [],
          } as any
          node.nodeName = '支路' + (i + 1)
          node.value = [startPositionDCOutputBranch.x + i * spacingDCOutputBranch, startPositionDCOutputBranch.y]
          node.isContainData = true
          if (DCOutputValue.length === 0 || (DCOutputValue[i][0] === '' && DCOutputValue[i][1] === '')) {
            node.data = []
          } else {
            node.data.push('电压: ' + DCOutputValue[i][0])
            node.data.push('电流: ' + DCOutputValue[i][1])
          }

          node.symbol = 'image://' + RSS
          // node.symbolSize = [60, 60]
          option.series[0].data.push(node)

          //添加支路输出支路线缆
          let lines = {
            type: 'lines',
            polyline: true,
            coordinateSystem: 'cartesian2d',
            lineStyle: {
              type: 'solid',
              width: 1,
              color: 'rgba(255,255,255,1)',
              curveness: 0.3,
              opacity: 1,
            },
            effect: {
              show: false,
              trailLength: 0.03,
              symbol: 'circle',
              color: 'lightgreen',
              symbolSize: 10,
              period: 13, // 注意：属性名是小写的 'period'，表示移动速度，值越大速度越慢
              z: 30,
            },
            data: [
              {
                id: 'dcOutputToBranch' + (i + 1),
                coords: [
                  // [1000, 800],
                  // [1000, 900],
                  [880 + i * spacingDCOutputBranch, 900],
                  [880 + i * spacingDCOutputBranch, 1100],
                ],
              },
            ],
          }

          option.series.push(lines)
        }
        //绘制直流输出支路>>

        //绘制交流输出支路<<
        let startPositionACOutputBranch = { x: 1350, y: 1100 } //第一个交流输出分支初始位置
        let spacingACOutputBranch = 100 //两个分支之间的距离
        for (let i = 0; i < ACOutputBranchCount; i++) {
          let node = {
            nodeName: '',
            value: [0, 0],
            symbol: '',
            symbolSize: [0, 0],
            data: [],
          } as any
          node.nodeName = '支路' + (i + 1)
          node.value = [startPositionACOutputBranch.x + i * spacingACOutputBranch, startPositionACOutputBranch.y]
          node.isContainData = true
          if (ACOutputValue.length === 0 || (ACOutputValue[i][0] === '' && ACOutputValue[i][1] === '')) {
            node.data = []
          } else {
            node.data.push('电压: ' + ACOutputValue[i][0])
            node.data.push('电流: ' + ACOutputValue[i][1])
          }

          node.symbol = 'image://' + DLS
          // node.symbolSize = [50, 50]
          option.series[0].data.push(node)
          //添加支路输出支路线缆
          let lines = {
            type: 'lines',
            polyline: true,
            coordinateSystem: 'cartesian2d',
            lineStyle: {
              type: 'solid',
              width: 1,
              color: 'rgba(255,255,255,1)',
              curveness: 0.3,
              opacity: 1,
            },
            effect: {
              show: false,
              trailLength: 0.03,
              symbol: 'circle',
              color: 'lightgreen',
              symbolSize: 10,
              period: 13, // 注意：属性名是小写的 'period'，表示移动速度，值越大速度越慢
              z: 30,
            },
            data: [
              {
                id: 'dcOutputToBranch' + (i + 1),
                coords: [
                  [1850, 900],
                  [1350 + i * spacingACOutputBranch, 900],
                  [1350 + i * spacingACOutputBranch, 1100],
                ],
              },
            ],
          }

          option.series.push(lines)
        }
        //绘制交流输出支路>>
        let startPositionACInput = { x: 489, y: 200 } //第一个交流输入的起始位置
        let spacingACInput = 250 //两个输入分支之间的距离
        let spacingInterlock = 250 //两个输入分支之间的距离
        //根据外置ATS类型画交流输入部分<
        if (outsideATS != 0) {
          //有外部ATS（外部单ATS/双ATS）电源内部为单路交流输入
          let node = {
            nodeName: '',
            value: [0, 0],
            symbol: '',
            symbolSize: [0, 0],
            data: [],
            NodeState: [],
          } as any
          node.nodeName = '交流输入1'
          node.value = [startPositionACInput.x, startPositionACInput.y]
          node.isContainData = true
          if (ACInputValue.length > 0) {
            if (ACInputValue[0][0] === '' && ACInputValue[0][1] === '' && ACInputValue[0][2] === '') {
              node.data = []
            } else {
              // node.data.push(ACInputValue[0][6] + 'A相: ' + ACInputValue[0][0]);
              // node.data.push(ACInputValue[0][7] + 'B相: ' + ACInputValue[0][1]);
              // node.data.push(ACInputValue[0][8] + 'C相: ' + ACInputValue[0][2]);
              if (Number.parseFloat(ACInputValue[0][0]) > 300) {
                node.data.push(ACInputValue[0][6] + 'AB相: ' + ACInputValue[0][0])
                node.data.push(ACInputValue[0][7] + 'BC相: ' + ACInputValue[0][1])
                node.data.push(ACInputValue[0][8] + 'CA相: ' + ACInputValue[0][2])
              } else {
                node.data.push(ACInputValue[0][6] + 'A相: ' + ACInputValue[0][0])
                node.data.push(ACInputValue[0][7] + 'B相: ' + ACInputValue[0][1])
                node.data.push(ACInputValue[0][8] + 'C相: ' + ACInputValue[0][2])
              }
              node.NodeState.push(ACInputValue[0][3])
              node.NodeState.push(ACInputValue[0][4])
              node.NodeState.push(ACInputValue[0][5])
            }
          } else {
            node.data = []
          }
          node.symbol = 'image://' + JLSR
          node.symbolSize = [125, 125]
          option.series[0].data.push(node)

          //输入位电流线，分别流向ABC三条母线
          let lines = {
            type: 'lines',
            polyline: true,
            coordinateSystem: 'cartesian2d',
            lineStyle: {
              type: 'solid',
              width: 1,
              color: 'rgba(255,255,255,1)',
              curveness: 0.3,
              opacity: 1,
            },
            effect: {
              show: false,
              trailLength: 0.03,
              symbol: 'circle',
              color: 'lightgreen',
              symbolSize: 10,
              period: 13, // 注意：属性名是小写的 'period'，表示移动速度，值越大速度越慢
              z: 30,
            },
            data: [
              {
                id: 'inputACToALine1',
                coords: [
                  //输入A相流向母线
                  [447, 200],
                  [447, 600],
                  [1300, 600],
                ],
              },
              {
                id: 'inputACToBLine',
                coords: [
                  //输入B相流向母线
                  [489, 200],
                  [489, 570],
                  [1800, 570],
                ],
              },
              {
                id: 'inputACToCLine',
                coords: [
                  //输入C相流向母线
                  [532, 200],
                  [532, 540],
                  [2300, 540],
                ],
              },
            ],
          }
          option.series.push(lines)
        } else {
          //没有外置ATS，电源内部双路交流输入，经过内部切换装置合并为一路交流输入

          for (let i = 0; i < 2; i++) {
            //交流输入2路
            let node = {
              nodeName: '',
              value: [0, 0],
              symbol: '',
              symbolSize: [0, 0],
              data: [],
              NodeState: [],
            } as any
            node.nodeName = '交流输入' + (i + 1)
            node.value = [startPositionACInput.x + i * spacingACInput, startPositionACInput.y]
            node.isContainData = true
            if (ACInputValue.length > 0 && ACInputValue[i]) {
              if (ACInputValue[i][0] === '' && ACInputValue[i][1] === '' && ACInputValue[i][2] === '') {
                node.data = []
              } else {
                // node.data.push(ACInputValue[0][6] +'A相: ' + ACInputValue[i][0]);
                // node.data.push(ACInputValue[0][7] +'B相: ' + ACInputValue[i][1]);
                // node.data.push(ACInputValue[0][8] +'C相: ' + ACInputValue[i][2]);
                if (Number.parseFloat(ACInputValue[i][0]) > 300) {
                  node.data.push((ACInputValue[i][6] ?? '') + 'AB相: ' + (ACInputValue[i][0] ?? ''))
                  node.data.push((ACInputValue[i][7] ?? '') + 'BC相: ' + (ACInputValue[i][1] ?? ''))
                  node.data.push((ACInputValue[i][8] ?? '') + 'CA相: ' + (ACInputValue[i][2] ?? ''))
                } else {
                  node.data.push((ACInputValue[i][6] ?? '') + 'A相: ' + (ACInputValue[i][0] ?? ''))
                  node.data.push((ACInputValue[i][7] ?? '') + 'B相: ' + (ACInputValue[i][1] ?? ''))
                  node.data.push((ACInputValue[i][8] ?? '') + 'C相: ' + (ACInputValue[i][2] ?? ''))
                }
                node.NodeState.push(ACInputValue[i][3])
                node.NodeState.push(ACInputValue[i][4])
                node.NodeState.push(ACInputValue[i][5])
              }
            } else {
              node.data = []
            }
            node.symbol = 'image://' + JLSR
            node.symbolSize = [125, 125]
            option.series[0].data.push(node)
          }
          //互锁断路器P1
          let node1 = {
            nodeName: '',
            value: [0, 0],
            symbol: '',
            symbolSize: [0, 0],
            data: [],
            NodeState: [],
          } as any
          node1.nodeName = '互锁断路器'
          node1.value = [startPositionACInput.x, startPositionACInput.y + spacingInterlock]
          node1.isContainData = true
          if (ACInputValue.length > 0 && ACInputValue[2]) {
            if (ACInputValue[2][0] === '' && ACInputValue[2][1] === '' && ACInputValue[2][2] === '') {
              node1.data = []
            } else {
              // node1.data.push(ACInputValue[0][6] + 'A相: ' + ACInputValue[2][0]);
              // node1.data.push(ACInputValue[0][7] + 'B相: ' + ACInputValue[2][1]);
              // node1.data.push(ACInputValue[0][8] + 'C相: ' + ACInputValue[2][2]);
              if (Number.parseFloat(ACInputValue[2][0]) > 300) {
                node1.data.push(ACInputValue[2][6] + 'AB相: ' + ACInputValue[2][0])
                node1.data.push(ACInputValue[2][7] + 'BC相: ' + ACInputValue[2][1])
                node1.data.push(ACInputValue[2][8] + 'CA相: ' + ACInputValue[2][2])
              } else {
                node1.data.push(ACInputValue[2][6] + 'A相: ' + ACInputValue[2][0])
                node1.data.push(ACInputValue[2][7] + 'B相: ' + ACInputValue[2][1])
                node1.data.push(ACInputValue[2][8] + 'C相: ' + ACInputValue[2][2])
              }
              node1.NodeState.push(ACInputValue[2][3])
              node1.NodeState.push(ACInputValue[2][4])
              node1.NodeState.push(ACInputValue[2][5])
            }
          } else {
            node1.data = []
          }
          node1.symbol = 'image://' + HSDLQP1
          node1.symbolSize = [125, 125]
          option.series[0].data.push(node1)
          //互锁断路器P2
          let node2 = { nodeName: '', value: [0, 0], symbol: '', symbolSize: [0, 0] } as any
          node2.nodeName = ''
          node2.value = [startPositionACInput.x + spacingACInput, startPositionACInput.y + spacingInterlock]
          node2.symbol = 'image://' + HSDLQP2
          node2.symbolSize = [125, 125]
          option.series[0].data.push(node2)
          //互锁断路器P3
          let node3 = { nodeName: '', value: [0, 0], symbol: '', symbolSize: [0, 0] } as any
          node3.nodeName = ''
          node3.value = [startPositionACInput.x + spacingACInput / 2, startPositionACInput.y + spacingInterlock]
          node3.symbol = 'image://' + HSDLQP3
          node3.symbolSize = [20, 20]
          option.series[0].data.push(node3)
          //输入位电流线，分别流向ABC三条母线
          let lines = {
            type: 'lines',
            polyline: true,
            coordinateSystem: 'cartesian2d',
            lineStyle: {
              type: 'solid',
              width: 1,
              color: 'rgba(255,255,255,1)',
              curveness: 0.3,
              opacity: 1,
            },
            effect: {
              show: false,
              trailLength: 0.03,
              symbol: 'circle',
              color: 'lightgreen',
              symbolSize: 10,
              period: 13, // 注意：属性名是小写的 'period'，表示移动速度，值越大速度越慢
              z: 30,
            },
            data: [
              {
                id: 'inputACToALine1',
                coords: [
                  //输入A相流向母线
                  [447, 200],
                  [447, 600],
                  [1300, 600],
                ],
              },
              {
                id: 'inputACToALine2',
                coords: [
                  //输入A相流向母线
                  [697, 200],
                  [697, 600],
                  [1300, 600],
                ],
              },
              {
                id: 'inputACToBLine1',
                coords: [
                  //输入A相流向母线
                  [489, 200],
                  [489, 570],
                  [1800, 570],
                ],
              },
              {
                id: 'inputACToBLine2',
                coords: [
                  //输入A相流向母线
                  [739, 200],
                  [739, 570],
                  [1800, 570],
                ],
              },
              {
                id: 'inputACToCLine1',
                coords: [
                  //输入A相流向母线
                  [532, 200],
                  [532, 540],
                  [2300, 540],
                ],
              },
              {
                id: 'inputACToCLine2',
                coords: [
                  //输入A相流向母线
                  [782, 200],
                  [782, 540],
                  [2300, 540],
                ],
              },
            ],
          }
          option.series.push(lines)
          //输入位电流线，分别流向ABC三条母线
          let lines2 = {
            type: 'lines',
            polyline: true,
            coordinateSystem: 'cartesian2d',
            lineStyle: {
              type: 'solid',
              width: 1,
              color: 'rgba(255,255,255,1)',
              curveness: 0.3,
              opacity: 1,
            },
            effect: {
              show: false,
            },
            data: [
              {
                id: 'inputACToNLine2',
                coords: [
                  //输入A相流向母线
                  [805, 200],
                  [805, 510],
                  // [1500, 510],
                ],
              },
            ],
          }
          option.series.push(lines2)
        }
        //根据外置ATS类型画交流输入部分>>
        //重新绘制echarts控件

        powerMapChart.setOption(option, true, false)
        PintNum++
        if (PintNum > 0) {
          Flag = false
        }
      }
      //if(PintNum > 1){
      const showPopOver = () => {
        popover.value = option.series[0].data
          .filter((node) => node.isContainData === true && node.data.length !== 0)
          .map((node) => ({
            ...node,
            visible: true,
            pixelX: 0,
            pixelY: 0,
          }))
        updateNodePositions(true)
      }
      setTimeout(showPopOver, 10)
      //}
    }
    //更新标签位置
    const updateNodePositions = (isInit = false) => {
      requestAnimationFrame(async () => {
        let deltaX = 0
        let deltaY = 0
        if (isInit === false && chartContainer.value) {
          deltaX = chartContainer.value.scrollLeft
          deltaY = chartContainer.value.scrollTop
        }
        let updatedPopovers = popover.value.map((node) => {
          if (Array.isArray(node.value) && node.value.length === 2) {
            const pixelCoords = powerMapChart.convertToPixel({ seriesIndex: 0 }, node.value)
            if (Array.isArray(pixelCoords) && pixelCoords.length === 2) {
              return {
                ...node,
                pixelX: pixelCoords[0] - deltaX,
                pixelY: pixelCoords[1] - deltaY,
              }
            }
          }
          return node
        })

        popover.value = updatedPopovers
        //await closeAllPopovers();
        await setTimeout(openAllPopovers, 600)
      })
    }

    //打开关闭标签
    const toggleAllPopovers = () => {
      const allVisible = popover.value.every((node) => node.visible)
      popover.value = popover.value.map((node) => ({
        ...node,
        visible: !allVisible,
      }))
      isOpenCard.value = !allVisible
    }
    //关闭所有
    const closeAllPopovers = () => {
      const allVisible = popover.value.every((node) => node.visible)
      popover.value = popover.value.map((node) => ({
        ...node,
        visible: false,
      }))
      isOpenCard.value = false
    }
    //打开所有
    const openAllPopovers = () => {
      const allVisible = popover.value.every((node) => node.visible)
      for (let i = 0; i < popover.value.length; i++) {
        if (popover.value[i].pixelX < 0) {
          popover.value[i].visible = false
        } else {
          popover.value[i].visible = true
        }
      }

      // popover.value = popover.value.map((node) => ({
      //   ...node,
      //   visible: true,
      // }));
      isOpenCard.value = true
    }
    //关闭耽搁标签
    const closePopover = (index) => {
      popover.value = popover.value.map((node, i) => (i === index ? { ...node, visible: false } : node))
      isOpenCard.value = false
    }
    //导出接线图文件

    const exportFile = () => {
      message.loading({ content: '正在导出接线图。。。。。。', key: '1' })
      //使用 echarts 提供的导出功能，返回包含图表图像数据的字符串
      const pngDataURL = powerMapChart.getConnectedDataURL({
        type: 'png', // 导出为 PNG 格式，因为 jsPDF 不直接支持导入 SVG
        backgroundColor: '#0A264C', // 设置黑色背景
        pixelRatio: 2, // 导出时的像素比例，根据需要调整
      })

      // 创建一个新的 jsPDF 实例，页面大小根据图表自适应
      const pdf = new jsPDF('l', 'pt', [powerMapChart.getWidth(), powerMapChart.getHeight()])

      // 添加图表到 PDF 中
      pdf.addImage(pngDataURL, 'PNG', 0, 0, powerMapChart.getWidth(), powerMapChart.getHeight())

      // 保存 PDF 文件
      pdf.save(
        GetFileName(TreeMenuRouteStore.getMengageTreeNodeInfos, props.ATSInfo.TreeNodeID) ||
          props.ATSInfo.TreeNodeName + '.pdf'
      )
      message.destroy()
    }
    //查找父节点名称 生成 文件名称
    function GetFileName(Tree, targetID, fileName = '') {
      for (let i = 0; i < Tree.length; i++) {
        if (Tree[i].TreeNodeID === targetID) {
          return fileName + Tree[i].TreeNodeName // 直接返回结果
        } else if (Tree[i].ChildTreeNodeExInfos && Tree[i].ChildTreeNodeExInfos.length > 0) {
          if (Tree[i].TreeNodeID.length < targetID.length) {
            if (
              targetID.substring(0, Tree[i].TreeNodeID.length) === Tree[i].TreeNodeID &&
              Tree[i].TreeNodeType !== 'ntRoot'
            ) {
              fileName += Tree[i].TreeNodeName
            }
          }
          const result = GetFileName(Tree[i].ChildTreeNodeExInfos, targetID, fileName) // 递归调用
          if (result) {
            return result // 返回递归结果
          }
        }
      }
      return undefined // 如果未找到匹配项
    }

    function RomanNumerals(num) {
      const roman = [
        'Ⅰ',
        'Ⅱ',
        'Ⅲ',
        'Ⅳ',
        'Ⅴ',
        'Ⅵ',
        'Ⅶ',
        'Ⅷ',
        'Ⅸ',
        'Ⅹ',
        'Ⅺ',
        'Ⅻ',
        'XIII',
        'XIV',
        'XV',
        'XVI',
        'XVII',
        'XVIII',
        'XIX',
        'XX',
      ]
      return num >= 1 && num <= 20 ? roman[num - 1] : ''
    }
    function ChineseNum(num){
      const character = [
        '一',
        '二',
        '三',
        '四',
        '五'
      ]
      return num >= 1 && num <= 5 ? character[num - 1] : ''
    }

    return {
      popover,
      toggleAllPopovers,
      closeAllPopovers,
      openAllPopovers,
      exportFile,
      closePopover,
      isOpenCard,
      CloseOutlined,
      EyeOutlined,
      EyeInvisibleOutlined,
      ExportOutlined,
      //控件对象
      powerMapChart,
      //整流模块数量
      recCount,
      //蓄电池组数量
      batCount,
      //直流输出支路数量
      DCOutputBranchCount,
      //交流输出支路数量
      ACOutputBranchCount,
      //外置ATS类型 0：没有外置ATS 1：外置单ATS 2：外置双ATS
      outsideATS,

      //拖动参数
      mainDiv,
      chartContainer,
      ChartRow2Row1,
      startDrag,
      onDrag,
      endDrag,
      getColor,
      Upadtedata3,
      registerCancleShieldModal,
    }
  },
})
</script>

<template>
  <div style="width: 100%; height: 100%">
    <div id="row1">
      <!-- SettingOutlined 设置图标 -->
      <a-button @click="toggleAllPopovers" class="control-button">
        <EyeOutlined v-if="isOpenCard" class="control-icon" />
        <EyeInvisibleOutlined v-else class="control-icon" />
        <span class="control-text">{{ isOpenCard ? '隐藏标签' : '显示标签' }}</span>
      </a-button>
      <a-button @click="exportFile" class="control-button">
        <ExportOutlined class="control-icon" />
        <span class="control-text">导出接线图</span>
      </a-button>
    </div>
    <div id="row2" ref="chartContainer" @mousedown="startDrag" @mousemove="onDrag" @mouseup="endDrag">
      <div id="row2-row1" ref="ChartRow2Row1"></div>
    </div>
    <!-- top: `${node.pixelY + 25}px` -->
    <div
      v-for="(node, index) in popover"
      :key="index"
      :visible="node.visible"
      :style="{ position: 'absolute', left: `${node.pixelX}px`, top: `${node.pixelY + 50}px` }"
    >
      <a-popover
        overlayClassName="infoPopover"
        :title="node.nodeName"
        :visible="node.visible"
        placement="top"
        :arrowPointAtCenter="true"
        :overlayStyle="{ position: 'absolute', transform: 'translate(-50%, -100%),' }"
        @close="closePopover(index)"
      >
        <template #content>
          <div v-for="(item, index) in node.data" :key="index">
            <div :style="{ color: getColor(index, node.NodeState) }">{{ item }}</div>
          </div>
          <CloseOutlined @click="closePopover(index)" class="close-icon" />
        </template>
      </a-popover>
    </div>

    <CancleShieldModal @register="registerCancleShieldModal"  @Upadtedata3="Upadtedata3"></CancleShieldModal>
  </div>
</template>

<style scoped>
#row1 {
  width: 100%;
  height: 40px;
  display: flex;
  justify-content: flex-end;
  background-color: #0a264c;
}

#row2 {
  width: 100%;
  height: calc(100% - 40px);
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background-color: #0a264c;
}

#row2-row1 {
  position: absolute;
  width: 2550px;
  height: 100%;
  overflow: hidden;
  background-color: #0a264c;
}

.close-icon {
  position: absolute;
  top: 5%;
  right: 5%;
  font-size: 10px;
  color: rgba(255, 255, 255, 0.8);
}

.control-button {
  margin-left: 10px;
  background-color: transparent;
  border: none;
}

.control-icon {
  color: rgba(255, 255, 255, 1);
}

.control-text {
  color: #fff;
  margin-left: 10px;
  font-size: 14px;
}
</style>

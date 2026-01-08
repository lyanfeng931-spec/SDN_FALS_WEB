<script lang="ts" setup>
import { ref, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import { message } from 'ant-design-vue'
import * as echarts from 'echarts'
import 'echarts-gl'
import { router } from '@/router'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'
import { datacfgStore } from '@/views/powercomweb/datacfg/components/datacfg'
import mapBackground1 from '@/assets/images/mapBackground1.jpeg'
import { AficationStore } from '@/components/Application/src/AlarmDistribution'
import { cloneDeep } from 'es-toolkit'
import { useSystemStore } from '@/store/modules/system'
import { getQuantityAlarmInfos } from '@/api/econf/econf'
  
const props = defineProps(['width', 'height', 'nodeInfo'])
const emit = defineEmits<{
  changeViewMode: [mode: string]
  HandleHR: any
}>()
const activeKey = ref('1')
const mapTitle = ref('冀北电力公司')
const EchartRef = ref(null) as any
const itemDate = ref('')
const itemTime = ref('')
const economize = ref(true)
const cityname = ref('')
const TreeMenuRouteStore = getTreeMenuRouteStore()
const datacfgInstance = datacfgStore() //实例化
const isUse2DMap = ref(false);
var intervalId = null as any
var mapChart = null as any
var option = null as any
var mapscale = {
  distance: 90,
  sizeWidth: 0,
  sizeHeight: 0,
  sizeDeep: 0,
}
let resizeObserver = null as any
//告警级别色，如过告警状态有三种，使用 alarmLevel1Color  alarmLevel3Color alarmLevel6Color
var alarmLevel1Color = 'rgb(212, 37, 23)' //紧急告警
var alarmLevel2Color = 'rgb(252, 140, 35)' //主要告警
var alarmLevel3Color = 'rgb(150, 194, 78)' //次要告警
var alarmLevel4Color = 'rgb(0, 255, 0)' //正常
var alarmLevel5Color = 'rgb(252, 140, 35)' //无效

      
onMounted(() => {
  nextTick(() => {
    // 地图配置
    initMapChart()
    // 时钟
    startClock()
    // 动态修正地图宽高
    moduleobserve()
  })
})

onBeforeUnmount(() => {
  // 时钟计时器
  if (intervalId !== null) {
    clearInterval(intervalId)
    intervalId = null // 有助于避免潜在的内存泄漏
  }
  // 宽高观测释放内存
  if (resizeObserver) {
    resizeObserver.disconnect()
    resizeObserver = null // 清除引用，帮助垃圾回收
  }
})

const systemStore = useSystemStore()

function initMapChart() {
  isUse2DMap.value = systemStore.serviceConfig.isUse2DMap
  const mapFile = props.nodeInfo.TreeNodeDisplayTypeData?.FileName || ''
  setOptions(mapFile, props.nodeInfo)
}
// TreeMenuRouteStore.$onAction(({ name, args }) => {
//   //告警监听
//   if (name == 'setAlarmlist' && args.length == 1) {
//     setTimeout(async () => {
//       // HandleEchartData()
//       let filteringSites = economize.value ? props.nodeInfo : TreeMenuRouteStore.getCoordinateNode;
//       const res1 = await Coordinate(filteringSites) as any
//       option.series[1].data = res1.data
//       option.series[2].data = res1.riskData
//       mapChart.setOption(option)
//     }, 50)
//   }
// })

//告警监听
watch(() => TreeMenuRouteStore.alarmList, async (newVal, oldVal) => {
  setTimeout(async () => {
    // HandleEchartData()
    let filteringSites = economize.value ? props.nodeInfo : TreeMenuRouteStore.getCoordinateNode;
    const res1 = await Coordinate(filteringSites) as any
    option.series[1].data = res1.data
    option.series[2].data = res1.riskData
    mapChart.setOption(option)
    console.log('告警列表变更监听', newVal, oldVal)
  }, 50)
}, { deep: false })
//告警级别监听
// const aficationStore = AficationStore()
// aficationStore.$onAction(({ name, args }) => {
//   if (name == 'setAlarmglobalconfig') {
//     setTimeout(async () => {
//       // HandleEchartData()
//       let filteringSites = economize.value ? props.nodeInfo : TreeMenuRouteStore.getCoordinateNode;
//       console.log('aficationStore', filteringSites)
//       const res1 = await Coordinate(filteringSites) as any
//       option.series[1].data = res1.data
//       option.series[2].data = res1.riskData
//       mapChart.setOption(option)
//     }, 50)
//   }
// })
//告警级别监听
const aficationStore = AficationStore()
watch(() => aficationStore.NotConfigAL, async (newVal, oldVal) => {
  setTimeout(async () => {
    console.log('告警级别变更监听', newVal, oldVal)
    let filteringSites = economize.value ? props.nodeInfo : TreeMenuRouteStore.getCoordinateNode;
    console.log('aficationStore', filteringSites)
    const res1 = await Coordinate(filteringSites) as any
    option.series[1].data = res1.data
    option.series[2].data = res1.riskData
    mapChart.setOption(option)
  }, 50)
}, { deep: false })

// 系统颜色更改监听
// datacfgInstance.$onAction(({ name, args }) => {
//   if (name == 'SetSystemConfig' && args.length == 1) {
//     setTimeout(async () => {
//       try {
//         const olddata = option.series[1].data.filter((node) => node.id != null)
//         // const ChildNodeID = olddata.map((node) => node.id);
//         // const list = {
//         //   GroupID: props.nodeInfo.GroupID,
//         //   TreeNodeIDs: ChildNodeID,
//         // };
//         const oldriskData = option.series[2].data
//         const systemColors = await datacfgInstance.createSystemConfigInfos()
//         const { Colors } = systemColors.result
//         // const siteColors = await TreeMenuRouteStore.GetTreeNodeStates(list);
//         // 站点的更新，由于浅拷贝，不需要重新赋值，直接更新
//         olddata.map((node, index) => {
//           let colorvalue =
//             Colors.find((item) => node.state === item.TreeNodeState)?.TreeNodeStateColor || ''
//           node.itemStyle.color = colorvalue
//         })
//         // 饼图的更新
//         oldriskData.map((info) => {
//           let chartcolor =
//             Colors.find((item) => info.name === item.TreeNodeStateString)
//               ?.TreeNodeStateColor || ''
//           info.itemStyle.normal.borderColor = chartcolor
//           info.itemStyle.normal.shadowColor = chartcolor
//         })
//         mapChart.setOption(option)
//       } catch (err) {
//         console.log(err)
//       }
//     }, 50)
//   }
// })
// 系统颜色更改监听
watch(
  () => systemStore.colors, // 监听系统配置变化
  async (newConfig, oldConfig) => {
    if (!newConfig) return
    
    setTimeout(async () => {
      try {
        const olddata = option.series[1].data.filter((node) => node.id != null)
        const oldriskData = option.series[2].data
        const systemColors = await datacfgInstance.createSystemConfigInfos()
        const { Colors } = systemColors.result
        
        olddata.map((node, index) => {
          let colorvalue =
            Colors.find((item) => node.state === item.TreeNodeState)?.TreeNodeStateColor || ''
          node.itemStyle.color = colorvalue
        })
        
        oldriskData.map((info) => {
          let chartcolor =
            Colors.find((item) => info.name === item.TreeNodeStateString)
              ?.TreeNodeStateColor || ''
          info.itemStyle.normal.borderColor = chartcolor
          info.itemStyle.normal.shadowColor = chartcolor
        })
        
        mapChart.setOption(option)
      } catch (err) {
        console.log(err)
      }
    }, 50)
  },
  { immediate: false } // 根据需要设置是否立即执行
)

async function HandleEchartData() {
  let data = option.series[1].data.filter((node) => node.id != null)
  let risk = option.series[2].data
  let ChildNodeID = data.map((node) => node.id)
  const stats = {}
  const list = {
    DataSetID: props.nodeInfo.DataSetID,
    GroupID: props.nodeInfo.GroupID,
    TreeNodeIDs: ChildNodeID,
  } 
  try {
    // 获取节点数据 更新告警数量信息 更新地图配置
    const systemColors = await datacfgInstance.createSystemConfigInfos()
    const { Colors } = systemColors.result
    const siteColors = await TreeMenuRouteStore.GetTreeNodeStates(list)
    const siteColor = siteColors.result //获取节点原本的告警信息, 防止未知、通信断开等告警的颜色被重置
    const AlarmLevel = localStorage.getItem('IsAL') //显示的告警级别
    const statePriority = [
      'nsCritical',
      'nsCriticalAck',
      'nsMajor',
      'nsMajorAck',
      'nsMinor',
      'nsMinorAck',
      'nsHint',
      'nsHintAck',
    ]
    for (let i = 0; i < data.length; i++) {
      let currstate = {
        state: siteColor[i].TreeNodeState,
        name: siteColor[i].TreeNodeStateString,
      } //当前告警的最高等级
      let alarm = 0,
        nsCriticalNum = 0,
        nsMajorNum = 0,
        nsMinorNum = 0,
        nsHintNum = 0,
        NodeState = ''
      let minPriorityIndex = statePriority.length // 初始值为最大索引
      let foundState = null as any
      TreeMenuRouteStore.getalarmList.forEach((item) => {
        if (item.siteId === data[i].id) {
          for (let j = 0; j < statePriority.length; j++) {
            //找到最靠前等级的告警信息 稍后赋值
            if (statePriority[j] == item.QuantityState) {
              if (j < minPriorityIndex) {
                foundState = item
                minPriorityIndex = j
              }
              break
            }
          }
          if (item.QuantityState === 'nsCritical' || item.QuantityState === 'nsCriticalAck') {
            nsCriticalNum++
          } else if (
            item.QuantityState === 'nsMajor' ||
            item.QuantityState === 'nsMajorAck'
          ) {
            nsMajorNum++
          } else if (
            item.QuantityState === 'nsMinor' ||
            item.QuantityState === 'nsMinorAck'
          ) {
            nsMinorNum++
          } else if (item.QuantityState === 'nsHint' || item.QuantityState === 'nsHintAck') {
            nsHintNum++
          }
        }
      })
      if (foundState) {
        currstate.state = foundState.QuantityState
        currstate.name = foundState.QuantityStateString
      }
      if (AlarmLevel === '') {
        alarm = nsCriticalNum + nsMajorNum + nsMinorNum + nsHintNum
      } else if (AlarmLevel === '紧急') {
        alarm = nsCriticalNum
      } else if (AlarmLevel === '主要') {
        alarm = nsCriticalNum + nsMajorNum
      } else if (AlarmLevel === '次要') {
        alarm = nsCriticalNum + nsMajorNum + nsMinorNum
      } else if (AlarmLevel === '提示') {
        alarm = nsCriticalNum + nsMajorNum + nsMinorNum + nsHintNum
      }
      const updateStats = (stateString) => {
        // 统计饼图类型及数量
        if (stats[stateString]) {
          stats[stateString]++
        } else {
          stats[stateString] = 1
        }
      }
      //其中发现安各庄告警数量为0但NodeState(即currstate = {state:siteColor[i].TreeNodeState)在服务端获取的时候
      //就是紧急告警,但在告警列表中没有这个告警(怀疑是屏蔽掉了,没有弹出告警,但其服务器的告警状况保留了紧急信息导致冲突)
      //所以加入判定,告警为0时如果还有任何一种告警则强制改为正常
      for (let z = 0; z < statePriority.length; z++) {
        if (alarm == 0 && currstate.state == statePriority[z]) {
          currstate.state = 'nsNormal'
          currstate.name = '正常'
        }
      }
      //判断是否有告警级别显示
      if (AlarmLevel) {
        const stateMapping = {
          紧急: ['nsMajor', 'nsMajorAck', 'nsMinor', 'nsMinorAck', 'nsHint', 'nsHintAck'],
          主要: ['nsMinor', 'nsMinorAck', 'nsHint', 'nsHintAck'],
          次要: ['nsHint', 'nsHintAck'],
        }
        //如果只显示"次要及以上",则把以下的变成绿色,数量、 饼图也要更新
        if (stateMapping[AlarmLevel]?.includes(currstate.state)) {
          NodeState = 'nsNormal'
          Colors.forEach((item) => {
            if (item.TreeNodeState == NodeState) {
              updateStats(item.TreeNodeStateString)
            }
          })
        } else {
          NodeState = currstate.state
          updateStats(currstate.name)
        }
      } else {
        NodeState = currstate.state
        updateStats(currstate.name)
      }
      let colorvalue =
        Colors.find((item) => NodeState === item.TreeNodeState)?.TreeNodeStateColor || ''
      data[i].value[2] = alarm
      data[i].alarm = alarm
      data[i].state = NodeState
      data[i].itemStyle.color = colorvalue 
    }
    let statisticsArray = Object.entries(stats).map(([name, count]) => ({
      name,
      value: count,
    }))
    if (risk.length > statisticsArray.length) {
      // A 长度大于 B，截取 A 数组，使其长度与 B 相同
      risk = risk.slice(0, statisticsArray.length)
    } else if (risk.length < statisticsArray.length) {
      // A 长度小于 B，扩展 A 数组，并用 A[0] 填充
      while (risk.length < statisticsArray.length) {
        risk.push(JSON.parse(JSON.stringify(risk[0])))
      }
    }
    statisticsArray.forEach((node, index) => {
      let chartcolor =
        Colors.find((item) => node.name === item.TreeNodeStateString)?.TreeNodeStateColor ||
        ''
      risk[index].name = node.name
      risk[index].value = node.value
      risk[index].itemStyle.normal.borderColor = chartcolor
      risk[index].itemStyle.normal.shadowColor = chartcolor
    })
    option.series[2].data = risk 
    let newData = await Coordinate(props.nodeInfo)
    const ids = data.map(item => item.id)
    const z = newData?.data.filter(item => ids.includes(item.id))
    option.series[1].data = z!
    mapChart.setOption(option)
  } catch (err) {
    console.log(err)
  }
}

// 计算边界的函数
function calculateBounds(geoJson: any): [[number, number], [number, number]] {
  let minLng = Infinity,
    minLat = Infinity
  let maxLng = -Infinity,
    maxLat = -Infinity

  const traverseCoordinates = (coords: any[]) => {
    coords.forEach((point) => {
      if (Array.isArray(point[0])) {
        traverseCoordinates(point)
      } else {
        const [lng, lat] = point
        minLng = Math.min(minLng, lng)
        maxLng = Math.max(maxLng, lng)
        minLat = Math.min(minLat, lat)
        maxLat = Math.max(maxLat, lat)
      }
    })
  }

  geoJson.features.forEach((feature: any) => {
    traverseCoordinates(feature.geometry.coordinates)
  })

  return [
    [minLng, minLat],
    [maxLng, maxLat],
  ]
}

// 根据经纬度比例设置缩放比例和中心点
function configureMap(geoJson: any) {
  const bounds = calculateBounds(geoJson)

  const lngDiff = bounds[1][0] - bounds[0][0]
  const latDiff = bounds[1][1] - bounds[0][1]
  const aspectRatio = latDiff / lngDiff

  // 动态计算摄像机参数
  const baseDistance = 60
  mapscale.distance = baseDistance * (1 + aspectRatio)
  mapscale.sizeWidth = 0
  mapscale.sizeHeight = -20 * aspectRatio
  mapscale.sizeDeep = aspectRatio > 1 ? (10 * aspectRatio * aspectRatio) / 2 : 0
  // const center = {
  //   lng: (bounds[0][0] + bounds[1][0]) / 2,//宽
  //   lat: (bounds[0][1] + bounds[1][1]) / 2//长
  // };
  // const containerAspect = containerHeight / containerWidth;
  // console.log("经度差值",latDiff,"纬度差值",lngDiff)
  // 动态计算缩放比例
  // const scale = aspectRatio > containerAspect
  //   ? (containerHeight / latDiff) * 0.8
  //   : (containerWidth / lngDiff) * 0.8;
  // const distance = scale;
  // const beta = aspectRatio > 1 ? 20 : 0;
}

function setOptions(mapFile, clickflag) {
  // 基于准备好的dom，初始化echarts实例
  mapChart = echarts.init(EchartRef.value)
  let xhr = new XMLHttpRequest()
  let geoJson = null as any
  //这里换成feach
  xhr.open('GET', `/map/${mapFile}.json`, true)
  xhr.send(null)
  xhr.onreadystatechange = function () {
    if (xhr.status === 200 && xhr.readyState === 4) {
      geoJson = JSON.parse(xhr.responseText)
      mapChart.hideLoading()
      echarts.registerMap('areaMap', geoJson)
      //计算地图边界得到经纬度比例 得出相对缩放和中心点
      configureMap(geoJson)
      // mapscale.distance = mapscale.distance / 1.65; // 按需调整系数

      option = {
        animation: false,
        tooltip: {
          trigger: 'item',
          formatter: function (params) {},
        },
        geo3D: {
          type: 'map3D',
          map: 'areaMap',
          zlevel: 1,
          roam: true,
          // boxHeight: 12,
          regionHeight: 6, //地图厚度
          itemStyle: {
            color: 'rgb(8,32,53)',
            borderWidth: 2, //分界线宽度
            borderColor: '#409EFF', //分界线颜色
          },
          label: {
            show: true,
            color: '#fff',
            fontSize: 14,
            // position: 'inside',
            distance: 0, //标签与图形之间的距离
            // offset: [5, 5],
            formatter: function (params) {
              return params.name
            },
          },
          // 设置单独区域样式
          // region: [116.116825,38.470316,117.259965,40.083878],
          region: [],
          // region: [110.942426,38.132814,119.846687,42.614769],
          // hover高亮颜色
          emphasis: {
            label: {
              formatter: function (params) {
                return params.name
              },
            },
            itemStyle: {
              color: '#1341BE',
              opacity: 0.9, // 透明度
              borderWidth: 1, //分界线宽度
              borderColor: '#00EBFF', //分界线颜色
            },
          },
          shading: 'realistic',
          // 真实感材质相关配置 shading: 'realistic'时有效
          realisticMaterial: {
            detailTexture: mapBackground1, // 纹理贴图
            textureTiling: 1, // 纹理平铺，1是拉伸，数字表示纹理平铺次数
            roughness: 1, // 材质粗糙度，0完全光滑，1完全粗糙
            metalness: 0, // 0材质是非金属 ，1金属
            roughnessAdjust: 0,
          },
          // shading 为color 时无效
          light: {
            //光照阴影
            main: {
              color: '#fff', //光照颜色
              intensity: 5, //光照强度
              shadowQuality: 'high', //阴影亮度
              shadow: true, //是否显示阴影
              alpha: 55,
              beta: 10,
            },
            ambient: {
              intensity: 0.7,
            },
          },
          // viewControl: viewControl,
          viewControl: {
            // center: [112.752694, 37.687024],
            // 是否开启自动旋转
            //autoRotate: false,
            // 控制地图的缩放级别
            distance: mapscale.distance,
            // 控制地图的水平旋转
            alpha: 35,
            // 控制地图的垂直旋转
            beta: 0,
            minAlpha: -360, // 上下旋转的最小 alpha 值。即视角能旋转到达最上面的角度。[ default: 5 ]
            maxAlpha: 360, // 上下旋转的最大 alpha 值。即视角能旋转到达最下面的角度。[ default: 90 ]
            minBeta: -360, // 左右旋转的最小 beta 值。即视角能旋转到达最左的角度。[ default: -80 ]
            maxBeta: 360, // 左右旋转的最大 beta 值。即视角能旋转到达最右的角度。[ default: 80 ]

            center: [mapscale.sizeWidth, mapscale.sizeHeight, mapscale.sizeDeep], // 视角中心点，旋转也会围绕这个中心点旋转，默认为[0,0,0]。
            // center: [-5, -8, 0], // 视角中心点，旋转也会围绕这个中心点旋转，默认为[0,0,0]。

            animation: true, // 是否开启动画。[ default: true ]
            animationDurationUpdate: 500, // 过渡动画的时长。[ default: 1000 ]
            animationEasingUpdate: 'cubicInOut', // 过渡动画的缓动效果。[ default: cubicInOut

            // 控制地图的旋转速度
            rotateSensitivity: 4,
            // 控制地图的缩放速度
            //zoomSensitivity: 1,
            // 控制地图的平移速度
            //panSensitivity: 1,
            // 控制地图的平移
            //panMouseButton: "middle",
            // 控制地图的旋转
            //rotateMouseButton: "left",
          },
        },
        series: [
          {
            type: 'map3D',
            map: 'areaMap',
            zlevel: 2,
            roam: true,
            itemStyle: {
              opacity: 0, //设置透明度后，就不影响原来的图配色等功能，也不影响bar3D数据展示
            },
            shading: 'lambert',
            regionHeight: 6, //地图厚度
            viewControl: {
              // 是否开启自动旋转
              //autoRotate: false,
              // 控制地图的缩放级别
              distance: mapscale.distance,
              // 控制地图的水平旋转
              alpha: 35,
              // 控制地图的垂直旋转
              beta: 0,
              minAlpha: -360, // 上下旋转的最小 alpha 值。即视角能旋转到达最上面的角度。[ default: 5 ]
              maxAlpha: 360, // 上下旋转的最大 alpha 值。即视角能旋转到达最下面的角度。[ default: 90 ]
              minBeta: -360, // 左右旋转的最小 beta 值。即视角能旋转到达最左的角度。[ default: -80 ]
              maxBeta: 360, // 左右旋转的最大 beta 值。即视角能旋转到达最右的角度。[ default: 80 ]

              center: [mapscale.sizeWidth, mapscale.sizeHeight, mapscale.sizeDeep], // 视角中心点，旋转也会围绕这个中心点旋转，默认为[0,0,0]。
              // center: [-5, -8, 0], // 视角中心点，旋转也会围绕这个中心点旋转，默认为[0,0,0]。

              animation: true, // 是否开启动画。[ default: true ]
              animationDurationUpdate: 500, // 过渡动画的时长。[ default: 1000 ]
              animationEasingUpdate: 'cubicInOut', // 过渡动画的缓动效果。[ default: cubicInOut
            },
          },
          {
            type: 'bar3D',
            clickable: true,
            coordinateSystem: 'geo3D',
            barSize: 0.8,
            zlevel: 3,
            tooltip: {
              trigger: 'item',
              formatter: function (params) {
                return '告警数量：' + String(params.data.alarm)
              },
            },
            // 高亮（鼠标悬停）时的样式
            emphasis: {
              itemStyle: {
                opacity: 1,
                color: '#fff',
              },
            },
            xAxis3D: {
              type: 'value',
            },
            yAxis3D: {
              type: 'value',
            },
            minHeight: 0.5, //最小高度
            data: [],
          },
          {
            name: '站点风险统计',
            type: 'pie',
            clockWise: false,
            radius: [55, 60],
            hoverAnimation: false,
            zlevel: 4,
            tooltip: {
              trigger: 'item',
              formatter: '{b}({c})',
            },
            center: ['85%', '85%'],
            itemStyle: {
              normal: {
                label: {
                  show: true,
                  position: 'outside',
                  color: '#fff',
                  fontSize: 14,
                  formatter: function (params) {
                    return '站点' + params.name + ' (' + params.value + ')'
                  },
                },
                labelLine: {
                  length: 10,
                  length2: 15,
                  show: true,
                },
              },
            },
            data: [],
          },
        ],
      }
      mapChart.setOption(option, true)
      Coordinate(clickflag)
        .then((res: { data: any; riskData: any }) => {
          // 异步操作完成后，更新图表
          option.series[1].data = res.data
          option.series[2].data = res.riskData
          mapChart.setOption(option)
        })
        .catch((error) => {
          console.error('Error in Coordinate:', error)
        })
      // 跳转/下钻
      onClickNode()
      window.addEventListener('resize', () => {
        mapChart.resize()
      })
    } else if (xhr.status === 404) {
      economize.value = true
      message.error({
        content: `地图文件不存在，请检查文件路径: /map/${mapFile}.json`,
        duration: 2,
        key: '1',
      })
    }
  }
  // message.info({ content: '地图加载完成', key: 'QInfo' });
}

function onClickNode() {
  // mapChart.off('click');
  mapChart.on('click', function (params) {
    // 检查点击的是否为3D柱状图
    if (params.seriesType === 'bar3D') {
      let TreeInfo = TreeMenuRouteStore.getMengageTreeNodeInfos
      let ID = params.data.id
      // 查找节点并跳转
      SearchRoute(TreeInfo, ID)
      // 阻止事件冒泡 点击站点时会默认也点击到地图 但阻止冒泡不可用
      // params.event.stopPropagation();
      economize.value = false
    }
    //点击为地图部分且在根节点
    else if (
      props.nodeInfo.TreeNodeDisplayTypeData.FileName ==
      TreeMenuRouteStore.getMengageTreeNodeInfos[0].TreeNodeDisplayTypeData.FileName
    ) {
      if (params.seriesType === 'map3D' && economize.value) {
        mapTitle.value = params.name //时钟标题
        cityname.value = params.name //匹配配置管理中的所属地市
        economize.value = false
        // 将匹配到的站点数据存储pinia;
        NorthNode()
        // console.log('下钻', TreeMenuRouteStore.getCoordinateNode);
        setOptions(params.name, TreeMenuRouteStore.getCoordinateNode) //params为点击地图区域的获取名字，为地图文件自带，格式为“北京市”，以此匹配文件中“北京市.json”
        // setOptions(params.name, Coordinate(TreeMenuRouteStore.getCoordinateNode));
      }
    }
  })
}

function SearchRoute(TreeInfo, ID) {
  for (let i = 0; i < TreeInfo.length; i++) {
    if (TreeInfo[i].TreeNodeID == ID) {
      router.push(TreeInfo[i].path)
      break
    } else {
      if (TreeInfo[i].ChildTreeNodeExInfos && TreeInfo[i].ChildTreeNodeExInfos.length > 0) {
        SearchRoute(TreeInfo[i].ChildTreeNodeExInfos, ID)
      }
    }
  }
}

function filterStations(node) {
  if (!node) return node;
  
  // 如果有子节点，先处理子节点
  if (node.children && Array.isArray(node.children)) {
    // 过滤子节点
    node.children = node.children.filter(child => {
      // 如果是站点类型，检查条件
      if (child.TreeNodeType === "ntStation") {
        // 保留 TreeNodeDisplayTypeData.StatinMap === cityname.value 的站点
        return child.TreeNodeDisplayTypeData?.StatinMap && cityname.value.includes(child.TreeNodeDisplayTypeData?.StatinMap);
      }
      // 如果不是站点类型，递归处理其子节点
      filterStations(child);
      return true; // 保留非站点类型的节点
    });
    
    // 递归处理所有保留的子节点
    node.children.forEach(child => {
      filterStations(child);
    });
  }
  
  return node;
}

// 调用NodeInfos，存储到pinia 再处理数据
function NorthNode() {
  // const treeNode = cloneDeep(TreeMenuRouteStore.getMengageTreeNodeInfos[0].children)
  // console.log('treeNode', treeNode)
  let propsNode = cloneDeep(props.nodeInfo)
  const filteredNode = filterStations(propsNode);
  // console.log('filteredNode', filteredNode)
  // console.log("cityname.value",cityname.value)
  TreeMenuRouteStore.setCoordinateNode(filteredNode)
  emit('HandleHR', filteredNode)
}
// 递归函数，用于过滤树形结构中的节点
function NodeInfos(nodes) {
  return nodes.children
    .map((node) => {
      // 处理 '站' 类型节点
      if (node.TreeNodeTypeString === '站') {
        if (
          node.TreeNodeDisplayTypeData &&
          node.TreeNodeDisplayTypeData.StatinMap === cityname.value &&
          (node.TreeNodeDisplayTypeData.CenterPoint[0] != null ||
            node.TreeNodeDisplayTypeData.CenterPoint[1] != null) &&
          node.TreeNodeDisplayTypeData.CenterPoint[0] != 0 &&
          node.TreeNodeDisplayTypeData.CenterPoint[1] != 0
        ) {
          return node // 返回符合条件的节点
        } else {
          return null // 不符合条件的节点返回 null
        }
      } else {
        if (node.children && node.children.length > 0) {
          node.children = NodeInfos(node) // 递归调用
          node.ChildTreeNodeExInfos = node.children
        }
        return node // 返回非 '站' 类型节点
      }
    })
    .filter((node) => node !== null) // 移除所有返回为 null 的节点
}
async function Coordinate(TreeNode) {
  // message.info({ content: '地图加载中...', key: 'QInfo', duration: 30 });
  let Stanode = Site(TreeNode, []) // Site是一个同步函数  获取所有站点，返回数组
  let ChildNodeID = Stanode.map((node) => node.TreeNodeID)
  const data = [] as any
  const riskData = [] as any
  const stats = {}
  const stats1 = {}
  const list = {
    DataSetID: TreeNode.DataSetID,
    GroupID: TreeNode.GroupID,
    TreeNodeIDs: ChildNodeID,
  }
  try {
    const systemColors = await datacfgInstance.createSystemConfigInfos()
    const { Colors } = systemColors.result
    const siteColors = await TreeMenuRouteStore.GetTreeNodeStates(list) //此时获取的是树节点状态 在告警等级里,已确认的不会继续排等级
    const siteColor = siteColors.result
    const AlarmLevel = localStorage.getItem('IsAL') //显示的告警级别
    const alarmTitle = await calculateAlarmCount()
    Stanode.map((node, index) => {
      let NodeState1 = {
        state: siteColor[index].TreeNodeState,
        name: siteColor[index].TreeNodeStateString,
      }
      let alarm1 = 0;
      const arr = alarmTitle[node.TreeNodeID]
      if (!Array.isArray(arr) || arr.length === 0) {
      }else{
        const levelMap = {
          '紧急': ['nsCritical', 'nsCriticalAck'],
          '主要': ['nsCritical', 'nsCriticalAck', 'nsMajor', 'nsMajorAck'],
          '次要': ['nsCritical', 'nsCriticalAck', 'nsMajor', 'nsMajorAck', 'nsMinor', 'nsMinorAck'],
          '提示': ['nsCritical', 'nsCriticalAck', 'nsMajor', 'nsMajorAck', 'nsMinor', 'nsMinorAck', 'nsHint', 'nsHintAck']
        };
        alarm1 = arr.filter(item => 
          !AlarmLevel || (levelMap[AlarmLevel] || []).includes(item.QuantityState)
        ).length;
        //其中发现安各庄NodeState在服务端获取的时候就是主要告警
        //但是设置了告警等级,只显示紧急告警以上的
        //所以加入判定,筛选后告警为0时如果还有任何一种小于告警等级的则强制改为正常
        if((NodeState1.state !== "nsNormal" || NodeState1.state !== "nsUnknown") && alarm1 <= 0){
          NodeState1.state = 'nsNormal';
          NodeState1.name = '正常';
        }
      }
      
      const updateStats1 = (stateString) => {
        // 统计饼图类型及数量
        if (stats1[stateString]) {
          stats1[stateString]++
        } else {
          stats1[stateString] = 1
        }
      }
      updateStats1(NodeState1.name)
      let colorvalue =
        Colors.find((item) => NodeState1.state === item.TreeNodeState)?.TreeNodeStateColor || ''
      // const isGray = currstate.state === 'nsNormal' || currstate.state === 'nsUnknown' //状态为正常或未知时不显示标签
      const isGray = NodeState1.state === 'nsNormal' || NodeState1.state === 'nsUnknown' //状态为正常或未知时不显示标签
      data.push({
        value: [
          node.TreeNodeDisplayTypeData.CenterPoint[0],
          node.TreeNodeDisplayTypeData.CenterPoint[1],
          alarm1, 
        ],
        itemStyle: {
          color: colorvalue,
          opacity: node.TreeNodeDisplayTypeData.CenterPoint[0] == 0 ? 0 : 1,
        }, // 颜色和透明度，max与min隐藏
        label: {
          // 标签样式配置
          show: true,
          position: 'top',
          distance: 0,
          color: '#fff',
          fontWeight: 'bold',
          fontSize: 10,
          backgroundColor: isGray ? 'transparent' : 'rgba(0,0,255,0.4)', // 标签背景色
          borderColor: isGray ? 'transparent' : '#fff', // 边框颜色
          borderWidth: isGray ? 0 : 1, // 边框宽度
          borderRadius: 4,
          padding: 5, // 标签内边
          formatter: function () {
            // 返回数据名称
            return isGray ? ' ' : node.TreeNodeName
          },
        },
        emphasis: {
          //鼠标悬停时与标签样式保持一致
          label: {
            position: 'top',
            distance: 0,
            color: '#fff',
            fontWeight: 'bold',
            fontSize: 10,
            backgroundColor: 'rgba(0,0,255,0.4)', // 悬停时背景色
            borderColor: '#fff', // 悬停时边框颜色
            borderWidth: 1, // 悬停时边框宽度
            borderRadius: 4,
            padding: 5, // 标签内边
            formatter: node.TreeNodeName,
          },
        },
        state: NodeState1.state,
        name: node.TreeNodeName,
        alarm: alarm1,
        id: node.TreeNodeID,
      })

    })
    // 统计转数组
    let statisticsArray = Object.entries(stats1).map(([name, count]) => ({
      name,
      value: count,
    }))
    statisticsArray.forEach((info) => {
      let chartcolor =
        Colors.find((item) => info.name === item.TreeNodeStateString)?.TreeNodeStateColor ||
        ''
      riskData.push({
        value: info.value,
        name: info.name,
        itemStyle: {
          normal: {
            borderWidth: 5,
            shadowBlur: 8,
            borderColor: chartcolor,
            shadowColor: chartcolor,
          },
        },
      })
    })
    // let maxlength = 0; 动态寻找最高值
    // Site(props.nodeInfo,[]).forEach(node=>{
    //   let alarm = TreeMenuRouteStore.getalarmList.filter(item => item.siteId === node.TreeNodeID).length;
    //   if(maxlength < alarm)maxlength = alarm;
    // })
    data.push([0, 0, 0, 0, 0, '2', 'min', 0]) //增加高度的最低与最高参考值保证其他数据正常显示.
    // data.push([0,0,10,0,0,'1','max',0],[0,0,0,0,0,'2','min',0])
    return { data, riskData }
  } catch (err) {
    console.error('Coordinate Error', err)
  }
}
function Site(TreeNode, data) {
  if (
    TreeNode.children?.length > 0 &&
    TreeNode.children[0].TreeNodeTypeString === '站'
  ) {
    for (let i = 0; i < TreeNode.children.length; i++) {
      if (
        (TreeNode.children[i].TreeNodeDisplayTypeData.CenterPoint[0] != null ||
          TreeNode.children[i].TreeNodeDisplayTypeData.CenterPoint[1] != null) &&
        (TreeNode.children[i].TreeNodeDisplayTypeData.CenterPoint[0] != 0 ||
          TreeNode.children[i].TreeNodeDisplayTypeData.CenterPoint[1] != 0)
      ) {
        data.push(TreeNode.children[i])
        // if (!economize.value && TreeNode.children[i].TreeNodeDisplayTypeData.StatinMap != cityname.value)continue;

        // 查找指定节点下告警量信息
        // getTreeNodeQuantityAlarmInfos(
        //     TreeNode.children[i].GroupID,
        //     TreeNode.children[i].TreeNodeID,
        // ).then((res) => {
        // }).catch((err)=>{
        //   console.log("err",err)
        // });
      }
    }
  } else {
    for (let i = 0; i < TreeNode.children.length; i++) {
      Site(TreeNode.children[i], data)
    }
  }
  return data
}

function backNode() {
  economize.value = true
  mapTitle.value = props.nodeInfo.TreeNodeName
  TreeMenuRouteStore.setCoordinateNode(props.nodeInfo)
  setOptions(props.nodeInfo.TreeNodeDisplayTypeData.FileName, props.nodeInfo)
  // console.log("点击返回",TreeMenuRouteStore.getCoordinateNode)
}

function toBig() {
  roamMap(1)
}
function toSmall() {
  roamMap(2)
}
function toReset() {
  roamMap(0)
}
function roamMap(flag) {
  const currentZoom = mapChart._model.option.geo3D[0].viewControl.distance
  let increaseAmplitude = 0 // 点击按钮每次 放大/缩小 比例   默认倍数
  if (flag == 0) {
    mapChart.setOption({
      geo3D: {
        viewControl: {
          distance: mapscale.distance,
          alpha: 35,
          beta: 0,
          center: [mapscale.sizeWidth, mapscale.sizeHeight, mapscale.sizeDeep],
        },
      },
      series: {
        viewControl: {
          distance: mapscale.distance,
          alpha: 35,
          beta: 0,
          center: [mapscale.sizeWidth, mapscale.sizeHeight, mapscale.sizeDeep],
        },
      },
    })
  } else {
    if (flag == 1) {
      //放大
      increaseAmplitude = 0.8
    } else if (flag == 2) {
      //缩小
      increaseAmplitude = 1.2
    }
    mapChart.setOption({
      geo3D: {
        viewControl: {
          distance: currentZoom * increaseAmplitude || mapscale.distance,
        },
      },
      series: {
        viewControl: {
          distance: currentZoom * increaseAmplitude || mapscale.distance,
        },
      },
    })
  }
}

function startClock() {
  mapTitle.value = props.nodeInfo.TreeNodeName
  clock()
  setInterval(clock, 1000)
}

function clock() {
  var monthNames = [
    '01月',
    '02月',
    '03月',
    '04月',
    '05月',
    '06月',
    '07月',
    '08月',
    '09月',
    '10月',
    '11月',
    '12月',
  ]
  var dayNames = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']

  var today = new Date()

  itemDate.value =
    today.getFullYear() +
    '年' +
    monthNames[today.getMonth()] +
    today.getDate() +
    '日 ' +
    dayNames[today.getDay()]

  var h = today.getHours() as any
  var m = today.getMinutes() as any
  var s = today.getSeconds() as any
  var day = h < 11 ? 'AM' : 'PM'

  h = h < 10 ? '0' + h : h
  m = m < 10 ? '0' + m : m
  s = s < 10 ? '0' + s : s

  itemTime.value = h + ' : ' + m + ' : ' + s
}

function moduleobserve() {
  const targetElement = EchartRef.value
  resizeObserver = new ResizeObserver((entries) => {
    for (let entry of entries) {
      const { width, height } = entry.contentRect
      // 根据元素的新尺寸执行操作
      mapChart.resize({ width })
    }
  })
  // 开始观察目标元素
  resizeObserver.observe(targetElement)
}

async function calculateAlarmCount(){
  let param = {
    GroupID: props.nodeInfo.GroupID,
    DataSetID: props.nodeInfo.DataSetID,
    // 下面三个id TreeNodeID 权重最高，StationID次之，AreaID最低。如果传入了AreaID或StationID，必须将TreeNodeID置空，反之不用，但是最好也清空，避免歧义
    TreeNodeID: null as Nullable<string>,
    // AreaID: props.nodeInfo.TreeNodeID as Nullable<string>,
    AreaID: props.nodeInfo.TreeNodeID === '0000' ? "" : props.nodeInfo.TreeNodeID as Nullable<string>,
    StationID: null as Nullable<string>,
    Name: null as Nullable<string>,
    StartTime: null as Nullable<string>,
    EndTime: null as Nullable<string>,
    DeviceTypes: [],
    QuantityState: null as Nullable<string>,
    IncludeAck: false,
  }
  try{
    const result = await getQuantityAlarmInfos({ ...param, TreeNodeID: null, IncludeAck: true })
    const resultMap = {};

    // 遍历result数组
    result.result.forEach(item => {
      item.TreeNodeBaseInfos.forEach(node => {
        // 找到TreeNodeType为ntStation的节点
        if (node.TreeNodeType === 'ntStation') {
          const treeNodeID = node.TreeNodeID;

          // 如果TreeNodeID已经存在，则将新的QuantityInfos追加到已有数组中
          if (resultMap[treeNodeID]) {
            resultMap[treeNodeID].push(...item.QuantityInfos);
          } else {
            // 如果TreeNodeID不存在，则直接存储
            resultMap[treeNodeID] = [...item.QuantityInfos];
          }
        }
      });
    });
    return resultMap
  }catch(err){
    console.error('calculateAlarmCount error', err)
    return {}
  }
}
</script>

<template>
  <div class="siteCount">
    <div class="control-bar">
      <button @click="$emit('changeViewMode', '2dMap')" v-if="isUse2DMap">
        <a-tooltip title="切换平面图">
          <img src="@/assets/icons/switch2d.svg">
        </a-tooltip>
      </button>
      <button @click="$emit('changeViewMode', 'list')">
        <a-tooltip title="切换列表">
          <img src="@/assets/icons/switch2list.svg">
        </a-tooltip>
      </button>
      <button @click="toBig">
        <a-tooltip title="放大">
          <img src="@/assets/icons/放大.svg">
        </a-tooltip>
      </button>
      <button @click="toSmall">
        <a-tooltip title="缩小">
          <img src="@/assets/icons/缩小.svg">
        </a-tooltip>
      </button>
      <button @click="toReset">
        <a-tooltip title="复原">
          <img src="@/assets/icons/复原.svg">
        </a-tooltip>
      </button>
      <button @click="backNode" v-if="!economize">
        <a-tooltip title="返回">
          <img src="@/assets/icons/回退.svg">
        </a-tooltip>
      </button>
    </div>
    <div id="trendsDate">
      <a-collapse v-model:activeKey="activeKey" class="mapCollapse">
        <a-collapse-panel key="1" :header="mapTitle" class="mapTitlePanel">
          <div class="clock">
            <div id="Date">{{ itemDate }}</div>
            <div id="Time">{{ itemTime }}</div>
          </div>
        </a-collapse-panel>
      </a-collapse>
    </div>
    <div id="Echartmap" ref="EchartRef" class="no-drag"></div>
  </div>
</template>

<style scoped>
.siteCount {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background-image: url('../../../../../assets/gif/map.gif');
}

#Echartmap {
  width: 99%;
  height: 99%;
  display: flex;
  flex-direction: column;
}

#trendsDate {
  position: fixed;
  top: 1%;
  left: 1%;
  width: 220px;
  /* 半透明白色背景 */
  display: flex;
  z-index: 100;
  justify-content: space-around;
  /* 按钮间隔均匀分布 */
  justify-content: center;
  /* 水平居中 */
}

:deep(.mapCollapse) {
  border: none;
  width: 220px;
  background-color: rgba(255, 255, 255, 0.04);
}

:deep(.mapCollapse .ant-collapse-content) {
  border: none;
  background: rgba(255, 255, 255, 0.1) !important;
}

:deep(.mapTitlePanel) {
  border: none;
}

:deep(.mapTitlePanel .ant-collapse-header) {
  color: #fff !important;
  height: 30px;
  align-items: center;
  text-align: center;
  background: linear-gradient(to top, #409eff, #0a264d);
}

:deep(.mapTitlePanel .ant-collapse-arrow) {
  color: #fff;
}

#Date {
  font-size: 16px !important;
  text-align: center;
}

#Time {
  font-size: 35px;
  text-align: center;
}

.clock {
  color: white;
}
</style>

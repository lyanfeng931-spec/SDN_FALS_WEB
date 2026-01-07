<template>
  <div class="siteCount" :style="Style">
    <div class="Echartitle">
      <span></span>
      <span>电压电流极值</span>
      <span></span>
    </div>
    <div ref="EchartRef" class="chart"></div>
  </div>
</template>
<script lang="ts">
import { defineComponent, ref, onMounted, watch, onBeforeUnmount, nextTick } from 'vue'
import { MoreOutlined } from '@ant-design/icons-vue'
import * as echarts from 'echarts'
// import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'
import 'echarts-liquidfill'
import {isEqual} from 'es-toolkit'
import { ErrorHandle } from '@/common/common'
import { getTwentyFourExtremeValues } from '@/api/sys/graphtree'

export default defineComponent({
  components: { MoreOutlined } as any,
  props: ['width', 'height', 'nodeInfo', 'Qinfo'],
  setup(props) {
    let newQIDV = [] as any
    let OldQIDV = [] as any
    let timer = null as any
    let dataArr = [[], [], [], []] as any
    let recordShisz = [0, 0, 0, 0] as any
    let recordName = [
      {
        value: '',
        tooltip: {
          formatter: '',
        },
      },
      {
        value: '',
        tooltip: {
          formatter: '',
        },
      },
      {
        value: '',
        tooltip: {
          formatter: '',
        },
      },
      {
        value: '',
        tooltip: {
          formatter: '',
        },
      },
    ]
    // const TreeMenuRouteStore = getTreeMenuRouteStore()
    const checked1 = ref(true)
    const checked2 = ref(false)
    const EchartRef = ref(null) as any
    //接收容器宽高
    const Width = ref('100%') as any
    const Height = ref('100%') as any
    const Style = ref() as any
    let seriesVoltageLevel = [] as any
    let resizeObserver = null as any
    let chart = null as any
    onMounted(() => {
      nextTick(() => {
        Style.value = `width:${Width.value};height:${Height.value}`
        chart = echarts.init(EchartRef.value)
        InitStaionEchart()
      })
      window.addEventListener('resize', resizeChart)
      resizeObserver = new ResizeObserver((entries) => {
        // const { width } = entries[0].contentRect
        //let chart= echarts.init(EchartRef.value);
        // const prevWidth = chart.getWidth()
        //if (prevWidth !== width) {
        chart && chart.resize()
        //}
      })
      resizeObserver.observe(EchartRef.value)
    })
    onBeforeUnmount(() => {
      resizeObserver.disconnect()
      window.removeEventListener('resize', resizeChart)
      clearInterval(timer)
      if (chart) {
        chart.clear() // 销毁 ECharts 实例
      }
    })
    function resizeChart() {
      //let chart= echarts.init(EchartRef.value);
      if (chart) {
        chart.resize()
      }
    }
    watch(
      () => [props.width, props.height],
      ([newWidth, newHeight]) => {
        if (newWidth != undefined && newHeight != undefined) {
          Width.value = newWidth.indexOf('%') !== -1 ? newWidth : `${newWidth}px`
          Height.value = newHeight.indexOf('%') !== -1 ? newHeight : `${newHeight}px`
          Style.value = `width:${Width.value};height:${Height.value}`
        }
      },
      { immediate: true }
    )
    watch(
      () => props.Qinfo,
      (data) => {
        if (data) {
          let indexV = 0
          let indexA = 1
          newQIDV = ['0', '0', '0', '0']
          recordShisz = [0, 0, 0, 0]
          for (let i = 0; i < data.length; i++) {
            if (
              (data[i].NodesName === '整流屏 直流输出电压' ||
                data[i].NodesName === '母线电压' ||
                MatchRegExp('直流', '电压', 0, data[i].NodesName)) &&
              data[i].NodeType == '遥测' &&
              data[i].QuantityValid
            ) {
              if (indexV <= 2) {
                newQIDV[indexV] = data[i].NodesID
                recordShisz[indexV] = data[i].NodesValue
                recordName[indexV].tooltip.formatter = data[i].QuantityLocationDescription + data[i].QuantityName
                indexV = indexV + 2
              }
            } else if (
              (data[i].NodesName === '整流屏 总负载电流' ||
                data[i].NodesName === '整流屏 负载电流' ||
                MatchRegExp('负载', '电流', 0, data[i].NodesName)) &&
              data[i].NodeType == '遥测' &&
              data[i].QuantityValid
            ) {
              if (indexA <= 3) {
                newQIDV[indexA] = data[i].NodesID
                recordShisz[indexA] = data[i].NodesValue
                recordName[indexA].tooltip.formatter = data[i].QuantityLocationDescription + data[i].QuantityName
                indexA = indexA + 2
              }
            }
            if (i === data.length - 1) {
              HandleQIDV()
            }
          }
        }
      },
      { deep: true }
    )
    function MatchRegExp(A, B, num, NodesName) {
      const romanNum = RomanNumerals(num)
      let regex = new RegExp(`(?=.*${A})(?=.*${B})`)
      if (num > 0) {
        regex = new RegExp(`(?=.*${A})(?=.*${B}).*(?:0?${num}|${romanNum})(?!\\w)`)
      }
      // const regex = new RegExp(`^(?=.*${A})(?=.*${B}).*(?:0?[${num}]|${romanNum})(?=\\W|$).*$`);
      return regex.test(NodesName) ? true : false
    }
    function RomanNumerals(num) {
      const roman = ['Ⅰ', 'Ⅱ']
      return num >= 1 && num <= 2 ? roman[num - 1] : ''
    }
    function HandleQIDV() {
      if (OldQIDV.length === 0) {
        OldQIDV = newQIDV
        GetTwentyFourExtremeValues()
      } else {
        if (!isEqual(OldQIDV, newQIDV)) {
          //量ID发生变化 再次重新请求
          OldQIDV = newQIDV
          GetTwentyFourExtremeValues()
        } else {
          //更新图表的实时值
          InitStaionEchart()
        }
      }
    }
    async function GetTwentyFourExtremeValues() {
      if (timer) {
        clearInterval(timer)
      }
      if (OldQIDV.length === 0) return
      let list = {
        QuantityIDs: OldQIDV,
      }
      try {
        dataArr = [[], [], [], []]
        let res = await getTwentyFourExtremeValues(list)
        if (res.result.length > 0) {
          let result = res.result
          for (let i = 0; i < result.length; i++) {
            if (OldQIDV[i] !== '0') {
              dataArr[i].push(result[i].ExtremeMaxValue, result[i].ExtremeMinValue, recordShisz[i])
            }
            if (i === result.length - 1) {
              InitStaionEchart()
            }
          }
        }
      } catch (err) {
        OldQIDV.length = []
        ErrorHandle(err, '')
      }

      timer = setInterval(() => {
        GetTwentyFourExtremeValues()
      }, 24 * 60 * 60 * 1000)
    }
    function handleMenuClick(event) {
      const { key } = event
      if (key == '1') {
        checked1.value = true
        checked2.value = false
        InitStaionEchart()
      } else if (key == '2') {
        //按照电压等级
        checked1.value = false
        checked2.value = true
      }
    }
    async function InitStaionEchart() {
      let stationChart = echarts.init(EchartRef.value)
      let option = {} as any
      seriesVoltageLevel = []
      option = InitOption(seriesVoltageLevel)
      stationChart.setOption(option, true, false)
    }
    function InitOption(SeriesData) {
      let timeline = {
        //loop: false,
        axisType: 'category',
        show: true,
        left: 'center',
        bottom: '3%',
        width: '70%',
        autoPlay: true,
        playInterval: 3000,
        data: recordName,
        controlPosition: 'none',
        lineStyle: {
          color: '#fff',
        },
        label: {
          color: '#fff',
          fontSize: 12,
          rotate: 10,
        },
        itemStyle: {
          symbolSize: 18,
          borderWidth: 0,
          color: '#fff', // 默认圆点颜色
        },
        checkpointStyle: {
          color: '#409eff',
          symbolSize: 18,
          borderWidth: 3,
        },
      }
      return {
        animation: false,
        baseOption: {
          timeline: timeline,
          grid: {
            bottom: '25%',
            left: '-5%',
            width: '100%',
            height: '60%',
            containLabel: true,
          },
          xAxis: [
            {
              type: 'category',
              axisLine: {
                show: false,
              },
              axisTick: {
                show: false,
              },
            },
          ],
          yAxis: {
            type: 'value',
            show: false,
          },
          series: [
            {
              type: 'bar',
              barWidth: 15,
              itemStyle: {
                borderRadius: [3, 3, 3, 3], // 设置柱子的圆角

                color: function (params) {
                  if (params.dataIndex === 0) {
                    return 'rgba(255, 97, 99,0.9)'
                  } else if (params.dataIndex === 1) {
                    return 'rgba(248, 222, 126,0.9)'
                  } else {
                    return 'rgba(127, 255, 0,0.9)'
                  }
                },
              },
            },
          ],
          tooltip: {},
        },
        //变量则写在options中
        options: [
          {
            title: {
              text: recordName[0].tooltip.formatter,
              bottom: 0,
              left: 'center',
              textStyle: { color: '#fff', fontSize: 12 },
            },
            xAxis: [
              {
                data: ['最大值1', '最小值', '实时值'],
                axisLabel: {
                  color: '#fff',
                },
              },
            ],
            series: [
              {
                label: {
                  show: true,
                  fontSize: 12,
                  color: '#fff',
                  position: 'top',
                  formatter: '{c} V', // 格式化值并添加单位
                },
                //data: [54.6, 53.4, 53.5],
                data: dataArr[0],
              },
            ],
          },
          {
            title: {
              text: recordName[1].tooltip.formatter,
              bottom: 0,
              left: 'center',
              textStyle: { color: '#fff', fontSize: 12 },
            },
            xAxis: [
              {
                data: ['最大值', '最小值', '实时值'],
                axisLabel: {
                  color: '#fff',
                },
              },
            ],
            series: [
              {
                label: {
                  show: true,
                  fontSize: 12,
                  color: '#fff',
                  position: 'top',
                  formatter: '{c} A', // 格式化值并添加单位
                },
                // data: [101.1, 0, 99.6]
                data: dataArr[1],
              },
            ],
          },
          {
            title: {
              text: recordName[2].tooltip.formatter,
              bottom: 0,
              left: 'center',
              textStyle: { color: '#fff', fontSize: 12 },
            },
            xAxis: [
              {
                data: ['最大值', '最小值', '实时值'],
                axisLabel: {
                  color: '#fff',
                },
              },
            ],
            series: [
              {
                label: {
                  show: true,
                  fontSize: 12,
                  color: '#fff',
                  position: 'top',
                  formatter: '{c} V', // 格式化值并添加单位
                },
                //data: [54.6, 53.4, 53.5],
                data: dataArr[2],
              },
            ],
          },
          {
            title: {
              text: recordName[3].tooltip.formatter,
              bottom: 0,
              left: 'center',
              textStyle: { color: '#fff', fontSize: 12 },
            },
            xAxis: [
              {
                data: ['最大值', '最小值', '实时值'],
                axisLabel: {
                  color: '#fff',
                },
              },
            ],
            series: [
              {
                label: {
                  show: true,
                  fontSize: 12,
                  color: '#fff',
                  position: 'top',
                  formatter: '{c} A', // 格式化值并添加单位
                },
                // data: [101.1, 0, 99.6]
                data: dataArr[3],
              },
            ],
          },
        ],
      }
    }
    return {
      Style,
      EchartRef,
      checked1,
      checked2,
      handleMenuClick,
    }
  },
})
</script>
<style scoped>
.siteCount {
  display: flex;
  flex-direction: column;
}
.Echartitle {
  /* width: 15vw;
    height: 2vh; */
  width: 100%;
  height: 21px;
  display: flex;
  justify-content: space-between;
  /* 水平居中 */
  align-items: center;
  /* 垂直居中 */
  border-radius: 3px;
  color: #fff;
  font-size: 16px;
  font-weight: bold;

  background: linear-gradient(to right, #409eff, #0a264d);
  transition: background-color 0.5s ease;
  /* 背景色过渡效果 */
}
.Echartitle:hover {
  background: linear-gradient(to left, #409eff, #0a264d);
}
.chart {
  width: 100%;
  /* height: 90%; */
  height: calc(100% - 21px);
  /* width: 15vw;
    height: 22vh; 
    display: flex;
    justify-content: center;
    /* 水平居中 */
  align-items: center;
  /* 垂直居中 */
  border-radius: 5px;
  background-color: rgba(255, 255, 255, 0.05);
}
:deep(.dropdownButton .ant-btn) {
  border: none;
  background-color: transparent;
}
:deep(.custom-menu-item) {
  color: #fff !important;
  background-color: #0a264c !important;
}
:deep(.ant-checkbox-wrapper-disabled .ant-checkbox-inner) {
  background-color: #0960bd;
  border-color: #0960bd;
}
:deep(.ant-checkbox-wrapper-disabled .ant-checkbox-checked .ant-checkbox-inner::after) {
  border-color: white !important; /* 覆盖对钩的颜色 */
}
</style>

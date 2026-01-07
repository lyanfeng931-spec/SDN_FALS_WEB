<template>
  <div class="Title" :style="Style">
    <div class="Echartitle">
      <span></span>
      <span>工作状态</span>
      <span></span>
    </div>
    <div ref="EchartRef" class="chart"></div>
  </div>
</template>
<script lang="ts">
import { BatteryWorkState } from '@/common/common'
import * as echarts from 'echarts'
import { defineComponent, ref, onMounted, watch, onBeforeUnmount, nextTick } from 'vue'
export default defineComponent({
  props: ['width', 'height', 'nodeInfo', 'group', 'QINFO'],
  setup(props) {
    let workState =  [0,0,0,0,0,0, 0]
    let resizeObserver = null as any
    let CurrentNodeInfo = '' as any
    const EchartRef = ref(null) as any
    //接收容器宽高
    const Width = ref('100%') as any
    const Height = ref('100%') as any
    const Style = ref() as any
    let Chart = null as any
    onMounted(() => {
      nextTick(() => {
        Chart = echarts.init(EchartRef.value)
        Style.value = `width:${Width.value};height:${Height.value}`
        CurrentNodeInfo = props.nodeInfo
        InitChart()
      })
      window.addEventListener('resize', resizeChart)
      resizeObserver = new ResizeObserver((entries) => {
        const { width } = entries[0].contentRect
        //let chart= echarts.init(EchartRef.value);
        const prevWidth = Chart.getWidth()
        //if (prevWidth !== width) {
        Chart.resize()
        //}
      })
      resizeObserver.observe(EchartRef.value)
    })
    onBeforeUnmount(() => {
      resizeObserver.disconnect()
      window.removeEventListener('resize', resizeChart)
      //let chart= echarts.init(EchartRef.value);
      Chart.clear()
    })
    function resizeChart() {
      //let chart= echarts.init(EchartRef.value);
      if (Chart) {
        Chart.resize()
      }
    }
    watch(
      () => props.QINFO,
      (data) => {
        if (data.length > 0) {
          workState =  [0,0,0,0,0,0, 0]
          for (const item of props.QINFO) {
            if (item.NodesName.indexOf('核容系统工作状态') !== -1 && item.NodeType === '遥测') {
              if (item.QuantityValid) {
                workState = BatteryWorkState(item.QuantityValue)
              } else {
                workState = BatteryWorkState(100)
              }
              break // 退出循环
            }
          }
          InitChart()
        }
      },
      { deep: true }
    )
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
    function InitChart() {
      //let Chart = echarts.init(EchartRef.value)
      let option = InitOption()
      Chart.setOption(option)
    }
    function InitOption() {
      return {
        animation: false,
        radar: [
          {
            indicator: [
              {
                text: '在线浮充',
                max: 100,
              },
              {
                text: '预充',
                max: 100,
              },
              {
                text: '核容放电',
                max: 100,
              },
              {
                text: '停电放电',
                max: 100,
              },
              {
                text: 'KD测试',
                max: 100,
              },
              {
                text: '停电保护',
                max: 100,
              },
              {
                text: '核容暂停',
                max: 100
              },
              {
                  text: '内阻测试',
                  max: 100
              }
            ],
            textStyle: {
              color: 'red',
            },
            center: ['50%', '50%'],
            radius: '70%',
            startAngle: 90,
            splitNumber: 3,
            orient: 'horizontal', // 图例列表的布局朝向,默认'horizontal'为横向,'vertical'为纵向.

            name: {
              formatter: '{value}',
              textStyle: {
                fontSize: 14, //外圈标签字体大小
                color: '#fff', //外圈标签字体颜色
              },
            },
            splitArea: {
              // 坐标轴在 grid 区域中的分隔区域，默认不显示。
              show: true,
              areaStyle: {
                // 分隔区域的样式设置。
                color: ['#141c42', '#141c42'], // 分隔区域颜色。分隔区域会按数组中颜色的顺序依次循环设置颜色。默认是一个深浅的间隔色。
              },
            },

            axisLine: {
              //指向外圈文本的分隔线样式
              lineStyle: {
                color: '#153269',
              },
            },
            splitLine: {
              lineStyle: {
                color: '#113865', // 分隔线颜色
                width: 1, // 分隔线线宽
              },
            },
          },
        ],
        series: [
          {
            name: '雷达图',
            type: 'radar',
            itemStyle: {
              emphasis: {
                lineStyle: {
                  width: 4,
                },
              },
            },
            data: [
              {
                name: 'background',
                value: [100, 100, 100, 100, 100, 100, 100, 100],
                areaStyle: {
                  normal: {
                    // 单项区域填充样式
                    color: {
                      type: 'linear',
                      x: 0, //右
                      y: 0, //下
                      x2: 1, //左
                      y2: 1, //上
                      colorStops: [
                        {
                          offset: 0,
                          color: '#00c2ff',
                        },
                        {
                          offset: 0.5,
                          color: 'rgba(0,0,0,0)',
                        },
                        {
                          offset: 1,
                          color: '#00c2ff',
                        },
                      ],
                      globalCoord: false,
                    },
                    opacity: 1, // 区域透明度
                  },
                },
                symbolSize: 2.5, // 单个数据标记的大小，可以设置成诸如 10 这样单一的数字，也可以用数组分开表示宽和高，例如 [20, 10] 表示标记宽为20，高为10。
                label: {
                  // 单个拐点文本的样式设置
                  normal: {
                    show: true, // 单个拐点文本的样式设置。[ default: false ]
                    position: 'top', // 标签的位置。[ default: top ]
                    distance: 2, // 距离图形元素的距离。当 position 为字符描述值（如 'top'、'insideRight'）时候有效。[ default: 5 ]
                    color: '#6692e2', // 文字的颜色。如果设置为 'auto'，则为视觉映射得到的颜色，如系列色。[ default: "#fff" ]
                    fontSize: 14, // 文字的字体大小
                    formatter: function (params) {
                      return ''
                    },
                  },
                },
                itemStyle: {
                  normal: {
                    //图形悬浮效果
                    borderColor: '#00c2ff',
                    borderWidth: 2.5,
                  },
                },
              },
              {
                name: 'state',
                value: workState,
                symbolSize: 2.5,
                itemStyle: {
                  normal: {
                    borderColor: '#f9cf67',
                    borderWidth: 2.5,
                  },
                },
                areaStyle: {
                  normal: {
                    // 单项区域填充样式
                    color: {
                      type: 'linear',
                      x: 0, //右
                      y: 0, //下
                      x2: 1, //左
                      y2: 1, //上
                      colorStops: [
                        {
                          offset: 0,
                          color: '#f9cf67',
                        },
                        {
                          offset: 0.5,
                          color: 'rgba(0,0,0,0)',
                        },
                        {
                          offset: 1,
                          color: '#f9cf67',
                        },
                      ],
                      globalCoord: false,
                    },
                    opacity: 1, // 区域透明度
                  },
                },
                // lineStyle: {
                //     normal: {
                //         opacity: 0.5// 图形透明度
                //     }
                // }
              },
            ],
          },
        ],
      }
    }

    return {
      Style,
      EchartRef,
    }
  },
})
</script>
<style scoped>
.Title {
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

  background: linear-gradient(to bottom, #0a264d, #409eff);
  transition: background-color 0.5s ease;
  /* 背景色过渡效果 */
}
.Echartitle:hover {
  background: linear-gradient(to top, #0a264d, #40aeff);
}
.chart {
  width: 100%;
  height: calc(100% - 21px);

  align-items: center;
  /* 垂直居中 */
  border-radius: 5px;
  background-color: rgba(255, 255, 255, 0.05);
}
</style>

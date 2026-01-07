<script lang="ts">
import type { Dayjs } from 'dayjs'
import { Card, message } from 'ant-design-vue'
import dayjs from 'dayjs'
import * as echarts from 'echarts'
import { defineComponent, nextTick, onMounted, reactive, ref, toRefs, watch } from 'vue'
import { ErrorHandle } from '@/common/common'
import { BasicModal, useModalInner } from '@/components/Modal'
import { AmcfgStore } from '@/store/modules/amconfigStore'
import { useAppStore } from '@/store/modules/app'

export default defineComponent({
  components: { BasicModal, Card },
  props: ['StationName', 'Quantityid'],
  setup(props) {
    const appStore = useAppStore()
    let dateType = null as any
    const timeValue = ref() as any
    let minX = null as any
    let maxX = null as any
    let Qname = 0
    let Cday = 0
    const isShow = ref(false)
    const chartCurve = ref()
    let data = []
    let startTime1 = null as any
    let endTime1 = null as any
    let timer: NodeJS.Timer | null = null
    const dateFormat = 'YYYY/MM/DD'
    const timeFormat = 'HH:mm:ss'
    let startDate = ref<Dayjs>()
    // let startTime = ref<Dayjs>(dayjs('00:00:00', timeFormat));
    let startTime = ref<Dayjs>() as any
    let endDate = ref<Dayjs>()
    let endTime = ref<Dayjs>() as any
    let chartline = null as any
    const Radiovalue = ref<number>(1)
    const radioStyle = reactive({
      display: 'flex',
      height: '25px',
      lineHeight: '30px',
    })
    let part2Data = reactive({
      QuantityName: '',
      Ulimit: 0,
      Dlimit: 0,
      Unit: '',
      Standarddta: 0,
      QuantityValue: 0,
    })
    let part3Data = reactive({
      part3Max: 0.0,
      part3Min: 0.0,
      part3Average: 0.0,
    })
    let splitNumberX = 0
    let Ydata = [] as any
    let Xdata = [] as any
    let DataInfos = null as any
    const [register, { closeModal }] = useModalInner()
    const radiaoChange = (e: any) => {
      editTime(e.target.value)
    }
    function editTime(type) {
      switch (type) {
        case 1: // 指定时间
          isShow.value = false
          dateType = 1
          break
        case 2: // 最近一天
          isShow.value = true
          const stime = dayjs().format('YYYY-MM-DD HH:mm:ss')
          timeValue.value = [dayjs().add(-1, 'days'), dayjs(stime)]
          dateType = 2
          Cday = 1
          getHistoryData(timeValue.value[0], timeValue.value[1])
          break
        case 3: // 最近3天
          isShow.value = true
          const stime1 = dayjs().format('YYYY-MM-DD HH:mm:ss')
          timeValue.value = [dayjs().add(-3, 'days'), dayjs(stime1)]
          dateType = 3
          Cday = 3
          getHistoryData(timeValue.value[0], timeValue.value[1])
          break
        case 4: // 最近一周
          isShow.value = true
          const stime2 = dayjs().format('YYYY-MM-DD HH:mm:ss')
          timeValue.value = [dayjs().add(-7, 'days'), dayjs(stime2)]
          dateType = 4
          Cday = 7
          getHistoryData(timeValue.value[0], timeValue.value[1])
          break
        case 5: // 最近一月
          isShow.value = true
          const stime3 = dayjs().format('YYYY-MM-DD HH:mm:ss')
          timeValue.value = [dayjs().add(-31, 'days'), dayjs(stime3)]
          dateType = 5
          Cday = 31
          getHistoryData(timeValue.value[0], timeValue.value[1])
          break
      }
    }
    onMounted(() => {
      const stime = dayjs().format('YYYY-MM-DD 00:00:00')
      const etime = dayjs().format('YYYY-MM-DD HH:mm:ss')
      timeValue.value = [dayjs(stime), dayjs(etime)]
    })
    watch(
      // Quantityid
      () => props.StationName,
      (newData) => {
        isShow.value = false
        // part2Data.QuantityName = newData;
        Radiovalue.value = 1
      },
      { deep: true },
    )
    watch(
      // Quantityid
      () => props.Quantityid,
      (newData) => {
        DataInfos = newData
        isShow.value = false
        Radiovalue.value = 1
        dateType = 1
        getHistoryData(timeValue.value[0], timeValue.value[1])
        part2Data.QuantityName = newData.QuantityName
        part2Data.QuantityValue = newData.QuantityValue
        part2Data.Unit = newData.QuantityUnit
        part2Data.Standarddta = newData.QuantityValue
      },
      { deep: true },
    )
    function exitModal() {
      closeModal()
      clearInterval(timer as any)
    }
    function showChart(data) {
      ISdateChange1 = false
      let XlineStyle = 'black'
      let YlineStyle = 'black'
      if (appStore.getDarkMode == 'dark') {
        XlineStyle = 'white'
        YlineStyle = 'white'
      }
      else if (appStore.getDarkMode == 'light') {
        XlineStyle = 'black'
        YlineStyle = 'black'
      }
      chartline = echarts.init(chartCurve.value)
      let option
      option = {
        tooltip: {
          trigger: 'axis',
          textStyle: {
            fontSize: 16,
            color: 'black',
          },
          axisPointer: { type: 'shadow' },
          formatter(params) {
            let tip
            if (params[0].componentType == 'series') {
              tip = `<center>${params[0].data.name}<center>`
              tip += `<span style='margin-left:-30px'>量值</span><span style='margin-left:40px;'>${params[0].data.value[1]}</span>`
            }
            return tip
          },
        },
        legend: {
          orient: 'vertical',
          textStyle: {
            color: 'black',
            fontSize: '15px',
          },
        },
        xAxis: {
          type: 'time',
          // type: 'category',
          boundaryGap: false,
          min: new Date(minX).getTime(),
          max: new Date(maxX).getTime(),
          axisLine: {
            // show:false,
            lineStyle: {
              color: XlineStyle,
            },
            onZero: false, // 坐标轴与负刻度对齐
          },
          axisTick: { // 去掉轴上的小间隔线
            show: true,
            interval: Math.floor(data.length / 10),
          },
          axisLabel: {
            inside: false,
            formatter(value) {
              function padding(num, length) {
                return (new Array(length).join('0') + num).slice(-length)
              }
              const date = new Date(value)
              const ret
                  = `${padding(date.getMonth() + 1, 2)
                  }-${
                    padding(date.getDate(), 2)
                  }\n${
                    padding(date.getHours(), 2)
                  }:${
                    padding(date.getMinutes(), 2)}`
              return ret
            },
            // rotate: 45,
            fontSize: 10,
            interval: Math.floor(data.length / 10),
          },
          axisPointer: {
            show: true,
            type: 'line',
            label: {
              show: false,
            },
          },
          data: Xdata,
        },
        yAxis: {
          min: Number.parseInt(part3Data.part3Min) - 5,
          max: Number.parseInt(part3Data.part3Max) + 5,
          type: 'value',
          axisTick: {
            show: true,
          },
          // axisLine: {
          //   show: true,
          // },
          axisLine: {
            show: true,
            lineStyle: {
              color: YlineStyle,
            },
          },
          splitLine: {
            show: false,
          },
          data: Ydata,
          scale: true,
        },
        dataZoom: [
          {
            type: 'inside',
          },
        ],
        // visualMap: {
        //   type: 'piecewise',
        //   show: false,
        //   dimension: 1,
        //   // seriesIndex: [0, 1], // 虽然可以指定多个series，但是线的颜色只能设置一条
        //   seriesIndex: [0, 1],
        //   pieces: [
        //     {
        //       gt: part2Data.Ulimit + 0.1, //超过上限显示红色
        //       color: 'red',
        //     },
        //     {
        //       lt: part2Data.Dlimit, //低于下限显示红色
        //       color: 'red',
        //     },
        //   ],
        //   outOfRange: {
        //     // 在选中范围外 的视觉元素，这里设置在正常范围内的图形颜色
        //     color: 'blue',
        //   },
        // },
        series: [
          {
            // name: '量值',
            type: 'line',
            data,
            symbol: 'circle',
            // color: 'blue',
            symbolSize: 4,
            label: 'show',
            smooth: true, // 是否平滑曲线显示
            showSymbol: true, // 是否显示 symbol, 如果 false 则只有在 tooltip hover 的时候显示
            // markLine: {
            //   symbol: 'none',
            //   data: [
            //     {
            //     yAxis: parseFloat(part2Data.QuantityValue),
            //     lineStyle: { type: 'solid', color: 'green',width:0.1},
            //     label: {
            //       formatter: '当前量值' + part2Data.QuantityValue,
            //       color: 'green',
            //       distance: 20,
            //     },
            //     x: '85%',
            //   }
            //   ],
            // },
          },
        ],
      }
      option && chartline.setOption(option)
      chartline.dispatchAction({
        type: 'dataZoom',
        start: 0, // 这里设置成初始状态
        end: 100, // 这里设置成初始状态
      })
      window.addEventListener('resize', () => {
        chartline.resize()
      })
    }
    function getHistoryData(Time1, Time2) {
      Ydata = []; Xdata = []
      let seiesdata = [] as any
      let computedData = [] as any
      const Hisdata = AmcfgStore()
      if (dateType == 1 && ISdateChange1 == true) { // 自定义查询时间
        startTime1 = Time1.format('YYYY-MM-DD HH:mm:ss')
        endTime1 = Time2.format('YYYY-MM-DD HH:mm:ss')
      }
      else {
        if (isShow.value == false) {
          startTime1 = Time1.format('YYYY-MM-DD 00:00:00')
        }
        else {
          startTime1 = Time1.format('YYYY-MM-DD HH:mm:ss')
        }
        endTime1 = Time2.format('YYYY-MM-DD HH:mm:ss')
      }
      minX = startTime1
      maxX = endTime1
      if (Cday > 31) {
        message.error({ content: '历史数据查询失败', key: 1 })
        Xdata.push(startTime1, endTime1)
        Ydata = [
          { name: startTime1, value: null },
          { name: endTime1, value: null },
        ]
        showChart(Ydata)
      }
      else {
        const { CUID, DeviceID, QuantityID } = DataInfos
        let data = {
          CUID,
          DeviceID,
          QuantityID,
          StartTime: `${startTime1}.000`,
          EndTime: `${endTime1}.000`,
        }
        Hisdata.GetHisDataInfos(data)
          .then((res) => {
            if (res.result.length > 0) {
              let HisDataInfos = res.result
              for (let i = 0; i < HisDataInfos.length; i++) {
                const { QuantitySaveTime, QuantityValue } = HisDataInfos[i]
                seiesdata.push(
                  {
                    name: QuantitySaveTime,
                    value: [QuantitySaveTime, Number.parseFloat(QuantityValue)],
                  },
                )
                computedData.push(Number.parseFloat(QuantityValue))
                if (i == HisDataInfos.length - 1) {
                  seiesdata.push(
                    { name: startTime1, value: [startTime1, null] },
                    { name: endTime1, value: [endTime1, null] },
                  )
                  setTimeout(() => {
                    Maxmin(computedData)
                    seiesdata = seiesdata.filter(// 去除重复的时间
                      (d, index, self) => index === self.findIndex(e => e.name === d.name),
                    )
                    seiesdata.sort((a, b) => { // 具体数据根据里面的时间排序
                      const dateA = new Date(a.name).getTime()
                      const dateB = new Date(b.name).getTime()
                      return dateA - dateB
                    })
                    for (let i = 0; i < seiesdata.length; i++) {
                      Xdata.push(seiesdata[i].name)
                    }
                    // 把不在查询时间段的x轴数据
                    Xdata = Xdata.filter((dateStr) => {
                      const dateObj = new Date(dateStr)
                      return dateObj >= new Date(startTime1)
                    })
                    Xdata = Xdata.filter((dateStr) => {
                      const dateObj = new Date(dateStr)
                      return dateObj <= new Date(endTime1)
                    })
                    Xdata.sort((a, b) => { // x轴时间刻度排序
                      return new Date(a) - new Date(b)
                    })
                    Xdata = [...new Set(Xdata)]
                    showChart(seiesdata)
                    message.success({ content: '查询成功', key: '1' })
                  }, 50)
                }
              }
            }
            else { // 显示空的历史曲线
              seiesdata = [
                { name: startTime1, value: [startTime1, null] },
                { name: endTime1, value: [endTime1, null] },
              ]
              Xdata.push(startTime1, endTime1)
              setTimeout(() => {
                showChart(seiesdata)
              }, 500)

              message.success({ content: '当前时间内未查询到相关历史记录', key: '1' })
            }
          })
          .catch((err) => {
            // console.log(err,'历史曲线/EAGLE_DS/getHisQuantityDataInfo');
            ErrorHandle(err)
            Xdata.push(startTime1, endTime1)
            Ydata = [
              { name: startTime1, value: null },
              { name: endTime1, value: null },
            ]
            setTimeout(() => {
              showChart(seiesdata)
            }, 500)
            message.error({ content: '查询失败', key: '1' })
          })
      }
    }
    function ChangeDate(timestamp) {
      const date = new Date(timestamp)
      const year = date.getFullYear() // 获取年份
      const month = date.getMonth() + 1 // 获取月份，注意要加一
      const day = date.getDate() // 获取日期
      const hour = date.getHours() // 获取小时数
      const minute = date.getMinutes() // 获取分钟数
      const second = date.getSeconds() // 获取秒数
      const formattedDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(
        2,
        '0',
      )} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(
        second,
      ).padStart(2, '0')}`
      return formattedDate
    }
    function Maxmin(data) {
      let max = data[0] // 假设第一个元素为最大值
      let min = data[0] // 假设第一个元素为最小值
      for (let i = 1; i < data.length; i++) {
        if (data[i] > max) {
          max = data[i] // 更新最大值
        }
        if (data[i] < min) {
          min = data[i] // 更新最小值
        }
      }
      part3Data.part3Max = max
      part3Data.part3Min = min
      const sum = data.reduce((acc, curr) => acc + curr, 0)
      const average = sum / data.length
      part3Data.part3Average = average.toFixed(2)
    }
    function IntervalDay() {
      let day1 = new Date(timeValue.value[0]).getTime()
      let day2 = new Date(timeValue.value[1]).getTime()
      let day3 = (day2 - day1) / (24 * 60 * 60 * 1000)
      Cday = day3 // 判断时间差是否大于31
      if (day3 > 31) {
        // setTimeout(()=>{
        message.error('查询失败,请先确定时间范围小于等于31天!!!')
        getHistoryData(timeValue.value[0], timeValue.value[1])
        // },1000)
      }
      else {
        getHistoryData(timeValue.value[0], timeValue.value[1])
      }
    }
    function handleShow(visible: boolean) {
      if (visible == true) {
        UpdateTime()
        if (Qname != 0) {
          isShow.value = false
          Radiovalue.value = 1
          // startTime.value = dayjs();
          getHistoryData(timeValue.value[0], timeValue.value[1])
        }
        else {
          Qname++
        }
      }
    }
    function UpdateTime() {
      const stime = dayjs().format('YYYY-MM-DD 00:00:00')
      const etime = dayjs().format('YYYY-MM-DD HH:mm:ss')
      timeValue.value = [dayjs(stime), dayjs(etime)]
    }
    let ISdateChange1 = false
    function DateChange(e) {
      if (e.length > 1) {
        timeValue.value = e
        ISdateChange1 = true
        IntervalDay()
      }
    }
    return {
      DateChange,
      handleShow,
      data,
      startDate,
      register,
      startTime,
      endDate,
      endTime,
      dateFormat,
      timeFormat,
      Radiovalue,
      radioStyle,
      radiaoChange,
      exitModal,
      showChart,
      chartCurve,
      ...toRefs(part3Data),
      ...toRefs(part2Data),
      getHistoryData,
      isShow,
      timeValue,
    }
  },
})
</script>

<template>
  <div ref="historyModal" class="wk_historyModal">
    <BasicModal
      v-bind="$attrs"
      title="历史曲线(高于上限,低于下限的部分显示红色,上下限之间显示蓝色)"
      width="85%"
      :get-container="() => $refs.historyModal"
      :centered="true"
      wrap-class-name="DefaultModal"
      @register="register"
      @visible-change="handleShow"
      @maximize="onMaximize"
    >
      <div class="cfg">
        <div class="part1 DefaultCard">
          <Card title="时间范围" :bordered="true">
            <div class="part11">
              <a-radio-group v-model:value="Radiovalue" @change="radiaoChange">
                <a-radio :style="radioStyle" :value="1">
                  指定时间
                </a-radio>
                <a-radio :style="radioStyle" :value="2">
                  最近一天
                </a-radio>
                <a-radio :style="radioStyle" :value="3">
                  最近三天
                </a-radio>
                <a-radio :style="radioStyle" :value="4">
                  最近一周
                </a-radio>
                <a-radio :style="radioStyle" :value="5">
                  最近一月
                </a-radio>
              </a-radio-group>
            </div>
            <div class="part12">
              <div class="wk_hpart12div1">
                <span>时间选择:</span>
                <a-range-picker
                  :value="timeValue"
                  :show-time="{ format: 'YYYY-MM-DD HH:mm:ss' }"
                  format="YYYY-MM-DD HH:mm:ss"
                  :placeholder="['开始时间', '结束时间']"
                  style="width:350px"
                  :disabled="isShow"
                  @ok="DateChange"
                />
              </div>
            </div>
          </Card>
        </div>
        <div class="part2 DefaultCard">
          <Card title="信息" :bordered="true">
            <div class="wk_hpart2d1">
              <span>量名:</span>
              <a-tooltip :title="QuantityName">
                <a-input v-model:value="QuantityName" class="wk_hpart2d1input" onfocus="this.blur()" />
              </a-tooltip>
            </div>
            <div class="wk_hpart2d2">
              <span>上限:</span> <a-input v-model:value="Ulimit" style="width: 20%" />
              <span style="margin-left: 16px">下限:</span>
              <a-input v-model:value="Dlimit" class="wk_hpart2d2input" />
            </div>
            <div class="wk_hpart2d3">
              <span>单位:</span> <a-input v-model:value="Unit" style="width: 20%" />
              <!-- <span style="margin-left: 16px">当前量值:</span>
              <a-input class="wk_hpart2d3input"  v-model:value="Standarddta" /> -->
            </div>
          </Card>
        </div>
        <div class="part3 DefaultCard">
          <Card title="统计" :bordered="true">
            <div class="wk_hpart3d">
              <span>最大值:</span><a-input v-model:value="part3Max" />
            </div>
            <div class="wk_hpart3d">
              <span>最小值:</span><a-input v-model:value="part3Min" />
            </div>
            <div class="wk_hpart3d">
              <span>平均值:</span> <a-input v-model:value="part3Average" />
            </div>
          </Card>
        </div>
      </div>
      <div class="chart">
        <div id="chartline" ref="chartCurve" style="height: 100%" />
      </div>
      <template #footer>
        <a-button type="primary" @click="exitModal">
          确定
        </a-button>
        <!-- <a-button type="primary" danger @click="exitModal">取消</a-button>  -->
      </template>
    </BasicModal>
  </div>
</template>

<style scoped>

</style>

<script lang="ts">
import type { Dayjs } from 'dayjs'
import { message } from 'ant-design-vue'
import dayjs from 'dayjs'
import * as echarts from 'echarts'
import { defineComponent, nextTick, onMounted, reactive, ref, toRefs, watch } from 'vue'
import { DelMilliseconds, ErrorHandle } from '@/common/common'
import { BasicModal, useModalInner } from '@/components/Modal'
import { AmcfgStore } from '@/store/modules/amconfigStore'
import { useAppStore } from '@/store/modules/app'
import { EpolicyStore } from '@/store/modules/EpolicycfgStore'

export default defineComponent({
  components: { BasicModal },
  props: ['HStationName', 'HQuantityid'],
  setup(props) {
    const checkedEndTime = ref(true)
    const Hisdata = AmcfgStore()
    let resizeObserver = null as any
    let minX = null as any
    let maxX = null as any
    let minY = null as any
    let maxY = null as any
    const timeValue = ref() as any
    const appStore = useAppStore()
    const Htitle = ref('历史曲线')
    let DataInfos = null as any
    let dateType = null as any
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
    let startTime = ref<Dayjs>()
    let endDate = ref<Dayjs>()
    let endTime = ref<Dayjs>()
    let chartline = null as any
    const Radiovalue = ref<number>(1)
    const radioStyle = reactive({
      display: 'flex',
      height: '25px',
      lineHeight: '30px',
    })
    let part2Data = reactive({
      QuantityName: '',
      UpValue: 0,
      UpReconverValue: 0,
      Up2Value: 0,
      Up2ReconverValue: 0,
      LowValue: 0,
      LowReconverValue: 0,
      Low2Value: 0,
      Low2ReconverValue: 0,
      QuantityUnit: '',
      QuantityValue: 0,
      QuantityValueTime: '',
    })
    let part3Data = reactive({
      part3Max: 0.0,
      part3Min: 0.0,
      part3Average: 0.0,
    })
    let Ydata = [] as any
    let Xdata = [] as any
    const [register, { closeModal }] = useModalInner()
    const radiaoChange = (e: any) => {
      editTime(e)
      // editTime(e.target.value);
    }
    function radiaoClick() {
      checkedEndTime.value = !checkedEndTime.value
    }
    function editTime(type) {
      switch (type) {
        case 1: // 指定时间
          isShow.value = false// 控制时间选择器是否可选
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
    function exitModal() {
      closeModal()
      clearInterval(timer as any)
    }
    function showChart(data) {
      let XlineStyle = 'black'
      let YlineStyle = 'black'
      if (appStore.getDarkMode == 'dark') {
        XlineStyle = 'white'
        YlineStyle = 'white'
      } else if (appStore.getDarkMode == 'light') {
        XlineStyle = 'black'
        YlineStyle = 'black'
      }
      chartline = echarts.init(chartCurve.value)
      let option
      option = {
        tooltip: {
          trigger: 'axis', // item
          textStyle: {
            fontSize: 16,
            color: 'black',
          },
          // formatter: function (params) {
          //   let tip;
          //   if (params.componentType == 'series') {
          //     tip = `<center>${params.data.name}<center>`;
          //     tip += `<span style='margin-left:-30px'>量值</span><span style='margin-left:40px'>${params.data.value[1]}</span>`;
          //   }
          //   return tip;
          // },
          formatter(params) {
            // 获取 x 轴的值
            const xValue = params[0].value[0]
            // 获取第一个 y 轴的值
            const y1Value = params[0].value[1]
            if (params[0].value[1] || params[0].value[1] == 0) {
              // 自定义显示格式，你可以根据需要修改
              return `时间:${xValue}<br/>量值: ${y1Value}`
            } else {
              return ''
            }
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
          boundaryGap: false,
          min: new Date(minX).getTime(),
          max: new Date(maxX).getTime(),
          axisLine: {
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
              // 格式化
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
            interval: Math.floor(data.length / 10),
            fontSize: 10,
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
          // min: parseInt(part3Data.part3Min) - 5,
          // max: parseInt(part3Data.part3Max) + 5,
          min: minY,
          max: maxY,
          type: 'value',
          axisTick: {
            show: true,
          },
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
            start: 0,
            end: 100,
          },
        ],
        series: [
          {
            // name: '量值',
            type: 'line',
            data,
            symbol: 'circle',
            color: 'lime',
            symbolSize: 3,
            label: 'show',
            smooth: true, // 是否平滑曲线显示
            showSymbol: true, // 是否显示 symbol, 如果 false 则只有在 tooltip hover 的时候显示
            markLine: {
              silent: true,
              data: [
                {
                  yAxis: part2Data.Up2Value,
                  label: {
                    formatter: `上上限阈值: ${part2Data.Up2Value}`,
                    show: true, // 显示文字
                    color: 'red', // 设置文字颜色
                    position: 'end', // 设置标签位置
                    offset: [40, 0],
                  },
                },
                {
                  yAxis: part2Data.UpValue,
                  label: {
                    formatter: `上限阈值: ${part2Data.UpValue}`,
                    show: true,
                    color: 'red', // 设置文字颜色
                    position: 'start', // 设置标签位置
                    offset: [-40, 0], // 标签向上偏移10像素
                  },
                },
                {
                  yAxis: part2Data.LowValue,
                  label: {
                    formatter: `下限阈值: ${part2Data.LowValue}`,
                    show: true,
                    color: 'red', // 设置文字颜色
                    position: 'start', // 设置标签位置
                    offset: [-40, 20],
                  },
                },
                {
                  yAxis: part2Data.Low2Value,
                  label: {
                    formatter: `下下限阈值: ${part2Data.Low2Value}`,
                    show: true,
                    color: 'red', // 设置文字颜色
                    position: 'end', // 设置标签位置
                    offset: [40, 20],
                  },
                },
              ],
              lineStyle: {
                normal: {
                  type: 'solid',
                  color: 'red', // 设置线的颜色
                },
              },
            },
          },
        ],
      }
      option && chartline.setOption(option)
      chartline.resize()
      // window.addEventListener('resize', () => {
      //   chartline.resize();
      // });
    }
    function getHistoryData(Time1, Time2) {
      Ydata = []; Xdata = []
      let computedData = [] as any
      if (dateType == 1 && ISdateChange1 == true) { // 自定义查询时间
        startTime1 = Time1.format('YYYY-MM-DD HH:mm:ss')
        endTime1 = Time2.format('YYYY-MM-DD HH:mm:ss')
        ISdateChange1 = false
      } else {
        if (isShow.value == false) {
          startTime1 = Time1.format('YYYY-MM-DD 00:00:00')
        } else {
          startTime1 = Time1.format('YYYY-MM-DD HH:mm:ss')
        }
        endTime1 = Time2.format('YYYY-MM-DD HH:mm:ss')
      }
      minX = startTime1
      maxX = endTime1
      const { CUID, DeviceID, QuantityID } = DataInfos
      let data = {
        CUID,
        DeviceID,
        QuantityID,
        StartTime: `${startTime1}.000`,
        EndTime: `${endTime1}.000`,
        UseEndTime: checkedEndTime.value,
      }
      message.loading({ content: '数据查询中', key: '1' })
      const isEPolicy = props.HQuantityid[0].QuantityID.startsWith('EPOLICY_')
      const method = isEPolicy ? epolicyStore.GetHisDataInfos : Hisdata.GetHisDataInfos
      method(data).then((result) => {
        if (result.result.length > 0) {
          message.success({ content: '查询成功', key: '1' })
          let HisDataInfos = result.result
          let LastTime = ''
          for (let i = 0; i < HisDataInfos.length; i++) {
            const { QuantityValueTime, QuantityValue } = HisDataInfos[i]
            if (i === 0) {
              LastTime = DelMilliseconds(QuantityValueTime)
            }
            if (i > 0) {
              let time = getMiddleTime(LastTime, QuantityValueTime)
              LastTime = DelMilliseconds(QuantityValueTime)
              if (time) {
                Ydata.push(
                  {
                    name: time,
                    value: [time, null],
                  },
                )
              }
            }
            Ydata.push(
              {
                name: DelMilliseconds(QuantityValueTime),
                value: [DelMilliseconds(QuantityValueTime), Number.parseFloat(QuantityValue)],
              },
            )

            computedData.push(Number.parseFloat(QuantityValue))
            if (i == HisDataInfos.length - 1) {
              Ydata.push(
                { name: startTime1, value: [startTime1, null] },
                { name: endTime1, value: [endTime1, null] },
              )
              setTimeout(() => {
                Maxmin(computedData)
                Ydata.sort((a, b) => { // 具体数据根据里面的时间排序
                  const dateA = new Date(a.name).getTime()
                  const dateB = new Date(b.name).getTime()
                  return dateA - dateB
                })
                for (let i = 0; i < Ydata.length; i++) {
                  Xdata.push(Ydata[i].name)
                }
                Xdata = Xdata.filter((dateStr) => {
                  const dateObj = new Date(dateStr)
                  return dateObj >= new Date(startTime1)
                })
                Xdata = Xdata.filter((dateStr) => {
                  const dateObj = new Date(dateStr)
                  return dateObj <= new Date(ChangeDate(Time2))
                })
                Xdata.sort((a, b) => { // x轴时间刻度排序
                  return new Date(a) - new Date(b)
                })
                Xdata = [...new Set(Xdata)]
                showChart(Ydata)
              }, 50)
            }
          }
        } else { // 显示空的历史曲线
          Xdata.push(startTime1, endTime1)
          Ydata = [
            { name: startTime1, value: [startTime1, null] },
            { name: endTime1, value: [endTime1, null] },
          ]
          showChart(Ydata)
          message.success({ content: '当前时间内未查询到相关历史记录', key: '1' })
        }
      }).catch((err) => {
        Xdata.push(startTime1, endTime1)
        Ydata = [
          { name: startTime1, value: [startTime1, null] },
          { name: endTime1, value: [endTime1, null] },
        ]
        showChart(Ydata)
        ErrorHandle(err)
      })
    }
    function getMiddleTime(startTime, endTime) {
      // 将时间字符串转换为 Date 对象
      const start = new Date(startTime) as any
      const end = new Date(endTime) as any
      // 计算时间差，单位：毫秒
      const timeDiff = end - start
      // 判断是否超过一小时（3600000 毫秒）
      if (timeDiff > 3600000) {
        // 计算中间时间戳
        const middleTime = new Date(start.getTime() + timeDiff / 2)
        // 获取年月日时分秒的格式（手动格式化）
        const year = middleTime.getFullYear()
        const month = String(middleTime.getMonth() + 1).padStart(2, '0')
        const day = String(middleTime.getDate()).padStart(2, '0')
        const hours = String(middleTime.getHours()).padStart(2, '0')
        const minutes = String(middleTime.getMinutes()).padStart(2, '0')
        const seconds = String(middleTime.getSeconds()).padStart(2, '0')
        const milliseconds = String(middleTime.getMilliseconds()).padStart(3, '0')
        // 返回格式化后的时间字符串，去掉 T 和 Z
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}.${milliseconds}`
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
    function dateChange() {
      IntervalDay()
    }
    function dateChange1() {
      IntervalDay()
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
      if (Math.min(...[part2Data.Up2Value, part2Data.UpValue, part2Data.LowValue, part2Data.Low2Value, part3Data.part3Min]) == 0) {
        minY = -1
      } else {
        minY = Math.min(...[part2Data.Up2Value, part2Data.UpValue, part2Data.LowValue, part2Data.Low2Value, part3Data.part3Min]) || Number.parseInt(part3Data.part3Min) - 5
      }
      if (Math.max(...[part2Data.Up2Value, part2Data.UpValue, part2Data.LowValue, part2Data.Low2Value, part3Data.part3Max]) == 0) {
        maxY = 1
      } else {
        maxY = Math.max(...[part2Data.Up2Value, part2Data.UpValue, part2Data.LowValue, part2Data.Low2Value, part3Data.part3Max]) || Number.parseInt(part3Data.part3Max) + 5
      }
    }
    function IntervalDay() {
      let day1 = new Date(timeValue.value[0]).getTime()
      let day2 = new Date(timeValue.value[1]).getTime()
      let day3 = (day2 - day1) / (24 * 60 * 60 * 1000)
      Cday = day3 // 判断时间差是否大于31
      // if (day3 > 31) {
      //   // setTimeout(()=>{
      //   message.error('查询失败,请先确定时间范围小于等于31天!!!')
      //   getHistoryData(timeValue.value[0], timeValue.value[1])
      //   // },1000)
      // } else {
      getHistoryData(timeValue.value[0], timeValue.value[1])
      // }
    }
    watch(
      () => props.HStationName,
      (newData) => {
        part2Data.QuantityName = newData
        Htitle.value = `${newData}---历史曲线`
      },
      { deep: true },
    )
    const epolicyStore = EpolicyStore()
    function HadleData(newData) {
      if (newData && newData[1] === '实时告警') {
        DataInfos = newData[0]
        Htitle.value = `${props.HStationName}---历史曲线`
        let IDs = {
          QuantityIDs: [newData[0].QuantityID],
        }
        const isEPolicy = newData[0].QuantityID.startsWith('EPOLICY_')
        const method1 = isEPolicy ? epolicyStore.GetQuantityInfosFormIDs : Hisdata.GetQuantityInfosFormIDs
        method1(IDs).then((res) => {
          let result = res.result[0]
          part2Data.UpValue = result.UpValue
          part2Data.UpReconverValue = result.UpReconverValue
          part2Data.Up2ReconverValue = result.Up2ReconverValue
          part2Data.Up2Value = result.Up2Value
          part2Data.LowValue = result.LowValue
          part2Data.LowReconverValue = result.LowReconverValue
          part2Data.Low2Value = result.Low2Value
          part2Data.Low2ReconverValue = result.Low2ReconverValue
          part2Data.QuantityUnit = result.QuantityUnit
          part2Data.QuantityValue = newData[0].QuantityValue // + result.QuantityUnit;
          // minY = Math.min(...[part2Data.Up2Value,part2Data.UpValue,part2Data.LowValue,part2Data.Low2Value,part3Data.part3Min]) || parseInt(part3Data.part3Min) - 5,
          // maxY = Math.max(...[part2Data.Up2Value,part2Data.UpValue,part2Data.LowValue,part2Data.Low2Value,part3Data.part3Max]) || parseInt(part3Data.part3Max) + 5
          getHistoryData(timeValue.value[0], timeValue.value[1])
        })
        const method2 = isEPolicy ? epolicyStore.GetQRealDataInfos : Hisdata.GetRealDataInfo
        method2(IDs).then((res) => {
          let result = res.result[0]
          part2Data.QuantityValue = result.QuantityValue// + result.QuantityUnit;
          part2Data.QuantityValueTime = result.QuantityValueTime
        })
      } else {
        DataInfos = newData[0]
        const { NodesValue, UpValue, UpReconverValue, Up2Value, Up2ReconverValue, LowValue, LowReconverValue, Low2Value, Low2ReconverValue, QuantityUnit, QuantityValue } = DataInfos
        part2Data.UpValue = UpValue
        part2Data.UpReconverValue = UpReconverValue
        part2Data.Up2ReconverValue = Up2ReconverValue
        part2Data.Up2Value = Up2Value
        part2Data.LowValue = LowValue
        part2Data.LowReconverValue = LowReconverValue
        part2Data.Low2Value = Low2Value
        part2Data.Low2ReconverValue = Low2ReconverValue
        part2Data.QuantityUnit = QuantityUnit
        part2Data.QuantityValue = NodesValue // + part2Data.QuantityUnit;
        part2Data.QuantityValueTime = DataInfos.QuantityValueTime
        // minY = Math.min(...[part2Data.Up2Value,part2Data.UpValue,part2Data.LowValue,part2Data.Low2Value,part3Data.part3Min]) || parseInt(part3Data.part3Min) - 5,
        // maxY = Math.max(...[part2Data.Up2Value,part2Data.UpValue,part2Data.LowValue,part2Data.Low2Value,part3Data.part3Max]) || parseInt(part3Data.part3Max) + 5
        getHistoryData(timeValue.value[0], timeValue.value[1])
      }
    }
    const showCurve = ref(false)
    function handleShow(visible: boolean) {
      checkedEndTime.value = true
      isShow.value = false
      Radiovalue.value = 1
      dateType = 1
      UpdateTime()
      showCurve.value = visible
      if (visible) {
        nextTick(() => {
          HadleData(props.HQuantityid)
          let chart = echarts.init(chartCurve.value)
          resizeObserver = new ResizeObserver((entries) => {
            const { width, height } = entries[0].contentRect
            const prevWidth = chart.getWidth()
            chart.resize()
          })
          resizeObserver.observe(chartCurve.value)
        })
      } else {
        exitModal()
        resizeObserver.disconnect()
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
      dateChange,
      dateChange1,
      isShow,
      Htitle,
      timeValue,
      checkedEndTime,
      radiaoClick,
      showCurve,
    }
  },
})
</script>

<template>
  <div class="wk_historyModal">
    <BasicModal
      v-bind="$attrs"
      :title="Htitle"
      width="85%"
      :centered="true"
      wrap-class-name="DefaultModal"
      :can-fullscreen="false"
      @register="register"
      @visible-change="handleShow"
    >
      <div class="cfg DefaultCard flex">
        <div class="part1 h-[255px] basis-[40%]">
          <a-card title="时间范围" :bordered="true" :body-style="{ display: 'flex' }">
            <div class="part11 flex flex-col flex-shrink-0">
              <a-radio-group v-model:value="Radiovalue">
                <a-radio :style="radioStyle" :value="1" @click="radiaoChange(1)">指定时间</a-radio>
                <a-radio :style="radioStyle" :value="2" @click="radiaoChange(2)">最近一天</a-radio>
                <a-radio :style="radioStyle" :value="3" @click="radiaoChange(3)">最近三天</a-radio>
                <a-radio :style="radioStyle" :value="4" @click="radiaoChange(4)">最近一周</a-radio>
                <a-radio :style="radioStyle" :value="5" @click="radiaoChange(5)">最近一月</a-radio>
              </a-radio-group>
              <a-radio v-model:checked="checkedEndTime" @click="radiaoClick">是否使用结束时间</a-radio>
            </div>
            <div class="part12">
              <div class="wk_hpart12div1 flex items-center">
                <span class="flex-shrink-0">时间选择:</span>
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
          </a-card>
        </div>
        <div class="part2 h-[255px] basis-[40%]">
          <a-card title="信息" :bordered="true" class="h-full">
            <div class="flex flex-col gap-13px">
              <div class="flex items-center gap-12px">
                <span class="flex-shrink-0">上限阈值:</span><a-input v-model:value="UpValue" readonly />
                <span class="flex-shrink-0">上限恢复值:</span><a-input v-model:value="UpReconverValue" readonly />
                <span class="flex-shrink-0">上上限阈值:</span><a-input v-model:value="Up2Value" readonly />
                <span class="flex-shrink-0">上上限恢复值:</span><a-input v-model:value="Up2ReconverValue" readonly />
              </div>
              <div class="flex items-center gap-12px">
                <span class="flex-shrink-0">下限阈值:</span><a-input v-model:value="LowValue" readonly />
                <span class="flex-shrink-0">下限恢复值:</span><a-input v-model:value="LowReconverValue" readonly />
                <span class="flex-shrink-0">下下限阈值:</span><a-input v-model:value="Low2Value" readonly />
                <span class="flex-shrink-0">下下限恢复值:</span><a-input v-model:value="Low2ReconverValue" readonly />
              </div>
              <div class="flex items-center gap-12px">
                <span class="flex-shrink-0">单位:</span> <a-input v-model:value="QuantityUnit" readonly />
                <span class="flex-shrink-0">当前时间:</span><a-input v-model:value="QuantityValueTime" readonly />
                <span class="flex-shrink-0">当前量值:</span><a-input v-model:value="QuantityValue" readonly />
              </div>
            </div>
          </a-card>
        </div>
        <div class="part3  h-[255px] basis-[20%]">
          <a-card title="统计" :bordered="true" class="h-full">
            <div class="wk_hpart3d1 flex items-center gap-12px">
              <span class="flex-shrink-0">最大值:</span><a-input v-model:value="part3Max" readonly />
            </div>
            <div class="wk_hpart3d2 flex items-center gap-12px">
              <span class="flex-shrink-0">最小值:</span><a-input v-model:value="part3Min" readonly />
            </div>
            <div class="wk_hpart3d3 flex items-center gap-12px">
              <span class="flex-shrink-0">平均值:</span> <a-input v-model:value="part3Average" readonly />
            </div>
          </a-card>
        </div>
      </div>
      <div class="chart h-[480px]" v-if="showCurve">
        <div id="chartline" ref="chartCurve" style="height: 100%" />
      </div>
      <template #footer>
      <!-- <a-button type="primary" @click="exitModal">确定</a-button> -->
      <!-- <a-button type="primary" danger @click="exitModal">取消</a-button>  -->
      </template>
    </BasicModal>
  </div>
</template>

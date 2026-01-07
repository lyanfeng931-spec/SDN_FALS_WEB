<script lang="ts">
import { defineComponent, onBeforeUnmount, onMounted, ref, watch, watchEffect } from 'vue'
import { isArray } from '@/utils/is'

// .format('YYYY-MM-DD HH:mm:ss')
export default defineComponent({
  props: ['HRBGinfo', 'TZinfo'],
  setup(props, context) {
    // 表格数据定义
    const TableColumn = ref(
      [
        {
          title: '性能分类',
          dataIndex: 'XNType',
          width: 67,
          ellipsis: true,
          // align:"center"
        },
        {
          title: '电池节号',
          dataIndex: 'value',
          width: 225,
          ellipsis: true,
          // align:"center"
        },
        {
          title: '处理建议',
          dataIndex: 'CLyijian',
          width: 50,
          ellipsis: true,
          // align:"center"
        },
      ],
    )
    const TableData = ref([]) as any
    const TableColumn1 = ref(
      [
        {
          title: '属性',
          dataIndex: 'shux',
          width: 25,
          ellipsis: true,
          // align:"center"
        },
        {
          title: '值',
          dataIndex: 'value',
          width: 100,
          ellipsis: true,
          // align:"center"
        },
      ],
    )
    const TableData1 = ref([]) as any

    const XNY = ref([]) as any
    const XNL = ref([]) as any
    const XNZ = ref([]) as any
    const XNC = ref([]) as any

    const fdtime = ref() as any
    const yxfs = ref() as any
    const tjfs = ref() as any
    const qisizdy = ref() as any
    const zzzdy = ref() as any
    const fddl = ref() as any
    const fcrl = ref() as any
    const jszmindy = ref() as any
    const jsmaxdy = ref() as any
    let recordDYCZ = [] as any// 记录电压差值
    let recordRLBFB = [] as any// 记录容量比例
    const DCZSOH = ref('') as any// 点出组SOH

    watch(
      () => props.HRBGinfo,
      (data) => {
        JIEGUOCount(data)
        let FinallBatcap = 0 as any
        if (data.Tail != undefined && data.Tail != null) {
          if (data.Tail.BatCap != undefined && data.Tail != null) {
            if (isArray(data.Tail.BatCap)) {
              FinallBatcap = Number.parseFloat(Math.min(...data.Tail.BatCap)).toFixed(3)
            } else {
              FinallBatcap = 0
            }
          } else {
            FinallBatcap = 0
          }
        } else {
          FinallBatcap = 0
        }
        let BatCap = 0
        if (data.Header != undefined && data.Header != null) {
          if (data.Header.DevInfo != undefined && data.Header.DevInfo != null) {
            if (data.Header.DevInfo.BatCap != undefined && data.Header.DevInfo != null) {
              BatCap = data.Header.DevInfo.BatCap
            }
          }
        }
        if (FinallBatcap == 0 || BatCap == 0) { // (number * 100).toFixed(2) + '%'
          DCZSOH.value = `${0}%`
        } else {
          DCZSOH.value = Number.parseFloat(FinallBatcap / BatCap).toFixed(3)
          let BFDCZSOH = DCZSOH.value * 100
          if (BFDCZSOH % 1 >= 0.5) {
            BFDCZSOH = Math.ceil(BFDCZSOH)
          } else {
            BFDCZSOH = Math.floor(BFDCZSOH)
          }
          // DCZSOH.value =  (DCZSOH.value * 100).toFixed(2) + '%'
          DCZSOH.value = `${BFDCZSOH}%`
        }

        // let FinallBatcap = data.Tail.BatCap[data.Tail.BatCap.length - 1]
      },
      { deep: true },
    )
    // 结果统计
    function JIEGUOCount(data) { // data.Header.DevInfo.Group
      let defaultindex = 0
      TableData1.value = []
      recordRLBFB = []; recordDYCZ = []
      if (data.Header.DevInfo.Group == 2) {
        defaultindex = 1
      } else {
        defaultindex = 0
      }
      yxfs.value = data.Header.StartType
      tjfs.value = data.Tail.StopReason
      fddl.value = `${Number.parseFloat(data.Header.HrCondition.Current).toFixed(3)}A`
      if (data.Body != undefined && data.Body.length > 0) {
        fdtime.value = data.Body[data.Body.length - 1].Time
        qisizdy.value = `${Number.parseFloat(data.Body[0].GroupVolt).toFixed(3)} V`
        zzzdy.value = `${Number.parseFloat(data.Body[data.Body.length - 1].GroupVolt).toFixed(3)} V`
        if (data.Body[data.Body.length - 1].BatVlot.length == 0) {
          jszmindy.value = `第0节 电压值为0.000V`
          jsmaxdy.value = `第0节 电压值为0.000V`
        } else {
          jszmindy.value = `第${data.Body[data.Body.length - 1].BatVlot.indexOf(Math.min(...data.Body[data.Body.length - 1].BatVlot)) + 1}节 电压值为${`${Math.min(...data.Body[data.Body.length - 1].BatVlot).toFixed(3)} V`}`
          jsmaxdy.value = `第${data.Body[data.Body.length - 1].BatVlot.indexOf(Math.max(...data.Body[data.Body.length - 1].BatVlot)) + 1}节 电压值为${`${Math.max(...data.Body[data.Body.length - 1].BatVlot).toFixed(3)} V`}`
        }

        fcrl.value = `${Number.parseFloat(data.Body[data.Body.length - 1].DisChargeCap).toFixed(0)}Ah`
        if (data.Body.length > 1) {
          for (let i = 0; i < data.Body[0].BatVlot.length; i++) {
            if (data.Body[data.Body.length - 1].BatVlot.length > 0) {
              if (data.Body[data.Body.length - 1].BatVlot[i]) {
                recordDYCZ.push(
                  (Number.parseFloat(data.Body[0].BatVlot[i].toFixed(3)) - Number.parseFloat(data.Body[data.Body.length - 1].BatVlot[i].toFixed(3))).toFixed(3),
                )
              } else {
                recordDYCZ.push(
                  (Number.parseFloat(data.Body[0].BatVlot[i].toFixed(3))).toFixed(3),
                )
              }
            } else {
              recordDYCZ.push(
                (Number.parseFloat(data.Body[0].BatVlot[i].toFixed(3))).toFixed(3),
              )
            }
          }
        } else {
          for (let i = 0; i < data.Body[0].BatVlot.length; i++) {
            recordDYCZ.push(
              Number.parseFloat(data.Body[0].BatVlot[i].toFixed(3)),
            )
          }
        }
      }
      if (data.Tail != undefined) { // MaxX = parseFloat(data.Header.DevInfo.BatCap).toFixed(0)
        let RL = 500 as any
        RL = Number.parseFloat(data.Header.DevInfo.BatCap).toFixed(0)
        if (RL !== '') {
          RL = Number.parseFloat(RL)
        }
        for (let i = 0; i < data.Tail.BatCap.length; i++) {
          recordRLBFB.push(
            Number.parseFloat(data.Tail.BatCap[i]) / RL,
          )
        }
        XNY.value = []; XNL.value = []; XNZ.value = []; XNC.value = []
        let xny = [] as any; let xnl = [] as any; let xnz = [] as any; let xnc = [] as any
        for (let i = 0; i < recordDYCZ.length; i++) {
          if (recordRLBFB[i] >= 0.9) {
            // XNY.value = XNY.value + ',' + (i+1) + ','
            XNY.value.push(
              `#${i + 1}`,
            )
            xny.push(
              (i + 1),
            )
          } else if (recordRLBFB[i] >= 0.8) {
            XNL.value.push(
              `#${i + 1}`,
            )
            xnl.push(
              (i + 1),
            )
          } else if (recordRLBFB[i] >= 0.6) {
            XNZ.value.push(
              `#${i + 1}`,
            )
            xnz.push(
              (i + 1),
            )
          } else if (recordRLBFB[i] < 0.6) {
            XNC.value.push(
              `#${i + 1}`,
            )
            xnc.push(
              (i + 1),
            )
          } else {
            // XNZ.value .push(
            //   (i+1)
            // )
          }
        }
        let FinallCount = [] as any// 结果最终统计
        if (data.Tail?.HasCalcCap === 0) {
          context.emit('XNINFO', [[], [], [], []])
        } else {
          context.emit('XNINFO', [xny, xnl, xnz, xnc])
        }
        FinallCount.push(
          { name: '性能优', value: xny, jianyi: (data.Tail?.HasCalcCap === 0) ? '无' : '继续使用' },
          { name: '性能良', value: xnl, jianyi: (data.Tail?.HasCalcCap === 0) ? '无' : '继续使用' },
          { name: '性能中', value: xnz, jianyi: (data.Tail?.HasCalcCap === 0) ? '无' : '建议更换' },
          { name: '性能差', value: xnc, jianyi: (data.Tail?.HasCalcCap === 0) ? '无' : '建议更换' },
        )
        setTimeout(() => {
          TableData.value = []
          for (let i = 0; i < FinallCount.length; i++) {
            let DCValue = ''
            for (let j = 0; j < FinallCount[i].value.length; j++) {
              if (j == FinallCount[i].value.length - 1) {
                DCValue += `#${FinallCount[i].value[j]}`
              } else {
                DCValue += `#${FinallCount[i].value[j]}, `
              }
            }

            TableData.value.push(
              {
                XNType: FinallCount[i].name,
                value: (data.Tail.HasCalcCap !== 0) ? DCValue : '本次核容未计算',
                CLyijian: FinallCount[i].jianyi,
              },
            )
          }
          TableData1.value.push(
            { shux: '放电时长:', value: fdtime },
            { shux: '运行方式:', value: yxfs },
            { shux: '停机方式:', value: tjfs },
            { shux: '起始组电压:', value: qisizdy },
            { shux: '终止组电压:', value: zzzdy },
            { shux: '放电电流:', value: fddl },
            { shux: '放出容量:', value: fcrl },
            { shux: '结束时最低电压:', value: jszmindy },
            { shux: '结束时最高电压:', value: jsmaxdy },
            { shux: '电池组健康度:', value: (data.Tail.HasCalcCap === 0) ? '放电时间短，未进行容量核算' : DCZSOH.value },
          )
          // if(data.Tail.HasCalcCap === 0){
          //   TableData.value = []
          // }
        }, 200)
      }
    }

    return {
      XNY,
      XNL,
      XNZ,
      XNC,
      fdtime,
      yxfs,
      tjfs,
      qisizdy,
      zzzdy,
      fddl,
      fcrl,
      jszmindy,
      jsmaxdy,
      DCZSOH,
      TableColumn,
      TableData,
      TableColumn1,
      TableData1,
    }
  },
})
</script>

<template>
  <div class="CEJIEGUO DefaultTable">
    <div class="CEJIEGUODIV1">
      <div class="CEJIEGUODIV1title" style="width:10%;height:10%;margin-left:1%;">
        <div style="color: rgb(0, 145, 234);font-size: 16px;font-weight: bold">
          测试统计
        </div>
      </div>
      <div class="CEJIEGUODIV1content">
        <a-table
          :columns="TableColumn"
          :data-source="TableData"
          :pagination="false"
          :row-selection="rowSelection"
          size="middle"
          :bordered="false"
        >
          <template #headerCell="{ column }">
            <span style="font-size: 16px;color: rgb(0, 145, 234);font-weight: bold;"> {{ column.title }}</span>
          </template>
          <template #bodyCell="{ column, record }">
            <template v-if="column.dataIndex === 'XNType'">
              <div style="font-size: 16px;;color: rgb(0, 145, 234)"> {{ record.XNType }}</div>
            </template>
            <template v-if="column.dataIndex === 'value'">
              <div style="font-size: 16px;;color: rgb(0, 145, 234)"> {{ record.value }}</div>
            </template>
            <template v-if="column.dataIndex === 'CLyijian'">
              <span style="font-size: 16px;;color: rgb(0, 145, 234)"> {{ record.CLyijian }}</span>
            </template>
          </template>
        </a-table>
      </div>
    </div>
    <div class="CEJIEGUODIV2">
      <div class="CEJIEGUODIV1title" style="width:10%;height:10%;margin-left:1%">
        <div style="color: rgb(0, 145, 234);font-size: 16px;;font-weight: bold">
          测试结论
        </div>
      </div>
      <div class="CEJIEGUODIV2content">
        <a-table
          :columns="TableColumn1"
          :data-source="TableData1"
          :pagination="false"
          :row-selection="rowSelection"
          size="middle"
          :bordered="false"
        >
          <template #headerCell="{ column }">
            <span style="font-size: 16px;color: rgb(0, 145, 234);font-weight: bold;"> {{ column.title }}</span>
          </template>
          <template #bodyCell="{ column, record }">
            <template v-if="column.dataIndex === 'shux'">
              <div style="font-size: 16px;;color: rgb(0, 145, 234)"> {{ record.shux }}</div>
            </template>
            <template v-if="column.dataIndex === 'value'">
              <div style="font-size: 16px;;color: rgb(0, 145, 234)"> {{ record.value }}</div>
            </template>
          </template>
        </a-table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.CEJIEGUO{
  width:100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}
.CEJIEGUODIV1{
  width: 100%;
  height: 30%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.CEJIEGUODIV1content{
  width: 90%;
}
.CEJIEGUODIV2{
  width: 100%;
  height: 70%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.CEJIEGUODIV2content{
  width: 90%;
}
/* 隔行不同颜色 */
:deep(.CEJIEGUODIV1content .ant-table-tbody>tr:nth-child(odd)>td ){
  background-color: rgba(0, 0, 0, 0) !important;
}
:deep(.CEJIEGUODIV1content .ant-table-tbody>tr:nth-child(even)>td ){
  background-color: rgba(0, 0, 0, 0) !important;
}
:deep(.CEJIEGUODIV2content .ant-table-tbody>tr:nth-child(odd)>td ){
  background-color: rgba(0, 0, 0, 0) !important;
}
:deep(.CEJIEGUODIV2content .ant-table-tbody>tr:nth-child(even)>td ){
  background-color: rgba(0, 0, 0, 0) !important;
}
</style>

<template>
  <a-card :bordered="false" class="wk_BCCAlarmInfo">
    <a-table
      :bordered="false"
      :columns="columns4"
      :data-source="data4"
      :scroll="{ x: 1400, y: 700 }"
      :pagination="pagination"
      class="wk_BCCAlarmInfoTable"
      @change="handlePageChange"
    />
  </a-card>
</template>
<script lang="ts">
  import { defineComponent, ref, h, VNode } from 'vue';
  import { AlarmInfoBTNID } from '@/store/modules/btnidnodes';
  import { PowerComColor } from '@/store/modules/colornodes';
  import { SjKey } from '@/components/Application/src/AlarmDistribution';
  import { CurrentAlarmInfoStore } from '@/store/modules/CurrentAlarmInfo';
  export default defineComponent({
    setup() {
      const AlarmInfoStore = CurrentAlarmInfoStore();
      let colorlist;
      let colorreverselist;
      function ColorReverse(OldColorValue) {
        OldColorValue = '0x' + OldColorValue.replace(/#/g, '');
        var str = '000000' + (0xffffff - OldColorValue).toString(16);
        return '#' + str.substring(str.length - 6, str.length);
      }
      const ColorDataStore = PowerComColor();
      ColorDataStore.$onAction(({ name, args }) => {
        if (name == 'setPowerComColor' && args.length == 1) {
          setTimeout(() => {
            colorfun();
          }, 10);
        }
      });
      colorfun();
      function colorfun() {
        colorlist = [];
        colorreverselist = [];
        let StationState = ColorDataStore.getAllPowerComColorInfos;
        for (let i = 0; i < StationState.length; i++) {
          colorlist.push((StationState[i] as any).ColorValue);
          var colorreverse = ColorReverse(colorlist[i]);
          colorreverselist.push(colorreverse);
        }
      }

      let current = 1;
      let pageSize = 20;
      function handlePageChange(pagination) {
        current = pagination.current;
        pageSize = pagination.pageSize;
      }

      const columns4 = [
        {
          title: '序号',
          align: 'center',
          width: 60,
          customRender: (text) => {
            return `${(current - 1) * pageSize + text.index + 1}`;
          },
        },
        {
          title: '告警级别',
          dataIndex: 'QAlarmState',
          width: 160,
          sorter: {
            compare: (a, b) => a.QAlarmState - b.QAlarmState,
            multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
          ellipsis: true,
          align: 'center',
          customRender: function ({ text }): VNode {
            let alarmlevel;
            let alarmbacc;
            let alarmfontbacc;
            if (text == 0) {
              alarmlevel = '未知，无效';
              alarmbacc = colorlist[0];
              alarmfontbacc = colorreverselist[0];
            } else if (text == 1) {
              alarmlevel = '正常，未告警';
              alarmbacc = colorlist[1];
              alarmfontbacc = colorreverselist[1];
            } else if (text == 2) {
              alarmlevel = '提示告警，已确认';
              alarmbacc = colorlist[2];
              alarmfontbacc = colorreverselist[2];
            } else if (text == 3) {
              alarmlevel = '次要告警，已确认';
              alarmbacc = colorlist[3];
              alarmfontbacc = colorreverselist[3];
            } else if (text == 4) {
              alarmlevel = '主要告警，已确认';
              alarmbacc = colorlist[4];
              alarmfontbacc = colorreverselist[4];
            } else if (text == 5) {
              alarmlevel = '紧急告警，已确认';
              alarmbacc = colorlist[5];
              alarmfontbacc = colorreverselist[5];
            } else if (text == 6) {
              alarmlevel = '提示告警，未确认';
              alarmbacc = colorlist[7];
              alarmfontbacc = colorreverselist[7];
            } else if (text == 7) {
              alarmlevel = '次要告警，未确认';
              alarmbacc = colorlist[8];
              alarmfontbacc = colorreverselist[8];
            } else if (text == 8) {
              alarmlevel = '主要告警，未确认';
              alarmbacc = colorlist[9];
              alarmfontbacc = colorreverselist[9];
            } else if (text == 9) {
              alarmlevel = '紧急告警，未确认';
              alarmbacc = colorlist[10];
              alarmfontbacc = colorreverselist[10];
            }
            return h(
              'div',
              {
                style: {
                  backgroundColor: alarmbacc,
                  color: alarmfontbacc,
                },
                class: 'alarmlevel',
              },
              alarmlevel,
            );
          },
        },
        {
          title: '告警状态',
          dataIndex: 'QAlarmType',
          width: 120,
          sorter: {
            compare: (a, b) => a.QAlarmType - b.QAlarmType,
            multiple: 4,
          },
          sortDirections: ["descend", "ascend","descend"],
          ellipsis: true,
          align: 'center',
          customRender: function ({ text }): VNode {
            let varstate;
            if (text == 0) {
              varstate = '正常未告警';
            } else if (text == 1) {
              varstate = '遥信量告警';
            } else if (text == 2) {
              varstate = '遥测越上限';
            } else if (text == 3) {
              varstate = '遥测越下限';
            } else if (text == 4) {
              varstate = '未知';
            }
            return varstate;
          },
        },
        {
          title: '告警时间',
          dataIndex: 'AlarmTime',
          width: 180,
          sorter: {
            compare: (a, b) => a.AlarmTime.localeCompare(b.AlarmTime),
            multiple: 3,
          },
          sortDirections: ["descend", "ascend","descend"],
          defaultSortOrder: 'descend',
          ellipsis: true,
          align: 'center',
        },
        {
          title: '名称',
          dataIndex: 'ASIName',
          width: 460,
          sorter: {
            compare: (a, b) => a.ASIName.localeCompare(b.ASIName),
            multiple: 2,
          },
          sortDirections: ["descend", "ascend","descend"],
          ellipsis: true,
          align: 'center',
        },
        {
          title: '告警值',
          dataIndex: 'Value',
          width: 120,
          ellipsis: true,
          align: 'center',
        },
        {
          title: '确认时间',
          dataIndex: 'AckTime',
          width: 150,
          ellipsis: true,
          align: 'center',
        },
        {
          title: '确认信息',
          dataIndex: 'AcknowledgeInfo',
          width: 150,
          ellipsis: true,
          align: 'center',
        },
      ];
      const data4 = ref([]);

      const quantitynode = ref(0);

      const globaljudgment = ref(false);
      const globaldata = ref();

      const SjKeysl = SjKey();
      SjKeysl.$onAction(({ name, args }) => {
        if (name == 'setglobalconfig' && args.length == 1) {
          setTimeout(() => {
            (globaljudgment.value as any) = (SjKeysl.getglobalconfig as any)[0];
            globaldata.value = (SjKeysl.getglobalconfig as any)[1];
          }, 1);
        }
      });

      const AlarmInfoBtnid = AlarmInfoBTNID();
      AlarmInfoBtnid.$onAction(({ name, args }) => {
        if (name == 'setQuantityAlarm' && args.length == 1) {
          setTimeout(() => {
            data4fun();
          }, 10);
        }
      });
      data4fun();
      function data4fun() {
        const allQuantityAlarmInfos = AlarmInfoBtnid.getAllQuantityAlarmInfos;
        // console.log(allQuantityAlarmInfos)
        if (globaljudgment.value) {
          const globalMap2 = {
            紧急: 5,
            主要: 4,
            次要: 3,
            警告: 2,
          };
          (data4.value as any) = allQuantityAlarmInfos.filter(
            (item) =>
              (item as any).QAlarmState < 2 ||
              ((item as any).QAlarmState >= globalMap2[globaldata.value] &&
                (item as any).QAlarmState <= 5) ||
              ((item as any).QAlarmState - 4 >= globalMap2[globaldata.value] &&
                (item as any).QAlarmState - 4 <= 5),
          );
        } else {
          (data4.value as any) = allQuantityAlarmInfos;
        }
        (data4.value as any) = data4.value.map((item, index) => ({
          QAlarmState: (item as any).QAlarmState,
          QAlarmType: (item as any).QAlarmType,
          ASIName: `[${(item as any).AreaName}][${(item as any).StationName}][${
            (item as any).IEquipmentName
          }][${(item as any).QuantityName}]`,
          Value: '',
          AlarmTime: (item as any).AlarmTime,
          AckTime: (item as any).AckTime,
          AcknowledgeInfo: (item as any).AcknowledgeInfo,
          QuantityID: (item as any).QuantityID,
          key: index + 1,
        }));
        let AlarmInfoSeq = AlarmInfoStore.getAlarmList();
        for (let i = 0; i < AlarmInfoSeq.length; i++) {
          for (let j = 0; j < data4.value.length; j++) {
            if (AlarmInfoSeq[i].QuantityID == (data4.value[j] as any).QuantityID) {
              (data4.value[j] as any).Value = AlarmInfoSeq[i].Value + AlarmInfoSeq[i].Unit;
              break;
            }
          }
        }
        quantitynode.value = data4.value.length;
      }

      return {
        data4,
        columns4,
        pagination: {
          defaultPageSize: 20,
          pageSizeOptions: ['20', '50', '75', '100'],
        },
        quantitynode,
        handlePageChange,
      };
    },
  });
</script>
<style scoped></style>

<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="功能点"
    @visible-change="handleShow"
    width="760px"
    wrapClassName="DefaultModal" 
    :centered="true"
  >
    <template v-if="!loading">
      <a-card class="lhx_FunctionpointModalcard">
        <div class="listfunbj">
          <a-table
            :columns="columns2"
            :data-source="data2"
            :scroll="{ x: 700, y: 568 }"
            :row-selection="rowSelection"
            :customRow="rightClick2"
            :pagination="false"
            size="small"
          />
        </div>
      </a-card>
    </template>
    <template v-slot:footer>
      <a-button class="lhx_FunctionpointModalbtn" @click="qxclick()">全选</a-button>
      <a-button class="lhx_FunctionpointModalbtn" @click="qqxclick()">全取消</a-button>
      <a-button class="lhx_FunctionpointModalbtn" @click="fxclick()">反选</a-button>
      <a-button type="primary" class="lhx_FunctionpointModalbtn" @click="qdclick()">确定</a-button>
      <a-button class="lhx_FunctionpointModalbtn" @click="closeModal()">取消</a-button>
    </template>
  </BasicModal>
</template>
<script lang="ts">
  import { defineComponent, ref, reactive, computed } from 'vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import { RolesInfoStore } from '@/store/modules/roleManage';
  import { message } from 'ant-design-vue';
  type Key = string | number;
  export default defineComponent({
    components: { BasicModal },
    setup() {
      const loading = ref(true);
      const [register, { setModalProps, closeModal }] = useModalInner();

      const columns2 = [
        {
          title: '功能ID',
          dataIndex: 'FunctionID',
          width: 60,
          fixed: 'left',
          ellipsis: true,
        },
        {
          title: '服务',
          dataIndex: 'ServantName',
          width: 120,
          ellipsis: true,
        },
        {
          title: '接口名',
          dataIndex: 'FunctionName',
          width: 150,
          ellipsis: true,
        },
        {
          title: '中文描述',
          dataIndex: 'FunctionDescription',
          width: 150,
          ellipsis: true,
        },
        {
          title: '功能',
          dataIndex: 'DefaultADMFlag',
          width: 60,
          ellipsis: true,
        },
        {
          title: '描述',
          dataIndex: 'Description',
          width: 150,
          ellipsis: true,
        },
      ];
      const data2 = ref([]);
      const finfo = ref([]);
      const funsz = ref([]);
      const dqsrowKeys = ref([]);
      let functioninfo;

      const RoleStore = RolesInfoStore();
      function handleShow(visible: boolean) {
        if (visible) {
          loading.value = true;
          setModalProps({ loading: true, confirmLoading: true });
          setTimeout(() => {
            let functioninfos = RoleStore.getAllfunctioninfos;
            data2.value.length = 0;
            for (let i = 0; i < functioninfos.length; i++) {
              (data2.value as any).push({
                FunctionID: functioninfos[i].FunctionID,
                ServantName: functioninfos[i].ServantName,
                FunctionName: functioninfos[i].FunctionName,
                FunctionDescription: functioninfos[i].FunctionDescription,
                DefaultADMFlag: functioninfos[i].DefaultADMFlag,
                Description: functioninfos[i].Description,
                key: i + 1,
              });
            }

            functioninfo = RoleStore.getAllfunctioninfo;
            finfo.value.length = 0;
            for (let i = 0; i < (functioninfo as any).FunctionInfos.length; i++) {
              for (let j = 0; j < data2.value.length; j++) {
                if (
                  (functioninfo as any).FunctionInfos[i].FunctionID ==
                  (data2.value as any)[j].FunctionID
                ) {
                  (finfo.value as any).push((data2.value as any)[j].key);
                  break;
                }
              }
            }

            selectRow(finfo.value, 2);
            loading.value = false;
            setModalProps({ loading: false, confirmLoading: false });
          }, 10);
        }
      }

      const state = reactive<{
        selectedRowKeys: Key[];
      }>({
        selectedRowKeys: [],
      });
      const selectRow = (record, e) => {
        const selectedRowKeys = [...state.selectedRowKeys];
        if (e == 1) {
          if (selectedRowKeys.indexOf(record.key) >= 0) {
            selectedRowKeys.splice(selectedRowKeys.indexOf(record.key), 1);
          } else {
            selectedRowKeys.push(record.key);
          }
        } else if (e == 2) {
          selectedRowKeys.length = 0;
          for (let i = 0; i < record.length; i++) {
            selectedRowKeys.push(record[i]);
          }
        } else if (e == 3) {
          selectedRowKeys.length = 0;
          for (let i = 0; i < record.length; i++) {
            selectedRowKeys.push(record[i].key);
          }
        } else if (e == 4) {
          selectedRowKeys.length = 0;
        } else if (e == 5) {
          let allkeys = record;
          for (let j = 0; j < selectedRowKeys.length; j++) {
            for (let i = 0; i < allkeys.length; i++) {
              if (allkeys[i].key == selectedRowKeys[j]) {
                allkeys[i].key = 'bz';
                break;
              }
            }
          }
          selectedRowKeys.length = 0;
          for (let i = 0; i < allkeys.length; i++) {
            if (allkeys[i].key != 'bz') {
              selectedRowKeys.push(allkeys[i].key);
            }
            if (allkeys[i].key == 'bz') {
              allkeys[i].key = i + 1;
            }
          }
        }
        state.selectedRowKeys = selectedRowKeys;
        (dqsrowKeys as any).value = selectedRowKeys;
      };
      const rowSelection = computed(() => {
        return {
          selectedRowKeys: state.selectedRowKeys,
          onChange: (selectedRowKeys) => {
            state.selectedRowKeys = selectedRowKeys;
            (dqsrowKeys as any).value = selectedRowKeys;
          },
        };
      });
      function rightClick2(record) {
        return {
          onClick: () => {
            selectRow(record, 1);
          },
        };
      }

      function qxclick() {
        selectRow(data2.value, 3);
      }
      function qqxclick() {
        selectRow('', 4);
      }
      function fxclick() {
        selectRow(data2.value, 5);
      }
      function qdclick() {
        dqsrowKeys;
        funsz.value.length = 0;
        for (let i = 0; i < dqsrowKeys.value.length; i++) {
          for (let j = 0; j < data2.value.length; j++) {
            if (dqsrowKeys.value[i] == (data2.value[j] as any).key) {
              (funsz.value as any).push({
                FunctionID: (data2.value[j] as any).FunctionID,
                ServantName: (data2.value[j] as any).ServantName,
                FunctionName: (data2.value[j] as any).FunctionName,
                FunctionDescription: (data2.value[j] as any).FunctionDescription,
                DefaultADMFlag: (data2.value[j] as any).DefaultADMFlag,
                Description: (data2.value[j] as any).Description,
              });
            }
          }
        }
        let finishsz = {
          RoleID: functioninfo.RoleID,
          RoleName: functioninfo.RoleName,
          Description: functioninfo.Description,
          FunctionInfos: funsz.value,
        };
        RoleStore.UpdateRole(functioninfo.RoleID, finishsz).then(() => {
          closeModal();
          message.success('编辑成功');
          RoleStore.GetfunctionByid(functioninfo.RoleID);
        });
      }

      return {
        register,
        loading,
        handleShow,
        closeModal,
        qxclick,
        qqxclick,
        fxclick,
        qdclick,
        columns2,
        data2,
        rowSelection,
        rightClick2,
      };
    },
  });
</script>
<style scoped></style>

<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="台账配置"
    @visible-change="handleShow"
    :closable="false"
    width="800px"
  >
    <template v-if="!loading">
      <div v-if="typejudgment" class="lhx_LedgerModaldiv1">
        <a-card>
          <a-input-group compact>
            <a-input class="lhx_LedgerModallx" value="设备类型" onfocus="this.blur()"></a-input>
            <a-select
              class="lhx_LedgerModalnr"
              v-model:value="Device.Type"
              mode="tags"
              :options="[
                { value: '核容' },
                { value: '蓄电池' },
                { value: '电源' },
                { value: '直采' },
                { value: '协采' },
              ]"
            ></a-select
          ></a-input-group>
          <a-input class="lhx_LedgerModallx" value="设备厂家" onfocus="this.blur()"></a-input>
          <a-input class="lhx_LedgerModalnr" v-model:value="Device.Brand"></a-input>
          <a-input class="lhx_LedgerModallx" value="设备投运时间" onfocus="this.blur()"></a-input>
          <a-date-picker class="lhx_LedgerModalnr" v-model:value="Device.UpTime" show-time />
          <a-input
            class="lhx_LedgerModallx"
            v-if="Device.Type.includes('蓄电池')"
            value="电池组组号"
            onfocus="this.blur()"
          ></a-input>
          <a-input
            class="lhx_LedgerModalnr"
            v-if="Device.Type.includes('蓄电池')"
            v-model:value="Device.GroupIndex"
          ></a-input>
          <a-input
            class="lhx_LedgerModallx"
            v-if="Device.Type.includes('蓄电池')"
            value="负载电流量ID"
            onfocus="this.blur()"
          ></a-input>
          <a-input
            class="lhx_LedgerModalnr"
            v-if="Device.Type.includes('蓄电池')"
            v-model:value="Device.LoadCurrentQID"
          ></a-input>
        </a-card>
      </div>
      <div v-if="typejudgment" class="lhx_LedgerModaldiv2">
        <a-card>
          <a-table
            :columns="columns1"
            :data-source="data1"
            :scroll="{ x: '100%', y: 'calc(100vh - 122px)' }"
            :pagination="false"
            :show-header="false"
            size="small"
            bordered
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'action'">
                <span>
                  <a @click="DelsubDeviceinfo(record)">删除</a>
                  <a-divider type="vertical" />
                  <a @click="EditsubDeviceinfo(record)">编辑</a>
                </span>
              </template>
            </template>
          </a-table>
        </a-card>
      </div>
    </template>
    <template v-slot:footer>
      <a-button v-if="typejudgment" type="primary" @click="AddsubDeviceinfo()">增加子设备</a-button>
      <a-button type="primary" @click="qdclick()">确定</a-button>
      <a-button @click="closeModalfun()">关闭</a-button>
    </template>
    <ModalAddsubDeviceinfo @register="registerMAddsubDeviceinfo" />
    <ModalEditsubDeviceinfo @register="registerMEditsubDeviceinfo" />
  </BasicModal>
</template>
<script lang="ts">
  import { defineComponent, ref, reactive, watch } from 'vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import { dispositionid } from './Infoshow';
  import { SjKey } from '@/components/Application/src/AlarmDistribution';
  import { useGraphTreeStore } from '@/store/modules/treenodes';
  import type { TableColumnsType } from 'ant-design-vue';
  import { useModal } from '@/components/Modal';
  import ModalAddsubDeviceinfo from '@/views/powercomweb/monitorsystem/components/AddsubDeviceinfoModal.vue';
  import ModalEditsubDeviceinfo from '@/views/powercomweb/monitorsystem/components/EditsubDeviceinfoModal.vue';
  import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute';
  import dayjs from 'dayjs';
  import { Modal } from 'ant-design-vue';
  export default defineComponent({
    components: { BasicModal, ModalAddsubDeviceinfo, ModalEditsubDeviceinfo },
    setup() {
      const loading = ref(true);
      const [register, { setModalProps, redoModalHeight, closeModal }] = useModalInner();
      const [registerMAddsubDeviceinfo, { openModal: openAddsubDeviceinfoModal }] = useModal();
      const [registerMEditsubDeviceinfo, { openModal: openEditsubDeviceinfoModal }] = useModal();
      const SjKeysl = SjKey();
      const TreeMenuRouteStore = getTreeMenuRouteStore();

      const columns1 = ref<TableColumnsType>([
        {
          title: '名称',
          dataIndex: 'Name',
          width: 200,
          ellipsis: true,
          align: 'center',
        },
        {
          title: '操作',
          key: 'action',
          fixed: 'right',
          width: 100,
          align: 'center',
        },
      ]);

      const data1 = ref([]) as any;
      const Device = reactive({
        Type: [],
        Brand: '',
        UpTime: '',
        GroupIndex: null,
        LoadCurrentQID: '',
      }) as any;
      const typejudgment = ref(true);
      watch(
        () => data1.value,
        () => {
          redoModalHeight();
        },
      );
      watch(
        () => Device.Type,
        () => {
          if (!Device.Type.includes('蓄电池')) {
            Device.GroupIndex = null;
            Device.LoadCurrentQID = '';
          }
        },
      );

      let lines;
      const Namebackup = ref();
      const useTreeStore = useGraphTreeStore();
      function handleShow(visible: boolean) {
        if (visible) {
          loading.value = true;
          setModalProps({ loading: true, confirmLoading: true });

          typejudgment.value = true;
          const eTreeNodeType = SjKeysl.geteTreeNodeType;
          // console.log(eTreeNodeType);
          if (eTreeNodeType == 4) {
            data1.value = [];
            lines = SjKeysl.getsjhszInfos;
            // console.log(lines);
            Device.Type = lines[11].value || [];
            Device.Brand = lines[12].value || '';
            if (lines[13].value) {
              Device.UpTime = dayjs(lines[13].value);
            } else {
              Device.UpTime = undefined;
            }
            Device.GroupIndex = lines[14].value || null;
            Device.LoadCurrentQID = lines[15].value || '';

            for (let i = 0; i < lines[16].value?.length; i++) {
              data1.value.push({
                Name: lines[16].value[i].Name,
                subDevice: lines[16].value[i],
              });
            }
          } else {
            typejudgment.value = false;
          }

          loading.value = false;
          setModalProps({ loading: false, confirmLoading: false });
        }
      }

      function AddsubDeviceinfo() {
        SjKeysl.createaddsubDevicesname(data1.value);
        openAddsubDeviceinfoModal(true);
      }
      function DelsubDeviceinfo(record) {
        // console.log(record, data1.value);
        Modal.confirm({
          title: '提示信息',
          content: '请确认是否删除当前子设备!',
          onOk() {
            for (let i = 0; i < data1.value.length; i++) {
              if (data1.value[i].Name == record.Name) {
                data1.value.splice(i, 1);
                break;
              }
            }
          },
          class:"DefaultConfirm",
        });

        // console.log(data1.value);
      }
      function EditsubDeviceinfo(record) {
        Namebackup.value = record.Name;
        SjKeysl.createaddsubDevicesname(data1.value);
        SjKeysl.createeditoldsubDevices(record.subDevice);
        // console.log(record.subDevice);
        setTimeout(() => {
          openEditsubDeviceinfoModal(true);
        }, 10);
        // console.log(record);
      }

      SjKeysl.$onAction(({ name, args }) => {
        if (name == 'setaddsubDevices' && args.length == 1) {
          setTimeout(() => {
            const subDevice = SjKeysl.getaddsubDevices;
            // console.log(subDevice);
            data1.value.push({
              Name: subDevice.Name,
              subDevice: subDevice,
            });
          }, 10);
        }
        if (name == 'seteditnewsubDevices' && args.length == 1) {
          setTimeout(() => {
            const subDevice = SjKeysl.geteditnewsubDevices;
            // console.log(subDevice)
            for (let i = 0; i < data1.value.length; i++) {
              if (data1.value[i].Name == Namebackup.value) {
                data1.value[i].Name = subDevice.Name;
                data1.value[i].subDevice = subDevice;
              }
            }
          }, 10);
        }
      });
      function deviceinfodata() {
        const result = [] as any;
        // console.log(data1.value);
        for (let i = 0; i < data1.value.length; i++) {
          result[i] = {
            Name: data1.value[i].subDevice.Name,
            Type: data1.value[i].subDevice.Type,
            Brand: data1.value[i].subDevice.Brand,
            UpTime: data1.value[i].subDevice.UpTime,
            VolLvl: data1.value[i].subDevice.VolLvl,
            GroupIndex: data1.value[i].subDevice.GroupIndex,
            LoadCurrentQID: data1.value[i].subDevice.LoadCurrentQID,
          };
        }

        return result;
      }
      function qdclick() {
        if (typejudgment.value) {
          const typez = lines[2].value;
          const scalez = eval(lines[3].value);
          const centerz = eval('[' + lines[4].value + ']');
          const regionz = SjKeysl.getfzregionInfos;
          const cregionz = SjKeysl.getfzchildregionInfos;
          const sceneUrl = lines[6].value || '';
          const inputNum = lines[7].value || 1;
          const moduleNum = lines[8].value || 12;
          const DCscreenNum = lines[9].value || 1;
          const dispositionATS = lines[10].value || '';
          let type = [] as any;
          for (let i = 0; i < Device.Type.length; i++) {
            type[i] = Device.Type[i];
          }
          const brand = Device.Brand;
          const uptime = Device.UpTime?.format('YYYY-MM-DD HH:mm:ss') || undefined;
          const groupindex = Device.GroupIndex;
          const loadcurrentQID = Device.LoadCurrentQID;
          const subdevice = deviceinfodata();
          const filename = lines[17].value || '';
          // console.log(deviceinfo);
          const list = {
            ZoomScale: scalez,
            RegionData: regionz,
            CenterPoint: centerz,
            DisplayType: typez,
            ChildRegionData: cregionz,
            SceneUrl: sceneUrl,
            InputNumber: inputNum,
            ModuleNumber: moduleNum,
            DCscreenNumber: DCscreenNum,
            DispositionATS: dispositionATS,
            Type: type,
            Brand: brand,
            UpTime: uptime,
            GroupIndex: groupindex,
            LoadCurrentQID: loadcurrentQID,
            SubDevice: subdevice,
            FileName: filename,
          };
          // console.log(list);
          let JsonList = JSON.stringify(list);
          // console.log(JsonList);
          useTreeStore.posttreeTest(JsonList).then((res) => {
            // console.log(res);
            if (res == 'error') {
            } else {
              TreeMenuRouteStore.editTreelistseq(dispositionid, list);
              closeModal();
            }
          });
        } else {
          closeModal();
        }
      }
      function closeModalfun() {
        closeModal();
      }

      return {
        register,
        loading,
        handleShow,
        closeModal,
        qdclick,
        closeModalfun,
        Device,
        typejudgment,
        columns1,
        data1,
        AddsubDeviceinfo,
        DelsubDeviceinfo,
        EditsubDeviceinfo,
        openAddsubDeviceinfoModal,
        registerMAddsubDeviceinfo,
        openEditsubDeviceinfoModal,
        registerMEditsubDeviceinfo,
      };
    },
  });
</script>
<style scoped></style>

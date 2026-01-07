<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    :title="ModalTitle"
    @visible-change="handleShow"
    :canFullscreen="false"
    :width="ISLedgercfg == true ? width : '30%'"
    :useWrapper="true"
    :minHeight="100"
    wrapClassName="DefaultModal"
    @enter-confirm="qdclick"
  >
    <template v-if="!loading">
      <div style="width: 100%; display: flex" v-if="ISLedgercfg">
        <div :style="'height:350px;'" v-if="currenttreenodetype == 'ntStation'">
          <a-dropdown :trigger="['contextmenu']">
            <div>
              <a-table
                :columns="ZYTableColumn"
                :data-source="ZYStationTableData"
                bordered
                size="small"
                :pagination="false"
                :scroll="{ y: 300 }"
                :customRow="rightClick"
                :row-selection="TablerowSelection"
              >
                <template #bodyCell="{ column, record }">
                  <template v-if="column.dataIndex === 'ZYValue'">
                    <a-select
                      style="width: 200px"
                      v-model:value="record.ZYValue"
                      :options="optionsStationVoltageLevel"
                      v-if="record.ZYName == '电压等级'"
                    />
                    <span v-else>{{ record.ZYValue }}</span>
                  </template>
                </template>
              </a-table>
            </div>
            <template #overlay>
              <a-menu v-if="RecordZY !== null">
                <!-- <a-menu-item  @click="ZYDataJHandle('Add')">添加</a-menu-item> -->
                <a-menu-item @click="ZYDataJHandle('Edit')">编辑</a-menu-item>
                <a-menu-item @click="ZYDataJHandle('Del')">删除</a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </div>
        <div style="height: 350px" v-else>
          <a-dropdown :trigger="['contextmenu']">
            <div>
              <a-table
                :columns="ZYTableColumn"
                :data-source="ZYDeviceTableData"
                bordered
                size="small"
                :pagination="false"
                :scroll="{ y: 300 }"
                :customRow="rightClick"
                :row-selection="TablerowSelection"
              >
                <template #bodyCell="{ column, record }">
                  <template v-if="record.ZYName === '设备类型'">
                    <a-select
                      style="width: 200px"
                      v-model:value="record.ZYValue"
                      :options="optionsDeviceType"
                      v-if="column.dataIndex === 'ZYValue'"
                    />
                  </template>
                  <template v-if="record.ZYName === '设备厂家'">
                    <a-input
                      style="width: 200px"
                      v-if="column.dataIndex === 'ZYValue'"
                      v-model:value="record.ZYValue"
                    />
                  </template>
                  <template v-if="record.ZYName === '电压等级'">
                    <a-input
                      style="width: 200px"
                      v-if="
                        column.dataIndex === 'ZYValue' &&
                        DeviceTypeMap[ZYDeviceTableData[0].ZYValue].indexOf('电池') != -1
                      "
                      v-model:value="record.ZYValue"
                    />
                    <span
                      style="width: 200px"
                      v-if="
                        column.dataIndex === 'ZYValue' &&
                        DeviceTypeMap[ZYDeviceTableData[0].ZYValue].indexOf('电池') == -1
                      "
                      >{{}}</span
                    >
                  </template>
                  <template v-if="record.ZYName === '投运时间'">
                    <a-date-picker
                      style="width: 200px"
                      v-if="column.dataIndex === 'ZYValue'"
                      v-model:value="record.ZYValue"
                      show-time
                    />
                  </template>
                </template>
              </a-table>
            </div>
            <template #overlay>
              <a-menu v-if="RecordZY !== null">
                <!-- <a-menu-item  @click="ZYDataJHandle('Add')">添加</a-menu-item> -->
                <a-menu-item @click="ZYDataJHandle('Edit')">编辑</a-menu-item>
                <a-menu-item @click="ZYDataJHandle('Del')">删除</a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </div>
      </div>
      <div v-else>
        <div style="display: flex; height: 50px; margin-left: 20%; margin-top: 10%">
          <div>电压等级</div>
          <div>
            <a-select
              style="width: 200px; margin-left: 30%"
              v-model:value="stationData.StationVoltageLevel"
              :options="optionsStationVoltageLevel"
            />
          </div>
        </div>
        <div style="display: flex; height: 50px; margin-left: 20%; margin-top: 1%">
          <div>所属地市</div>
          <div>
            <a-input style="width: 200px; margin-left: 30%" v-model:value="stationData.StatinMap" />
          </div>
        </div>
      </div>
    </template>
    <template #footer>
      <div style="display: flex; width: 100%">
        <div style="width: 25%" v-if="ISLedgercfg">
          <a-button @click="ZYDataJHandle('Add')" type="primary">添加</a-button>
          <a-button @click="ZYDataJHandle('Edit')" type="primary">编辑</a-button>
          <a-button @click="ZYDataJHandle('Del')" type="primary">删除</a-button>
        </div>
        <div style="width: 20%; margin-left: 50%" v-if="ISLedgercfg">
          <a-button type="primary" @click="qdclick()">保存</a-button>
          <a-button @click="closeModalfun()">取消</a-button>
        </div>
        <div style="width: 30%; margin-left: 70%" v-else>
          <a-button type="primary" @click="qdclick()">保存</a-button>
          <a-button @click="closeModalfun()">取消</a-button>
        </div>
      </div>
    </template>
    <ModalAddsubDeviceinfo @register="registerMAddsubDeviceinfo" />
    <ModalEditsubDeviceinfo @register="registerMEditsubDeviceinfo" />
  </BasicModal>
  <BasicModal
    title="资源配置"
    :canFullscreen="false"
    v-model:visible="IshowModal"
    :useWrapper="true"
    @visible-change="handleShowModal"
    @enter-confirm="ZYqdclick"
  >
    <div style="width: 100%; height: 100%">
      <div style="width: 100%; height: 15%; display: flex; margin-top: 2%">
        <div style="margin-left: 20%; width: 10%">名称:</div>
        <a-input style="width: 40%; height: 55%; margin-left: 10%" v-model:value="ZYName" />
      </div>
      <div style="width: 100%; height: 15%; display: flex; margin-top: 2%">
        <div style="margin-left: 20%; width: 10%">类型:</div>
        <a-select style="width: 40%; height: 55%; margin-left: 10%" v-model:value="ZYType">
          <a-select-option value="值">值</a-select-option>
          <a-select-option value="字符串">字符串</a-select-option>
          <a-select-option value="布尔值">布尔值</a-select-option>
        </a-select>
      </div>
      <div style="width: 100%; height: 15%; display: flex; margin-top: 2%">
        <div style="margin-left: 20%; width: 10%">值:</div>
        <a-input-number
          :step="0.001"
          style="width: 40%; height: 55%; margin-left: 10%"
          v-model:value="ZYValue"
          v-if="ZYType == '值'"
        />
        <a-input
          style="width: 40%; height: 55%; margin-left: 10%"
          v-model:value="ZYValue"
          v-if="ZYType == '字符串'"
        />
        <a-select
          style="width: 40%; height: 55%; margin-left: 10%"
          v-model:value="ZYValue"
          v-if="ZYType == '布尔值'"
        >
          <a-select-option value="true">是</a-select-option>
          <a-select-option value="false">否</a-select-option>
        </a-select>
      </div>
    </div>

    <template #footer>
      <a-button type="primary" @click="ZYqdclick()">确定</a-button>
      <a-button @click="ZYcloseModal">取消</a-button>
    </template>
  </BasicModal>
</template>
<script lang="ts">
  import { defineComponent, ref, reactive, watch, computed } from 'vue'
  import { BasicModal, useModalInner } from '@/components/Modal'
  import { message, TableColumnsType } from 'ant-design-vue'
  import { useModal } from '@/components/Modal'
  import ModalAddsubDeviceinfo from '@/views/powercomweb/datacfg/managecfg/components/AddsubDeviceinfoModal.vue'
  import ModalEditsubDeviceinfo from '@/views/powercomweb/datacfg/managecfg/components/EditsubDeviceinfoModal.vue'
  import dayjs from 'dayjs'
  import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'
  import { datacfgStore } from '@/views/powercomweb/datacfg/components/datacfg'
  import type { SelectProps } from 'ant-design-vue'
  import { Modal } from 'ant-design-vue'
  import { DeviceTypeMap } from '@/common/common'
  import { ErrorHandle } from '@/common/common'
  export default defineComponent({
    components: { BasicModal, ModalAddsubDeviceinfo, ModalEditsubDeviceinfo },
    props: ['ISLedgercfg', 'selectedRowKeysNode'],
    setup(props) {
      const width = ref('65%')
      const width1 = ref('30%')
      const ISLedgercfg = ref(true)
      const selectedRowKeysNode = ref([]) as any
      const ModalTitle = ref('台账配置')
      const loading = ref(true)
      const [register, { setModalProps, redoModalHeight, closeModal }] = useModalInner()
      const [registerMAddsubDeviceinfo, { openModal: openAddsubDeviceinfoModal }] = useModal()
      const [registerMEditsubDeviceinfo, { openModal: openEditsubDeviceinfoModal }] = useModal()

      const TreeMenuRouteStore = getTreeMenuRouteStore()
      const datacfgInstance = datacfgStore()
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
      ])

      const data1 = ref([]) as any
      // const typebccjudgment = ref(true);
      const Device = reactive({
        Type: [],
        Brand: '',
        UpTime: undefined,
        GroupIndex: null,
      }) as any
      const currenttreenodetype = ref()

      const optionsStationVoltageLevel = ref<SelectProps['options']>([
        { value: 'vlUltraHigh', label: '特高压变电站' },
        { value: 'vl500kV', label: '500kV变电站' },
        { value: 'vl220kV', label: '220kV变电站' },
        { value: 'vl110kV', label: '110kV变电站' },
        { value: 'vl35kV', label: '35kV变电站' },
        { value: 'vlPowerPlant', label: '电厂通信站' },
        { value: 'vlIndividual', label: '独立通信站' },
        { value: 'vlPhotovoltaic', label: '光伏站' },
        { value: 'vlWindPlant', label: '风电站' },
        { value: 'vlLocal', label: '县局' },
        { value: 'vlUserStation', label: '用户站' },
        { value: 'VlNULL', label: '其他' },
      ]) as any
      const DeviceType = ref()
      const optionsDeviceType = ref<SelectProps['options']>([
        { value: '700', label: '700|整流电源' },
        { value: '701', label: '701|蓄电池组' },
        { value: '702', label: '702|太阳能电源' },
        { value: '703', label: '703|交流配电屏' },
        { value: '704', label: '704|交直流配电屏' },
        { value: '705', label: '705|直流配电屏' },
        { value: '706', label: '706|UPS电源' },
        { value: '707', label: '707|直流变换电源' },
        { value: '708', label: '708|其他电源设备' },
        { value: '211', label: '211|机房辅助设备' },
        { value: '710', label: '710|监控设备' },
        { value: '711', label: '711|整流模块' },
        { value: '712', label: '712|UPS模块' },
        { value: '713', label: '713|DC/DC 模块' },
        { value: '714', label: '714|蓄电池单体' },
        { value: '715', label: '715|其他电源模块' },
        { value: '0', label: '其他' },
      ]) as any
      const DeviceBrand = ref()
      const DeviceVolLvl = ref()
      const stationData = ref({
        StationVoltageLevel: '',
        StatinMap: '',
      })
      const optionsDeviceVolLvl = ref<SelectProps['options']>([
        { value: '2V', label: '2V' },
        { value: '12V', label: '12V' },
      ]) as any
      watch(
        () => data1.value,
        () => {
          redoModalHeight()
        }
      )
      //数据定义
      const RecordZY = ref(null) as any
      const IshowModal = ref(false)
      const ZYStationTableData = ref([]) as any
      const ZYTableColumn = ref([
        {
          title: '名称',
          dataIndex: 'ZYName',
          width: 200,
          ellipsis: true,
          align: 'center',
        },
        {
          title: '类型',
          dataIndex: 'ZYType',
          width: 200,
          ellipsis: true,
          align: 'center',
        },
        {
          title: '值',
          dataIndex: 'ZYValue',
          width: 200,
          ellipsis: true,
          align: 'center',
        },
      ])
      const ZYName = ref('')
      const ZYType = ref('值')
      const ZYValue = ref('')
      let defaultZyCfg = ['电压等级', '设备类型', '设备厂家', '投运时间']
      const rightClick = computed(() => (record) => {
        return {
          onContextmenu: (event) => {
            event.preventDefault()
            if (defaultZyCfg.includes(record.ZYName)) {
              RecordZY.value = null
              state.selectedRowKeys = []
            } else {
              RecordZY.value = record
              SelectRow(record, 2)
            }
          },
          onClick: () => {
            if (defaultZyCfg.includes(record.ZYName)) {
              RecordZY.value = null
              state.selectedRowKeys = []
            } else {
              RecordZY.value = record
              SelectRow(record, 1)
            }
          },
        }
      })
      type Key = string | number
      const state = reactive<{
        selectedRowKeys: Key[]
      }>({
        selectedRowKeys: [],
      })
      const TablerowSelection = computed(() => {
        return {
          // getCheckboxProps: () => ({
          //   style: { display: 'none' },
          // }),
          hideSelectAll: true,
          columnWidth: 50,
          selectedRowKeys: state.selectedRowKeys,
          onChange: (selectedRowKeys) => {
            // console.log(selectedRowKeys)
            // state.selectedRowKeys = selectedRowKeys;
          },
        }
      })
      function SelectRow(data, e) {
        if (e == 1) {
          if (data.key == state.selectedRowKeys[0]) {
            state.selectedRowKeys = []
          } else {
            //if(data.ZYName !== '电压等级' ){
            state.selectedRowKeys = [data.key]
            //}
          }
        } else {
          if (data.key != state.selectedRowKeys[0]) {
            //&& data.ZYName !== '电压等级'
            state.selectedRowKeys = [data.key]
          }
        }
      }
      const ZYDeviceTableData = ref([]) as any
      function handleShow(visible: boolean) {
        if (visible) {
          loading.value = true
          ISLedgercfg.value = props.ISLedgercfg
          const CurrentTreeNode = datacfgInstance.getCurrentTreeNode
          if (ISLedgercfg.value) {
            ModalTitle.value = '台账配置'
            width.value = '65%'
          } else {
            selectedRowKeysNode.value = props.selectedRowKeysNode
            width.value = '35%'
            ModalTitle.value = '电压等级配置'
            const { voltageLevelToCompare, StatinMapToCompare } = IfLevelEqual(
              selectedRowKeysNode.value,
              CurrentTreeNode.children,
              CurrentTreeNode
            ) as any
            stationData.value.StationVoltageLevel = voltageLevelToCompare
            stationData.value.StatinMap = StatinMapToCompare
          }
          setModalProps({ loading: true, confirmLoading: true })

          // typebccjudgment.value = true;
          data1.value = []
          ZYStationTableData.value = []
          ZYDeviceTableData.value = []
          currenttreenodetype.value = CurrentTreeNode.TreeNodeType
          if (currenttreenodetype.value == 'ntStation') {
            //width.value = "70%"; width1.value = "30%"
            //stationData.value.StationVoltageLevel = CurrentTreeNode.TreeNodeResData?.StationVoltageLevel || '500kV变电站';
          }
          if (currenttreenodetype.value == 'ntDevice') {
            ZYDeviceTableData.value = [
              {
                ZYName: '设备类型',
                ZYType: '字符串',
                ZYValue: '0',
                key: 1,
              },
              {
                ZYName: '设备厂家',
                ZYType: '字符串',
                ZYValue: '',
                key: 2,
              },
              {
                ZYName: '电压等级',
                ZYType: '字符串',
                ZYValue: '',
                key: 3,
              },
              {
                ZYName: '投运时间',
                ZYType: '字符串',
                ZYValue: '',
                key: 4,
              },
            ]
            //width.value = "70%"; width1.value = "30%"
            DeviceType.value = CurrentTreeNode.TreeNodeResData?.DeviceType || '其它'
            DeviceBrand.value = CurrentTreeNode.TreeNodeResData?.DeviceBrand || ''
            DeviceVolLvl.value = CurrentTreeNode.TreeNodeResData?.DeviceVolLvl || ''
          }
          if (CurrentTreeNode.TreeNodeResData) {
            FIllZYTable(CurrentTreeNode.TreeNodeResData.EpolicyResourceinfo || {})
          }

          loading.value = false
          setModalProps({ loading: false, confirmLoading: false })
        }
      }
      // 选中的电压等级一样时有初始显示
      function IfLevelEqual(nodes, items, CurrentTreeNode) {
        let voltageLevelToCompare = null as any
        let StatinMapToCompare = null as any
        if (CurrentTreeNode.TreeNodeType == 'ntStation') {
          voltageLevelToCompare =
            CurrentTreeNode.TreeNodeResData?.EpolicyResourceinfo?.VoltageLevel || 'VlNULL'
          StatinMapToCompare = CurrentTreeNode.TreeNodeDisplayTypeData?.StatinMap || ''
        } else {
          for (let node of nodes) {
            for (let item of items) {
              if (node == item.TreeNodeID) {
                if (voltageLevelToCompare === null) {
                  voltageLevelToCompare =
                    item.TreeNodeResData?.EpolicyResourceinfo?.VoltageLevel || 'VlNULL'
                } else if (
                  voltageLevelToCompare !== item.TreeNodeResData?.EpolicyResourceinfo?.VoltageLevel
                ) {
                  voltageLevelToCompare = ''
                }
                if (StatinMapToCompare === null) {
                  StatinMapToCompare = item.TreeNodeDisplayTypeData?.StatinMap || ''
                } else if (StatinMapToCompare !== item.TreeNodeDisplayTypeData?.StatinMap) {
                  StatinMapToCompare = ''
                }
              }
            }
          }
        }

        return { voltageLevelToCompare, StatinMapToCompare }
      }
      function AddsubDeviceinfo() {
        datacfgInstance.createAllsubDevices(data1.value)
        openAddsubDeviceinfoModal(true)
      }
      function DelsubDeviceinfo(record) {
        // console.log(record, data1.value);
        Modal.confirm({
          title: '提示信息',
          content: '请确认是否删除当前子设备!',
          onOk() {
            for (let i = 0; i < data1.value.length; i++) {
              if (data1.value[i].Name == record.Name) {
                data1.value.splice(i, 1)
                break
              }
            }
          },
          class: 'DefaultConfirm',
        })
        // console.log(data1.value);
      }
      function EditsubDeviceinfo(record) {
        datacfgInstance.createCurrentsubDevice(record.subDevice)
        // console.log(record);
        setTimeout(() => {
          openEditsubDeviceinfoModal(true)
        }, 10)
      }

      datacfgInstance.$onAction(({ name, args }) => {
        if (name == 'setNewsubDevice' && args.length == 1) {
          setTimeout(() => {
            const subDevice = datacfgInstance.getNewsubDevice
            // console.log(subDevice);
            data1.value.push({
              Name: subDevice.Name,
              subDevice: subDevice,
            })
          }, 10)
        }
        if (name == 'setEditsubDevice' && args.length == 1) {
          setTimeout(() => {
            const subDevice = datacfgInstance.getEditsubDevice
            // console.log(subDevice)
            for (let i = 0; i < data1.value.length; i++) {
              if (data1.value[i].Name == subDevice.Name) {
                data1.value[i].subDevice = subDevice
              }
            }
          }, 10)
        }
      })
      let SetTreeNodeNum = 0
      function qdclick() {
        //ISLedgercfg
        SetTreeNodeNum = 0
        const CurrentTreeNode = datacfgInstance.getCurrentTreeNode
        if (ISLedgercfg.value) {
          if (currenttreenodetype.value == 'ntStation') {
            const treenodeinfo = {
              GroupID: CurrentTreeNode.GroupID,
              DataSetID: CurrentTreeNode.DataSetID,
              TreeNodeID: CurrentTreeNode.TreeNodeID,
              TreeNodeRefObjectID: '',
                  TreeNodePictureFile: '',
              TreeNodeName: CurrentTreeNode.TreeNodeName,
              TreeNodeType: CurrentTreeNode.TreeNodeType,
              TreeNodeDisplayType: CurrentTreeNode.TreeNodeDisplayType,
              TreeNodeDescribe: CurrentTreeNode.TreeNodeDescribe,
              TreeNodeDisplayTypeData: CurrentTreeNode.TreeNodeDisplayTypeData,
              // TreeNodeDisplayTypeData: {
              //   CustomType: CurrentTreeNode.TreeNodeDisplayTypeData.CustomType,
              //   CenterPoint: CurrentTreeNode.TreeNodeDisplayTypeData.CenterPoint,
              //   ZoomScale: CurrentTreeNode.TreeNodeDisplayTypeData.ZoomScale,
              //   SceneUrl: CurrentTreeNode.TreeNodeDisplayTypeData.SceneUrl,
              //   LoadCurrentQID: CurrentTreeNode.TreeNodeDisplayTypeData.LoadCurrentQID,
              //   DispositionATS: CurrentTreeNode.TreeNodeDisplayTypeData.capacityname,
              //   InputNumber: CurrentTreeNode.TreeNodeDisplayTypeData.inputnum,
              //   ModuleNumber: CurrentTreeNode.TreeNodeDisplayTypeData.modulenum,
              //   DCscreenNumber: CurrentTreeNode.TreeNodeDisplayTypeData.DCscreennum,
              //   Humidity: CurrentTreeNode.TreeNodeDisplayTypeData.Humidity,
              //   Temperature: CurrentTreeNode.TreeNodeDisplayTypeData.Temperature,
              //   PowerOutputCurrent: CurrentTreeNode.TreeNodeDisplayTypeData.PowerOutputCurrent,
              //   PowerOutputVoltage: CurrentTreeNode.TreeNodeDisplayTypeData.PowerOutputVoltage,
              // },
              TreeNodeResData: {
                // Type: CurrentTreeNode.TreeNodeResData.Type,
                // Brand: CurrentTreeNode.TreeNodeResData.Brand,
                // UpTime: CurrentTreeNode.TreeNodeResData.UpTime,
                // GroupIndex: CurrentTreeNode.TreeNodeResData.GroupIndex,
                // SubDevice: CurrentTreeNode.TreeNodeResData.SubDevice,
                // StationVoltageLevel: stationData.value.StationVoltageLevel,
                // DeviceType: CurrentTreeNode.TreeNodeResData.DeviceType,
                // DeviceBrand: CurrentTreeNode.TreeNodeResData.DeviceBrand,
                // DeviceVolLvl: CurrentTreeNode.TreeNodeResData.DeviceVolLvl,
                EpolicyResourceinfo: OrganizationZYdata() || '',
              },
              TreeNodeRegionData: CurrentTreeNode.TreeNodeRegionData,
            }
            SetTreeNode(CurrentTreeNode, treenodeinfo)
          } else if (currenttreenodetype.value == 'ntDevice') {
            const treenodeinfo = {
              GroupID: CurrentTreeNode.GroupID,
              DataSetID: CurrentTreeNode.DataSetID,
              TreeNodeID: CurrentTreeNode.TreeNodeID,
              TreeNodeRefObjectID: '',
                  TreeNodePictureFile: '',
              TreeNodeName: CurrentTreeNode.TreeNodeName,
              TreeNodeType: CurrentTreeNode.TreeNodeType,
              TreeNodeDisplayType: CurrentTreeNode.TreeNodeDisplayType,
              TreeNodeDescribe: CurrentTreeNode.TreeNodeDescribe,
              TreeNodeDisplayTypeData: CurrentTreeNode.TreeNodeDisplayTypeData,
              // TreeNodeDisplayTypeData: {
              //   CustomType: CurrentTreeNode.TreeNodeDisplayTypeData.CustomType,
              //   CenterPoint: CurrentTreeNode.TreeNodeDisplayTypeData.CenterPoint,
              //   ZoomScale: CurrentTreeNode.TreeNodeDisplayTypeData.ZoomScale,
              //   SceneUrl: CurrentTreeNode.TreeNodeDisplayTypeData.SceneUrl,
              //   LoadCurrentQID: CurrentTreeNode.TreeNodeDisplayTypeData.LoadCurrentQID,
              //   DispositionATS: CurrentTreeNode.TreeNodeDisplayTypeData.capacityname,
              //   InputNumber: CurrentTreeNode.TreeNodeDisplayTypeData.inputnum,
              //   ModuleNumber: CurrentTreeNode.TreeNodeDisplayTypeData.modulenum,
              //   DCscreenNumber: CurrentTreeNode.TreeNodeDisplayTypeData.DCscreennum,
              //   Humidity: CurrentTreeNode.TreeNodeDisplayTypeData.Humidity,
              //   Temperature: CurrentTreeNode.TreeNodeDisplayTypeData.Temperature,
              //   PowerOutputCurrent: CurrentTreeNode.TreeNodeDisplayTypeData.PowerOutputCurrent,
              //   PowerOutputVoltage: CurrentTreeNode.TreeNodeDisplayTypeData.PowerOutputVoltage,
              // },
              TreeNodeResData: {
                // Type: CurrentTreeNode.TreeNodeResData.Type,
                // Brand: CurrentTreeNode.TreeNodeResData.Brand,
                // UpTime: CurrentTreeNode.TreeNodeResData.UpTime,
                // GroupIndex: CurrentTreeNode.TreeNodeResData.GroupIndex,
                // SubDevice: CurrentTreeNode.TreeNodeResData.SubDevice,
                // StationVoltageLevel: stationData.value.StationVoltageLevel,
                // DeviceType: DeviceType.value,
                // DeviceBrand: DeviceBrand.value,
                // DeviceVolLvl: DeviceVolLvl.value,
                EpolicyResourceinfo: OrganizationZYdata() || '',
              },
              TreeNodeRegionData: CurrentTreeNode.TreeNodeRegionData,
            }
            SetTreeNode(CurrentTreeNode, treenodeinfo)
          } else {
            const CurrentTreeNode = datacfgInstance.getCurrentTreeNode
            const treenodeinfo = {
              GroupID: CurrentTreeNode.GroupID,
              DataSetID: CurrentTreeNode.DataSetID,
              TreeNodeRefObjectID: '',
                  TreeNodePictureFile: '',
              TreeNodeID: CurrentTreeNode.TreeNodeID,
              TreeNodeName: CurrentTreeNode.TreeNodeName,
              TreeNodeType: CurrentTreeNode.TreeNodeType,
              TreeNodeDisplayType: CurrentTreeNode.TreeNodeDisplayType,
              TreeNodeDescribe: CurrentTreeNode.TreeNodeDescribe,
              TreeNodeDisplayTypeData: CurrentTreeNode.TreeNodeDisplayTypeData,
              TreeNodeResData: {
                EpolicyResourceinfo: OrganizationZYdata() || '',
              },
              TreeNodeRegionData: CurrentTreeNode.TreeNodeRegionData,
            }
            SetTreeNode(CurrentTreeNode, treenodeinfo)
          }
        } else {
          // 遍历传入的选中数据key查找节点
          selectedRowKeysNode.value.forEach((node) => {
            CurrentTreeNode.children.forEach((item) => {
              if (node == item.TreeNodeID) {
                if (!item.TreeNodeResData.EpolicyResourceinfo) {
                  item.TreeNodeResData.EpolicyResourceinfo = {}
                }
                if (stationData.value.StationVoltageLevel) {
                  item.TreeNodeResData.EpolicyResourceinfo.VoltageLevel =
                  stationData.value.StationVoltageLevel //stationData.value.StationVoltageLevel == ""?item.TreeNodeResData.EpolicyResourceinfo.VoltageLevel:stationData.value.StationVoltageLevel;
                }
                if (stationData.value.StatinMap) {
                  item.TreeNodeDisplayTypeData.StatinMap = stationData.value.StatinMap //""?item.TreeNodeDisplayTypeData.StatinMap:stationData.value.StatinMap
                }
                const treenodeinfo = {
                  GroupID: item.GroupID,
                  DataSetID: item.DataSetID,
                  TreeNodeRefObjectID: '',
                  TreeNodePictureFile: '',
                  TreeNodeID: item.TreeNodeID,
                  TreeNodeName: item.TreeNodeName,
                  TreeNodeType: item.TreeNodeType,
                  TreeNodeDisplayType: item.TreeNodeDisplayType,
                  TreeNodeDescribe: item.TreeNodeDescribe,
                  TreeNodeDisplayTypeData: item.TreeNodeDisplayTypeData,
                  TreeNodeResData: item.TreeNodeResData,
                  TreeNodeRegionData: item.TreeNodeRegionData,
                }
                SetTreeNode(item, treenodeinfo)
              }
            })
          })
        }
      }

      function SetTreeNode(CurrentTreeNode, treenodeinfo) {
        TreeMenuRouteStore.EditTreeNode(treenodeinfo)
          .then(() => {
            TreeMenuRouteStore.EditLocalMenageTreeInfo(
              treenodeinfo,
              'Edit',
              CurrentTreeNode.TreeNodeID
            )
            if (ISLedgercfg.value) {
              message.success({ content: '配置成功', key: '1' })
            } else {
              SetTreeNodeNum = SetTreeNodeNum + 1
              message.loading({ content: '正在设置中......', key: '1' })
              if (SetTreeNodeNum === selectedRowKeysNode.value.length) {
                message.success({ content: '配置成功', key: '1' })
                //message.destroy();
              }
            }
            closeModal()
          })
          .catch((err) => {
            ErrorHandle(err)
          })
      }
      function closeModalfun() {
        Modal.confirm({
          title: '确认取消吗？',
          class: 'tips-modal',
          onOk() {closeModal()}
        })
      }
      //-----资源信息配置 得去区分节点类型
      let RecordZYCZtype = 'Add'
      function ZYDataJHandle(type) {
        RecordZYCZtype = type
        if (type == 'Edit') {
          if (RecordZY.value == null) {
            message.info('请先选中你要编辑的内容！！！')
            return
          }
          IshowModal.value = true
          ZYName.value = RecordZY.value.ZYName
          ZYType.value = RecordZY.value.ZYType
          let FinallZYvalue = '' as any
          if (RecordZY.value.ZYType == '布尔值') {
            FinallZYvalue = RecordZY.value.ZYValue == '是' ? 'true' : 'false'
          } else {
            FinallZYvalue = RecordZY.value.ZYValue
          }
          ZYValue.value = FinallZYvalue
        } else if (type == 'Add') {
          //需要区分节点类型来添加默认资源
          ZYName.value = ''
          ZYType.value = ''
          ZYValue.value = ''
          IshowModal.value = true
        } else {
          if (RecordZY.value == null) {
            message.info('请先选中你要删除的内容！！！')
            return
          }
          Modal.confirm({
            title: '提示信息',
            content: '请确认是否删除当前信息!',
            onOk() {
              if (currenttreenodetype.value == 'ntStation') {
                for (let i = 0; i < ZYStationTableData.value.length; i++) {
                  if (RecordZY.value.key == ZYStationTableData.value[i].key) {
                    ZYStationTableData.value.splice(i, 1)
                    break
                  }
                }
              } else {
                for (let i = 0; i < ZYDeviceTableData.value.length; i++) {
                  if (RecordZY.value.key == ZYDeviceTableData.value[i].key) {
                    ZYDeviceTableData.value.splice(i, 1)
                    break
                  }
                }
              }

              RecordZY.value == null
            },
            class: 'DefaultConfirm',
          })
        }
      }

      function handleShowModal(visible) {
        if (!visible) {
          IshowModal.value = false
        }
      }
      function ZYqdclick() {
        //得去区分节点类型
        if (currenttreenodetype.value == 'ntStation') {
          let zyname = ZYStationTableData.value.map((item) => item.ZYName)
          if (RecordZYCZtype == 'Add') {
            if (ZYName.value === '' || ZYType.value === '' || ZYValue.value === '') {
              message.info('添加失败，内容不允许为空')
              return
            }
            if (zyname.includes(ZYName.value)) {
              message.error('添加失败，资源名称重复')
              return
            }
            let TableKey = null as any
            if (ZYStationTableData.value.length > 0) {
              let Key = ZYStationTableData.value.map((item) => item.key)
              TableKey = Math.max(...Key) + 1
            } else {
              TableKey = 1
            }
            let FinallZYvalue = '' as any
            if (ZYType.value == '布尔值') {
              FinallZYvalue = ZYValue.value == 'true' ? '是' : '否'
            } else {
              FinallZYvalue = ZYValue.value
            }
            ZYStationTableData.value.push({
              ZYName: ZYName.value,
              ZYType: ZYType.value,
              ZYValue: FinallZYvalue,
              key: TableKey,
            })
            message.success('添加成功')
          } else if (RecordZYCZtype == 'Edit') {
            let zyname = ZYStationTableData.value.map((item) => {
              if (item.ZYName !== RecordZY.value.ZYName) {
                return item.ZYName
              }
            })
            if (zyname.includes(ZYName.value)) {
              message.error('编辑失败，资源名称重复')
              return
            }
            for (let i = 0; i < ZYStationTableData.value.length; i++) {
              if (RecordZY.value.key == ZYStationTableData.value[i].key) {
                let FinallZYvalue = '' as any
                if (ZYType.value == '布尔值') {
                  FinallZYvalue = ZYValue.value == 'true' ? '是' : '否'
                } else {
                  FinallZYvalue = ZYValue.value
                }
                ZYStationTableData.value[i].ZYName = ZYName.value
                ZYStationTableData.value[i].ZYType = ZYType.value
                ZYStationTableData.value[i].ZYValue = FinallZYvalue
                message.success('编辑成功')
                break
              }
            }
            RecordZY.value == null
          }
        } else {
          let zyname = ZYDeviceTableData.value.map((item) => item.ZYName)
          if (RecordZYCZtype == 'Add') {
            if (ZYName.value === '' || ZYType.value === '' || ZYValue.value === '') {
              message.info('添加失败，内容不允许为空')
              return
            }
            if (zyname.includes(ZYName.value)) {
              message.error('添加失败，资源名称重复')
              return
            }
            let TableKey = null as any
            if (ZYDeviceTableData.value.length > 0) {
              let Key = ZYDeviceTableData.value.map((item) => item.key)
              TableKey = Math.max(...Key) + 1
            } else {
              TableKey = 1
            }
            let FinallZYvalue = '' as any
            if (ZYType.value == '布尔值') {
              FinallZYvalue = ZYValue.value == 'true' ? '是' : '否'
            } else {
              FinallZYvalue = ZYValue.value
            }
            ZYDeviceTableData.value.push({
              ZYName: ZYName.value,
              ZYType: ZYType.value,
              ZYValue: FinallZYvalue,
              key: TableKey,
            })
            message.success('添加成功')
          } else if (RecordZYCZtype == 'Edit') {
            let zyname = ZYDeviceTableData.value.map((item) => {
              if (item.ZYName !== RecordZY.value.ZYName) {
                return item.ZYName
              }
            })
            if (zyname.includes(ZYName.value)) {
              message.error('编辑失败，资源名称重复')
              return
            }
            for (let i = 0; i < ZYDeviceTableData.value.length; i++) {
              if (RecordZY.value.key == ZYDeviceTableData.value[i].key) {
                let FinallZYvalue = '' as any
                if (ZYType.value == '布尔值') {
                  FinallZYvalue = ZYValue.value == 'true' ? '是' : '否'
                } else {
                  FinallZYvalue = ZYValue.value
                }
                ZYDeviceTableData.value[i].ZYName = ZYName.value
                ZYDeviceTableData.value[i].ZYType = ZYType.value
                ZYDeviceTableData.value[i].ZYValue = FinallZYvalue
                message.success('编辑成功')
                break
              }
            }
            RecordZY.value == null
          }
        }
      }
      function ZYcloseModal() {
        Modal.confirm({
          title: '确认取消吗？',
          class: 'tips-modal',
          onOk() {
            IshowModal.value = false
          }
        })
      }
      //资源数据组织 区分类型
      function OrganizationZYdata() {
        let EpolicyResourceinfo = {} as any
        if (currenttreenodetype.value == 'ntStation') {
          ZYStationTableData.value.forEach((item) => {
            if (item.ZYName == '电压等级') {
              EpolicyResourceinfo['VoltageLevel'] = item.ZYValue
            } else {
              EpolicyResourceinfo[item.ZYName] = item.ZYValue
            }
          })
        } else {
          ZYDeviceTableData.value.forEach((item) => {
            if (item.ZYName == '设备类型') {
              EpolicyResourceinfo['DeviceType'] = item.ZYValue
            } else if (item.ZYName == '设备厂家') {
              EpolicyResourceinfo['DeviceBand'] = item.ZYValue
            } else if (item.ZYName == '投运时间') {
              EpolicyResourceinfo['DeviceRunTime'] =
                item.ZYValue !== '' ? item.ZYValue.format('YYYY-MM-DD HH:mm:ss') : ''
            } else if (item.ZYName == '电压等级') {
              if (DeviceTypeMap[EpolicyResourceinfo['DeviceType']].indexOf('电池') != -1) {
                EpolicyResourceinfo['DeviceBatteryVlevel'] =
                  item.ZYValue.indexOf('v') == -1 && item.ZYValue.indexOf('V')
                    ? item.ZYValue + 'V'
                    : item.ZYValue + 'V'
              }
            } else {
              EpolicyResourceinfo[item.ZYName] = item.ZYValue
            }
          })
        }
        return EpolicyResourceinfo
      }
      //填充资源信息表格
      function FIllZYTable(data) {
        state.selectedRowKeys = []
        const keys = Object.keys(data)
        if (keys.length > 0) {
          for (let i = 0; i < keys.length; i++) {
            let zy_Value = '' as any
            let zy_Type = '' as any
            if (typeof data[keys[i]] == 'number') {
              zy_Value = data[keys[i]]
              zy_Type = '值'
            } else if (typeof data[keys[i]] == 'boolean') {
              zy_Value = data[keys[i]] == true ? '是' : '否'
              zy_Type = '布尔值'
            } else {
              zy_Value = data[keys[i]]
              zy_Type = '字符串'
            }
            FIllZYTableByType(keys[i], zy_Type, zy_Value, i)
            if (i == keys.length - 1) {
              FillDefaultZY(keys)
            }
          }
        } else {
          FillDefaultZY([])
        }
      }
      function FIllZYTableByType(keysi, zy_Type, zy_Value, i) {
        if (currenttreenodetype.value == 'ntStation') {
          if (keysi == 'VoltageLevel') {
            ZYStationTableData.value.push({
              ZYName: '电压等级',
              ZYType: zy_Type,
              ZYValue: zy_Value,
              key: i + 1,
            })
          } else {
            ZYStationTableData.value.push({
              ZYName: keysi,
              ZYType: zy_Type,
              ZYValue: zy_Value,
              key: i + 1,
            })
          }
        } else {
          //if(currenttreenodetype.value == 'ntDevice')
          if (keysi == 'DeviceType') {
            ZYDeviceTableData.value[0].ZYType = zy_Type
            ZYDeviceTableData.value[0].ZYValue = zy_Value
          } else if (keysi == 'DeviceBand') {
            ZYDeviceTableData.value[1].ZYType = zy_Type
            ZYDeviceTableData.value[1].ZYValue = zy_Value
          } else if (keysi == 'DeviceRunTime') {
            ZYDeviceTableData.value[3].ZYType = zy_Type
            if (zy_Value == '' || zy_Value == undefined || zy_Value == null) {
              ZYDeviceTableData.value[3].ZYValue = ''
            } else {
              ZYDeviceTableData.value[3].ZYValue = dayjs(zy_Value, 'YYYY-MM-DD HH:mm:ss')
            }
          } else if (keysi == 'DeviceBatteryVlevel') {
            ZYDeviceTableData.value[2].ZYType = zy_Type
            ZYDeviceTableData.value[2].ZYValue = zy_Value
          } else {
            let Key = 1
            if (ZYDeviceTableData.value.length > 0) {
              Key = Math.max(...ZYDeviceTableData.value.map((item) => item.key)) + 1
            } else {
              Key = 1
            }
            ZYDeviceTableData.value.push({
              ZYName: keysi,
              ZYType: zy_Type,
              ZYValue: zy_Value,
              key: Key,
            })
          }
        }
      }
      //台账默认资源填充只是用于站层添加默认
      function FillDefaultZY(keys) {
        if (currenttreenodetype.value == 'ntStation') {
          if (keys.length > 0) {
            //但是没有找到 StationVoltageLevel
            let TableKey = Math.max(...ZYStationTableData.value.map((item) => item.key))
            if (!keys.includes('VoltageLevel')) {
              ZYStationTableData.value.push({
                ZYName: '电压等级',
                ZYType: '字符串',
                ZYValue: '500KV变电站',
                key: TableKey + 1,
              })
            }
          } else {
            ZYStationTableData.value.push({
              ZYName: '电压等级',
              ZYType: '字符串',
              ZYValue: '其他',
              key: 1,
            })
          }
        }
      }
      return {
        ZYqdclick,
        register,
        loading,
        handleShow,
        closeModal,
        qdclick,
        closeModalfun,
        Device,
        // typebccjudgment,
        columns1,
        data1,
        IfLevelEqual,
        AddsubDeviceinfo,
        DelsubDeviceinfo,
        EditsubDeviceinfo,
        openAddsubDeviceinfoModal,
        registerMAddsubDeviceinfo,
        openEditsubDeviceinfoModal,
        registerMEditsubDeviceinfo,
        currenttreenodetype,
        optionsStationVoltageLevel,
        DeviceType,
        optionsDeviceType,
        DeviceBrand,
        DeviceVolLvl,
        optionsDeviceVolLvl,
        ZYStationTableData,
        ZYTableColumn,
        ZYName,
        ZYType,
        ZYValue,
        ZYDataJHandle,
        IshowModal,
        handleShowModal,
        rightClick,
        TablerowSelection,
        width,
        width1,
        ZYcloseModal,
        RecordZY,
        ZYDeviceTableData,
        ISLedgercfg,
        selectedRowKeysNode,
        ModalTitle,
        DeviceTypeMap,
        stationData,
      }
    },
  })
</script>
<style scoped></style>

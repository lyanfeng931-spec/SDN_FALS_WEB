<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="添加节点"
    @visible-change="handleShow"
    wrapClassName="DefaultModal"
    :centered="true"
    :canFullscreen="false"
    @enter-confirm="qdclick"
  >
    <!-- 默认配置--->
    <div style="margin-top: 2%">
      <div style="display: flex">
        <a-input class="lhx_AddTreeNodeModallx" value="父节点ID" onfocus="this.blur()" />
        <a-input class="lhx_AddTreeNodeModalnr" v-model:value="data.TreeNodeParentID" disabled />
      </div>
      <div style="display: flex">
        <a-input class="lhx_AddTreeNodeModallx" value="节点名称" onfocus="this.blur()" />
        <a-input
          class="lhx_AddTreeNodeModalnr"
          v-model:value="data.TreeNodeName"
          tabindex="1"
          ref="FirstInput"
        />
      </div>
      <div style="display: flex">
        <a-input class="lhx_AddTreeNodeModallx" value="节点类型" onfocus="this.blur()" />
        <a-select
          class="lhx_AddTreeNodeModalnr2"
          v-model:value="data.TreeNodeType"
          :options="optionsTreeNodeType"
          tabindex="2"
          @change="handleTreeNodeTypeChange"
        />
      </div>
      <!-- <div style="display:flex;display:none" v-if="TreeNodeType == 'ntDevice'">
          <a-input class="lhx_AddTreeNodeModallx" value="节点显示类型" onfocus="this.blur()" />
          <a-select
            class="lhx_AddTreeNodeModalnr2"
            v-model:value="TreeNodeDisplayType"
            :options="optionsTreeNodeDisplayType"
          />
        </div> -->
    </div>
    <div v-if="['ntStation'].includes(data.TreeNodeType)">
      <div style="display: flex; margin-top: -1px">
        <a-input class="lhx_AddTreeNodeModallx" value="经纬度" onfocus="this.blur()" />
        <div style="display: inline-block; border: 1px solid white; height: 30px; width: 240px;">
          <a-input style="width: 10px; margin: 0; border: 0; padding: 0" onfocus="this.blur()" />
          {{ `[`
          }}<a-input
            class="lhx_AddTreeNodeModalnr5"
            v-model:value="data.CenterPoint1"
            tabindex="3"
          />
          {{ `,`
          }}<a-input
            class="lhx_AddTreeNodeModalnr5"
            v-model:value="data.CenterPoint2"
            tabindex="4"
          />
          {{ `]` }}
          <a-input style="width: 10px; margin: 0; border: 0; padding: 0" onfocus="this.blur()" />
        </div>
      </div>
      <div style="display: flex">
        <a-input class="lhx_AddTreeNodeModallx" value="所属地市" onfocus="this.blur()" />
        <a-input class="lhx_AddTreeNodeModalnr" v-model:value="data.StatinMap" tabindex="5" />
      </div>
      <div style="display: flex">
        <a-input class="lhx_AddTreeNodeModallx" value="场景地址" onfocus="this.blur()" />
        <a-input class="lhx_AddTreeNodeModalnr" v-model:value="data.SceneUrl" tabindex="6" />
      </div>
    </div>
    <div v-if="['ntRoom'].includes(data.TreeNodeType)">
      <div style="display: flex">
        <a-input class="lhx_AddTreeNodeModallx" value="场景地址" onfocus="this.blur()" />
        <a-input class="lhx_AddTreeNodeModalnr" v-model:value="data.SceneUrl" tabindex="3" />
      </div>
      <div style="display: flex">
        <a-input class="lhx_AddTreeNodeModallx" value="机房图文件名" onfocus="this.blur()" />
        <a-input class="lhx_AddTreeNodeModalnr" v-model:value="data.TreeNodePictureFile" tabindex="4" />
      </div>
    </div>
    <div v-if="data.TreeNodeType == 'ntArea'">
      <div style="display: flex">
        <a-input class="lhx_AddTreeNodeModallx" value="地图文件名" onfocus="this.blur()" />
        <a-input class="lhx_AddTreeNodeModalnr" v-model:value="data.filename" tabindex="3" />
      </div>
    </div>
    <div v-if="data.TreeNodeType == 'ntDevice' && CustomType == 'OlineVideo'">
      <a-input class="lhx_AddTreeNodeModallx" value="视频设备名称" onfocus="this.blur()" />
      <a-input class="lhx_AddTreeNodeModalnr" v-model:value="V_DeviceName" tabindex="3" />
      <a-input class="lhx_AddTreeNodeModallx" value="视频设备类型" onfocus="this.blur()" />
      <a-select v-model:value="V_DeviceType" class="lhx_AddTreeNodeModalnr2">
        <a-select-option value="HikVisionDevice" tabindex="4">海康设备</a-select-option>
      </a-select>
      <a-input class="lhx_AddTreeNodeModallx" value="视频设备IP" onfocus="this.blur()" />
      <a-input class="lhx_AddTreeNodeModalnr" v-model:value="V_DeviceIPAddress" tabindex="5" />
      <a-input class="lhx_AddTreeNodeModallx" value="视频设备端口" onfocus="this.blur()" />
      <a-input class="lhx_AddTreeNodeModalnr" v-model:value="V_DevicePort" tabindex="6" />
      <a-input class="lhx_AddTreeNodeModallx" value="视频设备用户名" onfocus="this.blur()" />
      <a-input class="lhx_AddTreeNodeModalnr" v-model:value="V_DeviceUsername" tabindex="7" />
      <a-input class="lhx_AddTreeNodeModallx" value="视频设备密码" onfocus="this.blur()" />
      <a-input class="lhx_AddTreeNodeModalnr" v-model:value="V_DevicePassword" />
      <a-input class="lhx_AddTreeNodeModallx" value="视频设备描述" onfocus="this.blur()" />
      <a-input class="lhx_AddTreeNodeModalnr" v-model:value="V_DeviceDescribe" tabindex="8" />
      <a-input class="lhx_AddTreeNodeModallx" value="是否启用视频设备" onfocus="this.blur()" />
      <a-select v-model:value="V_DeviceEnable" class="lhx_AddTreeNodeModalnr2">
        <a-select-option value="true" tabindex="9">启用</a-select-option>
        <a-select-option value="false" tabindex="10">不启用</a-select-option>
      </a-select>
    </div>
    <div v-if="data.TreeNodeType === 'ntDevice'" style="display: flex">
      <a-input class="lhx_AddTreeNodeModallx" value="设备标识名称" onfocus="this.blur()" />
      <a-input class="lhx_AddTreeNodeModalnr" v-model:value="data.TreeNodeRefObjectID" tabindex="3" />
    </div>
    <div v-else style="display: flex">
      <a-input class="lhx_AddTreeNodeModallx" value="描述" onfocus="this.blur()" />
      <a-input class="lhx_AddTreeNodeModalnr" v-model:value="data.TreeNodeDescribe" tabindex="3" />
    </div>

    <!--目前不再使用的配置--->
    <div id="类型数据">
      <!-- <a-input-group compact v-if="TreeNodeType == 'ntDevice'">
          <a-input class="lhx_AddTreeNodeModallx" value="自定义设备" onfocus="this.blur()" />
          <a-select
            class="lhx_AddTreeNodeModalnr2"
            v-model:value="CustomType"
            :options="optionsCustomType"
          />
        </a-input-group> -->
      <!-- <div v-if="['ntStation'].includes(TreeNodeType)">
          <a-input class="lhx_AddTreeNodeModallx" value="经纬度" onfocus="this.blur()" />
          <div style="display: inline-block; border: 1px solid white;height:30px">
            <a-input style="width: 10px; margin: 0; border: 0; padding: 0" onfocus="this.blur()" />
            {{ `[` }}<a-input class="lhx_AddTreeNodeModalnr5" v-model:value="CenterPoint1" />
            {{ `,` }}<a-input class="lhx_AddTreeNodeModalnr5" v-model:value="CenterPoint2" />
            {{ `]` }}
            <a-input style="width: 10px; margin: 0; border: 0; padding: 0" onfocus="this.blur()" />
          </div>
          <div style="display:flex">
            <a-input class="lhx_AddTreeNodeModallx" value="所属地市" onfocus="this.blur()" />
            <a-input class="lhx_AddTreeNodeModalnr" v-model:value="StatinMap" />
           </div>
           <div style="display:flex">
            <a-input class="lhx_AddTreeNodeModallx" value="场景地址" onfocus="this.blur()" />
            <a-input class="lhx_AddTreeNodeModalnr" v-model:value="SceneUrl" />
           </div>
        </div>
        <div v-if="['ntRoom'].includes(TreeNodeType)">
          <div style="display:flex">
            <a-input class="lhx_AddTreeNodeModallx" value="场景地址" onfocus="this.blur()" />
            <a-input class="lhx_AddTreeNodeModalnr" v-model:value="SceneUrl" />
          </div>
        </div>
       
        <div v-if="TreeNodeDisplayType == 'dtMap'">
          <a-input class="lhx_AddTreeNodeModallx" value="变焦比例" onfocus="this.blur()" />
          <a-input class="lhx_AddTreeNodeModalnr" v-model:value="ZoomScale" />
        </div>
        
        <div v-if="CustomType == 'BatteryCheckCapacity'">
          <a-input
            class="lhx_AddTreeNodeModallx"
            value="负载电流量ID"
            onfocus="this.blur()"
          ></a-input>
          <a-input class="lhx_AddTreeNodeModalnr" v-model:value="LoadCurrentQID"></a-input>
        </div>
        <div v-if="CustomType == 'PowerProtocolMonitor'">
          <a-input-group compact>
            <a-input
              :bordered="false"
              class="lhx_AddTreeNodeModallx"
              value="输入个数"
              onfocus="this.blur()"
            />
            <a-select v-model:value="InputNumber" class="lhx_AddTreeNodeModalnr2">
              <a-select-option v-for="i in 3" :value="i"></a-select-option>
            </a-select>
          </a-input-group>
          <a-input-group compact>
            <a-input
              :bordered="false"
              class="lhx_AddTreeNodeModallx"
              value="模块个数"
              onfocus="this.blur()"
            />
            <a-select v-model:value="ModuleNumber" class="lhx_AddTreeNodeModalnr2">
              <a-select-option v-for="i in 17" :value="i + 1"></a-select-option>
            </a-select>
          </a-input-group>
          <a-input-group compact>
            <a-input
              :bordered="false"
              class="lhx_AddTreeNodeModallx"
              value="直流分配屏个数"
              onfocus="this.blur()"
            />
            <a-select v-model:value="DCscreenNumber" class="lhx_AddTreeNodeModalnr2">
              <a-select-option v-for="i in 3" :value="i"></a-select-option>
            </a-select>
          </a-input-group>
        </div> -->
    </div>
    <div v-if="TreeNodeDisplayType == 'dtMap'">
      <a-input class="lhx_AddTreeNodeModallx" value="变焦比例" onfocus="this.blur()" />
      <a-input class="lhx_AddTreeNodeModalnr" v-model:value="ZoomScale" />
    </div>
    <div v-if="CustomType == 'BatteryCheckCapacity'">
      <a-input class="lhx_AddTreeNodeModallx" value="负载电流量ID" onfocus="this.blur()" />
      <a-input class="lhx_AddTreeNodeModalnr" v-model:value="LoadCurrentQID" />
    </div>
    <div v-if="CustomType == 'PowerProtocolMonitor'">
      <a-input-group compact>
        <a-input
          :bordered="false"
          class="lhx_AddTreeNodeModallx"
          value="输入个数"
          onfocus="this.blur()"
        />
        <a-select v-model:value="InputNumber" class="lhx_AddTreeNodeModalnr2">
          <a-select-option v-for="i in 3" :value="i" />
        </a-select>
      </a-input-group>
      <a-input-group compact>
        <a-input
          :bordered="false"
          class="lhx_AddTreeNodeModallx"
          value="模块个数"
          onfocus="this.blur()"
        />
        <a-select v-model:value="ModuleNumber" class="lhx_AddTreeNodeModalnr2">
          <a-select-option v-for="i in 17" :value="i + 1" />
        </a-select>
      </a-input-group>
      <a-input-group compact>
        <a-input
          :bordered="false"
          class="lhx_AddTreeNodeModallx"
          value="直流分配屏个数"
          onfocus="this.blur()"
        />
        <a-select v-model:value="DCscreenNumber" class="lhx_AddTreeNodeModalnr2">
          <a-select-option v-for="i in 3" :value="i" />
        </a-select>
      </a-input-group>
    </div>
    <template #footer>
      <a-button type="primary" @click="qdclick()" tabindex="90">确定</a-button>
      <a-button @click="onClose" tabindex="91">取消</a-button>
    </template>
  </BasicModal>
</template>
<script lang="ts">
  import { defineComponent, ref, watch } from 'vue'
  import { BasicModal, useModalInner } from '@/components/Modal'
  import { message, Modal } from 'ant-design-vue'
  import type { SelectProps } from 'ant-design-vue'
  import { datacfgStore } from '@/views/powercomweb/datacfg/components/datacfg'
  import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'
  // import { useEcameraStore } from '@/store/modules/VideoCfgStore'
  import { TabKeyKZ } from '@/common/common'
  import { ErrorHandle } from '@/common/common'
import { nanoid } from 'nanoid'
  export default defineComponent({
    components: { BasicModal },
    setup(props, { emit }) {
      const FirstInput = ref(null) as any
      //网络视频设备 数据定义
      const V_DeviceEnable = ref('true') //是否启用视频设备 下拉框
      const V_DeviceType = ref() //视频设备类型 下拉框
      const V_DeviceName = ref() //设备名称
      const V_DeviceIPAddress = ref() //设备IP
      const V_DevicePort = ref() //设备端口
      const V_DeviceUsername = ref() //用户名
      const V_DevicePassword = ref() //密码
      const V_DeviceDescribe = ref() //描述
      //视频存储厂库
      // const cameraStore = useEcameraStore()
      const TreeMenuRouteStore = getTreeMenuRouteStore()
      const loading = ref(true)
      const [register, { setModalProps, closeModal }] = useModalInner()
      const datacfgInstance = datacfgStore()

      const GroupID = ref()
      const DataSetID = ref('')

      const optionsTreeNodeType = ref<SelectProps['options']>() as any
      const TreeNodeDisplayType = ref('dtCustom')
      const optionsTreeNodeDisplayType = ref<SelectProps['options']>() as any

      const CustomType = ref()
      const optionsCustomType = ref<SelectProps['options']>() as any
      const ZoomScale = ref()
      const RegionData = ref()
      const LoadCurrentQID = ref()
      const DispositionATStitle = ref()
      const DispositionATS = ref()
      const InputNumber = ref()
      const ModuleNumber = ref()
      const DCscreenNumber = ref()
      const Humidity = ref()
      const Temperature = ref()
      const PowerOutputCurrent = ref()
      const PowerOutputVoltage = ref()

      const data = ref({
        TreeNodeParentID: '',
        TreeNodeName: '',
        TreeNodeType: '',
        CenterPoint1: '' as any,
        CenterPoint2: '' as any,
        StatinMap: '',
        SceneUrl: '',
        filename: '',
        TreeNodeDescribe: '',
        TreeNodeRefObjectID: '',
        TreeNodePictureFile: '',
      })
      // const originData = ref<any>()
      watch(
        () => data.value.TreeNodeType,
        () => {
          if (data.value.TreeNodeType == 'ntRoot' || data.value.TreeNodeType == 'ntArea') {
            optionsTreeNodeDisplayType.value = [
              { value: 'dtList', label: '列表' },
              { value: 'dtMap', label: '地图' },
              { value: 'dtCustom', label: '自定义' },
            ]
          } else if (
            data.value.TreeNodeType == 'ntStation' ||
            data.value.TreeNodeType == 'ntRoom'
          ) {
            optionsTreeNodeDisplayType.value = [
              { value: 'dtList', label: '列表' },
              { value: 'dt3D', label: '3D' },
              { value: 'dtCustom', label: '自定义' },
            ]
          } else if (data.value.TreeNodeType == 'ntDevice') {
            optionsTreeNodeDisplayType.value = [
              { value: 'dtList', label: '列表' },
              { value: 'dtCustom', label: '自定义' },
            ]
          }
          //TreeNodeDisplayType.value = 'dtList';

          if (data.value.TreeNodeType == 'ntDevice') {
            optionsCustomType.value = [
              //{ value: 'CustomID', label: '指定ID' },
              { value: 'BatteryMonitor', label: '蓄电池采集' },
              { value: 'BatteryCheckCapacity', label: '蓄电池核容' },
              { value: 'AirCondition', label: '空调' },
              { value: 'Enviacquisition', label: '环境采集' },
              { value: 'PowerProtocolMonitor', label: '电源协采' },
              { value: 'PowerDirectMonitor', label: '电源直采' },
              { value: 'ATS', label: 'ATS' },
              // { value: 'doubleATS', label: '双ATS' },
              // { value: 'singleATS', label: '单ATS' },
              // { value: 'NoneATS', label: '无ATS' },
              { value: 'UPS', label: 'UPS' },
              { value: 'OlineVideo', label: '网络视频设备' },
            ]
          }
        }
      )
      watch(
        () => TreeNodeDisplayType.value, //这里监听选择的是自定义还是列表
        () => {
          CustomType.value = ''
        }
      )
      function handleShow(visible: boolean) {
        if (visible) {
          TabKeyKZ(visible, FirstInput)
          loading.value = true
          setModalProps({ loading: true, confirmLoading: true })
          GroupID.value = ''
          data.value.TreeNodeParentID = ''
          data.value.TreeNodeName = ''
          data.value.TreeNodeType = ''
          TreeNodeDisplayType.value = 'dtCustom'
          CustomType.value = ''
          data.value.CenterPoint1 = undefined
          data.value.CenterPoint2 = undefined
          ZoomScale.value = 3000000
          RegionData.value = []
          data.value.SceneUrl = ''
          LoadCurrentQID.value = ''
          DispositionATStitle.value = []
          DispositionATS.value = []
          InputNumber.value = 1
          ModuleNumber.value = 12
          DCscreenNumber.value = 1
          data.value.StatinMap = ''
          Humidity.value = []
          Temperature.value = []
          PowerOutputCurrent.value = []
          PowerOutputVoltage.value = []
          data.value.filename = ''
          data.value.TreeNodeDescribe = ''


          const CurrentTreeNode = datacfgInstance.getCurrentTreeNode
          GroupID.value = CurrentTreeNode.GroupID
          DataSetID.value = CurrentTreeNode.DataSetID
          data.value.TreeNodeParentID = CurrentTreeNode.TreeNodeID
          const CurrentNodeType = CurrentTreeNode.TreeNodeType


          const optionsNodeTypeMaps = {
            //定义节点类型下拉框
            ntRoot: {
              optionsNodeType: [
                { value: 'ntArea', label: '地区' },
                { value: 'ntStation', label: '站' },
                { value: 'ntRoom', label: '机房' },
                { value: 'ntDevice', label: '设备' },
              ],
              defaultNodeType: 'ntArea',
            },
            ntArea: {
              optionsNodeType: [
                { value: 'ntArea', label: '地区' },
                { value: 'ntStation', label: '站' },
                { value: 'ntRoom', label: '机房' },
                { value: 'ntDevice', label: '设备' },
              ],
              defaultNodeType: 'ntStation',
            },
            ntStation: {
              optionsNodeType: [
                { value: 'ntStation', label: '站' },
                { value: 'ntRoom', label: '机房' },
                { value: 'ntDevice', label: '设备' },
              ],
              defaultNodeType: 'ntRoom',
            },
            ntRoom: {
              optionsNodeType: [
                { value: 'ntRoom', label: '机房' },
                { value: 'ntDevice', label: '设备' },
              ],
              defaultNodeType: 'ntDevice',
            },
            ntDevice: {
              optionsNodeType: [{ value: 'ntDevice', label: '设备' }],
              defaultNodeType: 'ntDevice',
            },
          }

          optionsTreeNodeType.value = optionsNodeTypeMaps[CurrentNodeType].optionsNodeType
          data.value.TreeNodeType = optionsNodeTypeMaps[CurrentNodeType].defaultNodeType
          // if (data.value.TreeNodeType === 'ntRoom') {
          //   data.value.TreeNodeRefObjectID = ''
          // } else if (data.value.TreeNodeType === 'ntDevice') {
          data.value.TreeNodeRefObjectID = nanoid(10)
          // }
          loading.value = false

          // originData.value = cloneDeep(data.value)
          setModalProps({ loading: false, confirmLoading: false })
        } else {
          TabKeyKZ(visible, FirstInput)
        }
      }
      function openfile(this: any) {
        this.$refs.fileRef.dispatchEvent(new MouseEvent('click'))
      }
      function fileChange(e) {
        var file = e.target.files[0]
        // console.log(file);
        if (!e || !window.FileReader) return
        let reader = new FileReader()
        reader.onload = (event) => {
          RegionData.value = event.target?.result
          // console.log(typeof event.target?.result, event.target?.result);
        }
        reader.readAsText(file)
      }
      function deletefile() {
        RegionData.value = ''
      }

      async function qdclick() {
        // if (['ntRoom'].includes(data.value.TreeNodeType)) {
          if (data.value.TreeNodePictureFile.endsWith('.svg')) {
            message.error('机房图文件名无需添加.svg后缀')
            return
          }
          if (data.value.TreeNodePictureFile === 'room2DMapTemplate') {
            message.error('禁止使用模板文件名称')
            return
          }
        // }
        if (data.value.CenterPoint2 && (data.value.CenterPoint2 < -90 || data.value.CenterPoint2 > 90)) {
          message.error('纬度范围应为-90~90')
          return
        }
        const addjudgment = ref(true)
        DataSetID.value == '' ||
          data.value.TreeNodeParentID == '' ||
          data.value.TreeNodeName == '' ||
          data.value.TreeNodeType == ''
        if (
          //GroupID.value == '' ||
          //data.value.TreeNodeParentID == '' ||
          data.value.TreeNodeName == ''
          //data.value.TreeNodeType == ''
        ) {
          addjudgment.value = false
        }
        if (addjudgment.value) {
          const treenodeinfo = {
            GroupID: GroupID.value,
            DataSetID: DataSetID.value,
            TreeNodeParentID: data.value.TreeNodeParentID,
            TreeNodeName: data.value.TreeNodeName,
            TreeNodeType: data.value.TreeNodeType,
            TreeNodeDisplayType: TreeNodeDisplayType.value,
            TreeNodeDescribe: data.value.TreeNodeDescribe,
            TreeNodeRefObjectID: data.value.TreeNodeRefObjectID,
            TreeNodePictureFile: data.value.TreeNodePictureFile,
            TreeNodeDisplayTypeData: {
              CustomType: CustomType.value,
              CenterPoint: [
                Number(data.value.CenterPoint1) || 0,
                Number(data.value.CenterPoint2) || 0,
              ],
              SceneUrl: data.value.SceneUrl,
              StatinMap: data.value.StatinMap,
              FileName: data.value.filename,
              SvgFileName: '',
            },
            TreeNodeResData: {
              TreeOlineVideoData: { V_ViedeoID: '' },
              EpolicyResourceinfo: {},
            },
            TreeNodeRegionData: RegionData.value,
          }
          TreeMenuRouteStore.AddTreeNode(treenodeinfo)
            .then((res) => {
              const nodeinfo = {
                DataSetID: DataSetID.value,
                GroupID: GroupID.value,
                TreeNodeID: res.result.TreeNodeID,
                TreeNodeName: data.value.TreeNodeName,
                TreeNodeType: data.value.TreeNodeType,
                TreeNodeDisplayType: TreeNodeDisplayType.value,
                TreeNodeDescribe: data.value.TreeNodeDescribe,
                TreeNodeRefObjectID: data.value.TreeNodeRefObjectID,
                TreeNodePictureFile: data.value.TreeNodePictureFile,
                TreeNodeDisplayTypeData: {
                  CustomType: CustomType.value,
                  CenterPoint: [data.value.CenterPoint1, data.value.CenterPoint2],
                  SceneUrl: data.value.SceneUrl,
                  StatinMap: data.value.StatinMap,
                  FileName: data.value.filename,
                  SvgFileName: '',
                },
                TreeNodeResData: {
                  TreeOlineVideoData: { V_ViedeoID: '' },
                  EpolicyResourceinfo: {},
                },
                TreeNodeRegionData: RegionData.value || [],
              }
              emit('HandleAddNode', nodeinfo)
              TreeMenuRouteStore.EditLocalMenageTreeInfo(
                nodeinfo,
                'Add',
                data.value.TreeNodeParentID
              )
              closeModal()
            })
            .catch((err) => {
              ErrorHandle(err)
            })
        } else {
          message.error('节点名称不能为空！！！')
        }
      }

      function onClose() {
        Modal.confirm({
          title: '确认关闭吗？',
          class: 'tips-modal',
          onOk: () => {
            closeModal()
          },
        })
      }

      function handleTreeNodeTypeChange(value: string) {
        // if (value === 'ntRoom') {
        //   data.value.TreeNodeRefObjectID = ''
        // } else if (value === 'ntDevice') {
        data.value.TreeNodeRefObjectID = nanoid(10)
        // }
      }

      return {
        handleTreeNodeTypeChange,
        register,
        loading,
        handleShow,
        onClose,
        qdclick,
        GroupID,
        optionsTreeNodeType,
        TreeNodeDisplayType,
        optionsTreeNodeDisplayType,
        CustomType,
        optionsCustomType,
        ZoomScale,
        RegionData,
        LoadCurrentQID,
        DispositionATStitle,
        DispositionATS,
        InputNumber,
        ModuleNumber,
        DCscreenNumber,
        Humidity,
        Temperature,
        PowerOutputCurrent,
        PowerOutputVoltage,
        openfile,
        deletefile,
        fileChange,
        V_DeviceEnable,
        V_DeviceType,
        V_DeviceName,
        V_DeviceIPAddress,
        V_DevicePort,
        V_DeviceUsername,
        V_DevicePassword,
        V_DeviceDescribe,
        FirstInput,
        data,
        // originData,
      }
    },
  })
</script>
<style scoped></style>

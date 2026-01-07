<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="模板信息"
    @visible-change="handleShow"
    :canFullscreen="false"
    width="80%"
    :minHeight="710"
    :useWrapper="true"
    wrapClassName="DefaultModal"
    :centered="true"
  >
    <template #closeIcon>
      <CloseOutlined @click="CloseTemModal()" />
    </template>
    <div style="width: 100%; overflow: auto">
      <div class="TemPlateInfo1 DefaultCard">
        <div class="TemPlateInfo11">
          <a-card title="模板参数" :bordered="true" style="height: 100%">
            <div style="display: flex; align-items: center">
              <div style="width: 15%">模板ID:</div>
              <a-input style="width: 80%" :disabled="true" v-model:value="TemID" />
            </div>
            <div style="display: flex; margin-top: 2%; align-items: center">
              <div style="width: 15%">模板名称:</div>
              <a-input style="width: 80%" v-model:value="TemName" ref="FirstInput" tabindex="1" />
            </div>
            <div style="display: flex; margin-top: 2%; align-items: center">
              <div style="width: 15%">模板说明:</div>
              <a-textarea
                v-model:value="TemDes"
                style="width: 80%"
                :auto-size="{ minRows: 1, maxRows: 2 }"
                tabindex="2"
              />
            </div>
            <div style="display: flex; margin-top: 2%; align-items: center">
              <div style="width: 15%">模板类型:</div>
              <a-select ref="select" v-model:value="TemType" style="width: 50%" tabindex="3">
                <a-select-option value="CUSTOM">自定义</a-select-option>
                <a-select-option value="COMPUTED">计算量</a-select-option>
              </a-select>
              <a-button
                v-if="TemType == 'COMPUTED'"
                style="margin-left: 2%"
                type="primary"
                @click="AddCalculatedamount"
                tabindex="89"
                >编辑</a-button
              >
            </div>
          </a-card>
        </div>
        <div class="TemPlateInfo12 DefaultTable" ref="RefTable">
          <a-card title="变量列表" :bordered="true" style="height: 100%">
            <a-dropdown :trigger="['contextmenu']">
              <div style="margin-top: -1%" @contextmenu="handleTableContextmenu">
                <a-table
                  :columns="TableColumn"
                  :data-source="TableData"
                  :pagination="false"
                  size="small"
                  bordered
                  :scroll="{ x: '100%', y: scrollY - 100 }"
                  :customRow="rightTableClick"
                  @resizeColumn="handleResizeColumn"
                  :style="{ height: scrollY - 60 + 'px' }"
                />
              </div>
              <template #overlay v-if="isRowRelated">
                <a-menu>
                  <a-menu-item @click="AddParam">添加变量</a-menu-item>
                  <a-menu-item @click="EditParam">编辑变量</a-menu-item>
                  <a-menu-item @click="DelParam">删除变量</a-menu-item>
                </a-menu>
              </template>
              <template #overlay v-else>
                <a-menu>
                  <a-menu-item @click="AddParam">添加变量</a-menu-item>
                </a-menu>
              </template>
            </a-dropdown>
          </a-card>
        </div>
        <!-- <div class="TemPlateInfo13 不需要">
            <a-card title="处理建议" :bordered="true">
              <a-textarea   style="width:100%;" :auto-size="{ minRows:7.5, maxRows: 7.5 }"></a-textarea>
            </a-card>
          </div> -->
      </div>
      <div class="TemPlateInfo2">
        <div style="width: 90%; color: #1e90ff; margin-left: 0.5%">逻辑表达式:</div>
        <a-textarea
          v-model:value="TemExpression"
          style="width: 99%; margin-left: 0.5%; font-size: 15px; border: 1px solid"
          :auto-size="{ minRows: 16, maxRows: 16 }"
        />
      </div>
    </div>
    <template #footer>
      <a-button type="primary" @click="TemInfosToAllns()" tabindex="90"  v-if="C_temInfo[0] !== 'Add'"
        >应用模板到所有实例</a-button
      >
      <a-button type="primary" @click="GetDefExpression()" tabindex="92">默认表达式</a-button>
      <a-button type="primary" @click="tjclick()" tabindex="91">保存</a-button>
      <a-button type="error" @click="CloseTemModal()" tabindex="93">取消</a-button>
    </template>
  </BasicModal>
  <BasicModal
    title="模板变量配置"
    :canFullscreen="false"
    v-model:visible="IsShowParmModal"
    centered
    :useWrapper="true"
    wrapClassName="DefaultModal"
    @enter-confirm="ParmModal('ok')"
  >
    <div style="width: 520px; height: 200px">
      <div style="display: flex; margin-top: 5%">
        <div style="width: 20%; margin-left: 10%; margin-top: 1%">变量名称:</div>
        <a-input style="width: 50%" v-model:value="M_parmName" />
      </div>
      <div style="display: flex; margin-top: 5%">
        <div style="width: 20%; margin-left: 10%; margin-top: 1%">变量类型:</div>
        <!-- <a-input style="width:50%" v-model:value="M_parmType"></a-input> -->
        <a-select ref="select" v-model:value="M_parmType" style="width: 50%">
          <a-select-option value="ParamRealValue">采集量值</a-select-option>
          <a-select-option value="ParamRealValueArray">采集量数组</a-select-option>
          <a-select-option value="ParamResData">资源量值</a-select-option>
          <a-select-option value="ParamResDataArray">资源量数组</a-select-option>
        </a-select>
      </div>
      <div style="display: flex; margin-top: 5%">
        <div style="width: 20%; margin-left: 10%; margin-top: 1%">描述:</div>
        <a-input style="width: 50%" v-model:value="M_parmDes" />
      </div>
    </div>
    <template #footer>
      <a-button type="primary" @click="ParmModal('ok')">保存</a-button>
      <a-button type="primary" @click="ParmModal('canl')">取消</a-button>
    </template>
  </BasicModal>
  <TemCalculatedamount @register="registerCalculatedamount" :CalcuType="CalcuType" />
</template>
<script lang="ts">
  import { defineComponent, ref, computed, nextTick } from 'vue'
  import { BasicModal, useModalInner, useModal } from '@/components/Modal'
  import { message, Modal } from 'ant-design-vue'
  import { EpolicyStore } from '@/store/modules/EpolicycfgStore'
  import { ErrorHandle, TabKeyKZ } from '@/common/common'
  import TemCalculatedamount from './TemCalculatedamount.vue'
  import { v4 as uuidv4 } from 'uuid'
  import { CloseOutlined } from '@ant-design/icons-vue'
  import { cloneDeep } from 'es-toolkit'
  export default defineComponent({
    components: { BasicModal, TemCalculatedamount, CloseOutlined },
    props: ['C_temInfo'],
    setup(props, context) {
      //registerParm
      const FirstInput = ref(null) as any
      const [register, { beforeCloseModal, closeModal }] = useModalInner()
      const [registerCalculatedamount, { openModal: openCalculatedamount }] = useModal()
      const CalcuType = ref('') as any
      const IsShowParmModal = ref(false)

      const TemID = ref('') as any
      const TemName = ref('') as any
      const TemDes = ref('') as any
      const TemExpression = ref('') as any
      const TemType = ref('CUSTOM') as any //模板类型
      let resizeObserver = null as any
      const scrollY = ref(145)
      const RefTable = ref(null) as any
      const TableData = ref([]) as any
      const TableColumn = ref([
        {
          title: '变量名称',
          dataIndex: 'ParamName',
          ellipsis: true,
          align: 'center',
          resizable: true,
          sorter: {
            compare: (a, b) => a.ParamName.localeCompare(b.ParamName),
          },
          sortDirections: ['descend', 'ascend', 'descend'],
        },
        {
          title: '变量类型',
          dataIndex: 'ParamType',
          ellipsis: true,
          align: 'center',
          resizable: true,
          sorter: {
            compare: (a, b) => a.ParamType.localeCompare(b.ParamType),
          },
          sortDirections: ['descend', 'ascend', 'descend'],
        },
        {
          title: '描述',
          dataIndex: 'Description',
          ellipsis: true,
          align: 'center',
          resizable: true,
          sorter: {
            compare: (a, b) => a.Description.localeCompare(b.Description),
          },
          sortDirections: ['descend', 'ascend', 'descend'],
        },
      ])
      const Record_tableData = ref(null) as any
      const rightTableClick = computed(() => (record) => {
        return {
          onContextmenu: (event) => {
            event.preventDefault()
            Record_tableData.value = record
          },
          onClick: () => {
            Record_tableData.value = record
          },
        }
      })
      const isRowRelated = ref(true) as any
      const handleTableContextmenu = (event) => {
        const target = event.target
        if (target.closest('td')) {
          isRowRelated.value = true
        } else {
          isRowRelated.value = false
        }
        event.preventDefault()
        event.stopPropagation()
      }
      const ParamMap = {
        ParamRealValue: '采集量值',
        ParamRealValueArray: '采集量数组',
        ParamResData: '资源量值',
        ParamResDataArray: '资源量数组',
      } as any
      const ParamMap1 = {
        采集量值: 'ParamRealValue',
        采集量数组: 'ParamRealValueArray',
        资源量值: 'ParamResData',
        资源量数组: 'ParamResDataArray',
      } as any

      const temData = computed(() => ({
        TemID: TemID.value,
        TemName: TemName.value,
        TemDes: TemDes.value,
        TemType: TemType.value,
        TableData: TableData.value,
        TemExpression: TemExpression.value,
      }))

      //模板参数配置 变量
      const M_parmName = ref('') as any
      const M_parmType = ref('ParamRealValue') as any
      const M_parmDes = ref('') as any

      const mParamData = computed(() => ({
        M_parmName: M_parmName.value,
        M_parmType: M_parmType.value,
        M_parmDes: M_parmDes.value,
      }))
      const originMParmData = ref<any>(undefined)

      const epolicyStore = EpolicyStore()
      epolicyStore.$onAction(({ name, args }) => {
        if (name == 'SetDefPythonScript' && args.length == 1) {
          setTimeout(() => {
            TemExpression.value = epolicyStore.GetDefPythonScript.replace(/\\n/g, '\n')
          }, 10)
        }
      })
      let TemNameArr = [] as any
      let ISAddTem = false
      function handleShow(visible: boolean) {
        IsShowParmModal.value = false
        TableData.value = []
        TemExpression.value = ''

        if (visible) {
          if (props.C_temInfo[0] == 'Add') {
            ISAddTem = false
            TemName.value = ''
            TemDes.value = ''
            TemType.value = 'CUSTOM'
            InitTemID()
            CalcuType.value = ['Add', TemID.value]
            CountTemName()
          } else {
            //编辑
            FillModal(props.C_temInfo[1])
            //TemType.value 根据接口返回的取填充
            CalcuType.value = props.C_temInfo
            CountTemName()
          }
          nextTick(() => {
            resizeObserver = new ResizeObserver((entries) => {
              const { width, height } = entries[0].contentRect
              scrollY.value = height
            })
            resizeObserver.observe(RefTable.value)
          })
        } else {
          resizeObserver.disconnect()
        }
        TabKeyKZ(visible, FirstInput)
      }
      function CountTemName() {
        TemNameArr = []
        if (props.C_temInfo[0] == 'Add') {
          TemNameArr = epolicyStore.GetTemInfos.map((item) => item.TemplateName)
        } else {
          TemNameArr = epolicyStore.GetTemInfos.map((item) => item.TemplateName).filter(
            (item) => item !== TemName.value
          )
        }
      }
      //生成ID
      function InitTemID() {
        let ID = [] as any
        for (let i = 0; i < 1000; i++) {
          if (i < 10) {
            ID.push('000' + i)
          } else if (i < 100) {
            ID.push('00' + i)
          } else {
            ID.push('0' + i)
          }
          if (i == 999) {
            let TemInfos = epolicyStore.GetTemInfos
            let TemplateID = TemInfos.map((item) => item.TemplateID)
            TemID.value = findFirstMissing(ID, TemplateID)
          }
        }
      }
      function findFirstMissing(arr1, arr2) {
        for (let i = 0; i < arr1.length; i++) {
          if (!arr2.includes(arr1[i])) {
            return arr1[i]
          }
        }
        return null // 如果没有找到缺失的元素，则返回 null
      }
      //填充页面
      function FillModal(ID) {
        let TemInfos = epolicyStore.GetTemInfos.find((item) => item.TemplateID == ID)
        TemID.value = TemInfos.TemplateID
        TemName.value = TemInfos.TemplateName
        TemDes.value = TemInfos.Description
        TemExpression.value = TemInfos.Expression.replace(/\\n/g, '\n')
        let TemplateParamInfos = TemInfos.TemplateParamInfos
        TemType.value = TemInfos.TemplateType
        for (let i = 0; i < TemplateParamInfos.length; i++) {
          TableData.value.push({
            ParamName: TemplateParamInfos[i].ParamName,
            ParamType: ParamMap[TemplateParamInfos[i].ParamType],
            Description: TemplateParamInfos[i].Description,
            RelParamType: TemplateParamInfos[i].ParamType,
            key: uuidv4(),
          })
        }
      }
      function TemNameCheck() {
        let ExistTemNames = [] as any
        if (TemName.value == '') {
          message.error({ content: '保存失败,模版名称不能为空', key: '1' })
          return false
        }
        if (TemNameArr.includes(TemName.value)) {
          message.error({ content: '保存失败,模版名称重复', key: '1' })
          return false
        }
        if (TemDes.value == '') {
          message.error({ content: '保存失败,模版说明不能为空', key: '1' })
          return false
        }
        if (props.C_temInfo[0] == 'Add') {
          if (epolicyStore.GetTemInfos.length > 0) {
            ExistTemNames.map((item) => item.TemplateName)
            if (ExistTemNames.includes(TemName.value)) {
              message.error({ content: '保存失败,模版名称重复', key: '1' })
              return false
            }
          }
        } else {
          ExistTemNames.map((item) => item.TemplateName).filter((it) => it !== TemName.value)
          if (ExistTemNames.includes(TemName.value)) {
            message.error({ content: '保存失败,模版名称重复', key: '1' })
            return false
          }
        }

        return true
      }
      function GetDefExpression() {
        if (TemExpression.value != '') {
          Modal.confirm({
            title: '是否需要默认脚本对当前脚本进行替换?',
            onOk() {
              epolicyStore.GetDefaultPythonScript()
            },
            onCancel() {},
            class: 'DefaultConfirm',
          })
        } else {
          epolicyStore.GetDefaultPythonScript()
        }
      }
      //------------模板参数配置
      let O_type = 'Add' // 操作类型
      //添加参数
      function AddParam() {
        M_parmName.value = ''
        M_parmType.value = 'ParamRealValue'
        M_parmDes.value = ''
        O_type = 'Add'
        IsShowParmModal.value = true
        originMParmData.value = cloneDeep(mParamData.value)
      }
      //编辑参数
      function EditParam() {
        O_type = 'Edit'
        const { ParamName, ParamType, Description } = Record_tableData.value
        M_parmName.value = ParamName
        M_parmType.value = ParamMap1[ParamType]
        M_parmDes.value = Description
        IsShowParmModal.value = true
        originMParmData.value = cloneDeep(mParamData.value)
      }
      //删除参数
      function DelParam() {
        Modal.confirm({
          title: '是否删除当前变量,删除之后记得保存',
          onOk() {
            for (let i = 0; i < TableData.value.length; i++) {
              if (TableData.value[i].key == Record_tableData.value.key) {
                TableData.value.splice(i, 1)
                message.success({ content: '删除成功', key: '1' })
                break
              }
            }
          },
          onCancel() {},
          class: 'DefaultConfirm',
        })
      }
      function ParmModal(type) {
        if (type == 'ok') {
          if (O_type == 'Add') {
            if (
              M_parmType.value != 'ParamRealValue' &&
              M_parmType.value != 'ParamRealValueArray' &&
              M_parmType.value != 'ParamResData' &&
              M_parmType.value != 'ParamResDataArray'
            ) {
              message.error('添加失败，参数类型错误')
              return
            }
            if (ParmCheck()) {
              TableData.value.push({
                ParamName: M_parmName.value,
                ParamType: ParamMap[M_parmType.value],
                Description: M_parmDes.value,
                key: uuidv4(),
              })
              IsShowParmModal.value = false
            }
          } else {
            //更新table
            if (
              M_parmType.value != 'ParamRealValue' &&
              M_parmType.value != 'ParamRealValueArray' &&
              M_parmType.value != 'ParamResData' &&
              M_parmType.value != 'ParamResDataArray'
            ) {
              message.error('修改失败，参数类型错误')
              return
            }
            if (ParmCheck()) {
              Record_tableData.value.ParamName = M_parmName.value
              ;(Record_tableData.value.ParamType = ParamMap[M_parmType.value]),
                (Record_tableData.value.Description = M_parmDes.value)
              IsShowParmModal.value = false
            }
          }
        } else {
            Modal.confirm({
              title: '确认取消吗？',
              class: 'tips-modal',
              onOk() {
                IsShowParmModal.value = false
            }
          })
        }
      }
      function ParmCheck() {
        if (M_parmName.value == '') {
          message.error({ content: '变量名称不能为空', key: '1' })
          return false
        }
        if (M_parmDes.value == '') {
          message.error({ content: '描述不能为空', key: '1' })
          return false
        }
        if (TableData.value.length > 0) {
          let ExistparmNames = [] as any
          if (O_type == 'Add') {
            ExistparmNames = TableData.value.map((item) => item.ParamName)
          } else {
            ExistparmNames = TableData.value
              .map((item) => item.ParamName)
              .filter((it) => it !== Record_tableData.value.ParamName)
          }
          if (ExistparmNames.includes(M_parmName.value)) {
            message.error({ content: '变量名称重复', key: '1' })
            return false
          }
        }
        return true
      }
      //保存
      function tjclick() {
        if (TemNameCheck()) {
          //上传的
          let Parpm = {}
          let TemplateParamInfos = [] as any
          //本地添加需要的
          let LocalParpm = {}
          let LocalTemplateParamInfos = [] as any
          if (TableData.value.length == 0) {
            message.error({ content: '模板信息保存失败，变量列表不能为空', key: '1' })
            return
          } else {
            for (let i = 0; i < TableData.value.length; i++) {
              TemplateParamInfos.push({
                ParamName: TableData.value[i].ParamName,
                ParamType: ParamMap1[TableData.value[i].ParamType],
                Description: TableData.value[i].Description,
              })
              LocalTemplateParamInfos.push({
                TemplateID: TemID.value,
                ParamName: TableData.value[i].ParamName,
                ParamType: ParamMap1[TableData.value[i].ParamType],
                Description: TableData.value[i].Description,
              })
            }
          }
          if (TemExpression.value === '') {
            message.error({ content: '模板信息保存失败，逻辑表达式不能为空', key: '1' })
            return
          }
          //计算量数据
          if (TemType.value == 'COMPUTED') {
            let TemplateQuantityInfos = OrCalculate()
            if (TemplateQuantityInfos.length == 0) {
              message.error({ content: '计算量列表不允许为空', key: '1' })
              return
            }
          }
          if (props.C_temInfo[0] == 'Add') {
            Parpm = {
              TemplateName: TemName.value,
              Expression: TemExpression.value,
              Description: TemDes.value,
              TemplateType: TemType.value,
              TemplateParamInfos: TemplateParamInfos,
              TemplateQuantityInfos: OrCalculate(),
            }
            LocalParpm = {
              TemplateID: TemID.value,
              TemplateName: TemName.value,
              Expression: TemExpression.value,
              Description: TemDes.value,
              TemplateType: TemType.value,
              TemplateParamInfos: LocalTemplateParamInfos,
              TemplateQuantityInfos: OrCalculate(),
            }
            if (ISAddTem) {
              //添加成功之后 走保存
              HandleEditTemplateInfo(LocalParpm)
            } else {
              epolicyStore
                .AddTemplateInfo(Parpm)
                .then((res) => {
                  ISAddTem = true
                  message.success('模板信息添加成功')
                  epolicyStore.UpdateLocalTemplateInfos('Add', LocalParpm)
                  // TemNameArr.push(TemName.value) 连续添加放开
                  // InitTemID()
                  closeModal()
                  context.emit('UpdateTree', TemID.value)
                })
                .catch((err) => {
                  ISAddTem = false
                  message.error('模板信息保存失败')
                  ErrorHandle(err, '/epolicy/addTemplateInfo')
                })
            }
          } else {
            //编辑 还没有添加计算量参数
            Parpm = {
              TemplateID: TemID.value,
              TemplateName: TemName.value,
              Expression: TemExpression.value,
              Description: TemDes.value,
              TemplateType: TemType.value,
              TemplateParamInfos: TemplateParamInfos,
              TemplateQuantityInfos: OrCalculate(),
            }
            HandleEditTemplateInfo(Parpm)
          }
        }
      }
      function HandleEditTemplateInfo(Parpm) {
        epolicyStore
          .EditTemplateInfo(Parpm)
          .then((res) => {
            message.success('模板信息保存成功')
            epolicyStore.UpdateLocalTemplateInfos('Edit', Parpm)
            closeModal()
            context.emit('UpdateTree', TemID.value)
          })
          .catch((err) => {
            message.error('模板信息保存失败')
            ErrorHandle(err, '/epolicy/editTemplateInfo')
          })
      }
      //计算量组织
      function OrCalculate() {
        const QuantityTypeMap = {
          遥控: 'DO',
          遥调: 'AO',
          遥测: 'AI',
          遥信: 'DI',
        }
        let TemplateQuantityInfos = [] as any
        let CalculData = epolicyStore.GetCalculData
        for (let i = 0; i < CalculData.length; i++) {
          if (CalculData[i].TemID == TemID.value) {
            if (CalculData[i].QType == '遥测' || CalculData[i].QType == '遥调') {
              let Qinfo = CalculData[i].Qinfo
              TemplateQuantityInfos.push({
                QuantityID: CalculData[i].QID,
                QuantityName: CalculData[i].Qname,
                QuantityType: QuantityTypeMap[CalculData[i].QType],
                QuantityUnit: Qinfo[0],
                Up2Value: Number(Qinfo[1]),
                Up2ReconverValue: Number(Qinfo[2]),
                Up2AlarmLevel: Qinfo[3],
                UpValue: Number(Qinfo[4]),
                UpReconverValue: Number(Qinfo[5]),
                UpAlarmLevel: Qinfo[6],
                LowValue: Number(Qinfo[8]),
                LowReconverValue: Number(Qinfo[7]),
                LowAlarmLevel: Qinfo[9],
                Low2Value: Number(Qinfo[11]),
                Low2ReconverValue: Number(Qinfo[10]),
                Low2AlarmLevel: Qinfo[12],
                // "AlertTrigger": 1,
                // "AlertLevel": "",
                // "Alert0Show": "",
                // "Alert1Show": "",
                //"TemplateID": TemID.value,
                Description: Qinfo[13],
              })
            } else if (CalculData[i].QType == '遥控' || CalculData[i].QType == '遥信') {
              let Qinfo = CalculData[i].Qinfo
              TemplateQuantityInfos.push({
                QuantityID: CalculData[i].QID,
                QuantityName: CalculData[i].Qname,
                QuantityType: QuantityTypeMap[CalculData[i].QType],
                AlertTrigger: Number(Qinfo[1]),
                AlertLevel: Qinfo[0],
                Alert0Show: Qinfo[2],
                Alert1Show: Qinfo[3],
                Description: Qinfo[4],
              })
            }
          }
        }

        return TemplateQuantityInfos
      }
      //关闭
      function CloseTemModal() {
        Modal.confirm({
          title: '确认取消吗？',
          onOk() {
            closeModal()
          },
          class: 'tips-modal',
        })
      }
      function handleResizeColumn(w, col) {
        col.width = w
      }
      //计算量添加
      function AddCalculatedamount() {
        //打开对话框
        openCalculatedamount(true)
      }
      //应用模板到所有实例  之后同时调用编辑实例的方法上传
      function TemInfosToAllns() {
        Modal.confirm({
          title: '是否使用模板内容替换实例内容',
          onOk() {
            const QuantityTypeMap = {
              DO: '遥控',
              AO: '遥调',
              AI: '遥测',
              DI: '遥信',
            }
            let InsParpm = [] as any
            let CalculDataQID = [] as any

            let TemInfo = epolicyStore.GetTemInfos.find((item) => item.TemplateID == TemID.value)
            let TemplateParamName = TemInfo.TemplateParamInfos.map((item) => item.ParamName)
            let TemCalculData = epolicyStore.GetCalculData.filter(
              (item) => item.TemID == TemInfo.TemplateID
            ) //模板计算量
            let TemCalculDataQID = TemCalculData.map((item) => item.QID)
            //1.在全部实例里面找到和模板ID相同的实例
            let AllInsInfo = JSON.parse(JSON.stringify(epolicyStore.GetInstancesInfos))
            let InsInfo = AllInsInfo.filter((item) => item.TemplateID == TemID.value)
            InsInfo.forEach((item) => {
              item.Expression = TemInfo.Expression
              item.InstancesType = TemInfo.TemplateType
              InsParpm = item.InstancesParamInfos.map((itemparm) => itemparm.ParamName)
              for (let i = item.InstancesParamInfos.length - 1; i >= 0; i--) {
                const itemParam = item.InstancesParamInfos[i]
                if (TemplateParamName.includes(itemParam.ParamName)) {
                  let TemplateParamType =
                    TemInfo.TemplateParamInfos[TemplateParamName.indexOf(itemParam.ParamName)]
                      .ParamType
                  // 判断参数类型是否一致
                  if (itemParam.ParamType !== TemplateParamType) {
                    itemParam.ParamType = TemplateParamType
                    itemParam.Description =
                      TemInfo.TemplateParamInfos[
                        TemplateParamName.indexOf(itemParam.ParamName)
                      ].Description
                    itemParam.ParamName =
                      TemInfo.TemplateParamInfos[
                        TemplateParamName.indexOf(itemParam.ParamName)
                      ].ParamName
                    itemParam.ParamValue = { RealDataArray: [] }
                  }
                } else {
                  // 没找到说明此参数在模板里面不存在 实例应当删除该参数
                  item.InstancesParamInfos.splice(i, 1)
                }
              }
              CalculDataQID = item.InstancesQuantityInfos.map(
                (itemCalculData) => itemCalculData.QuantityID
              )
              for (let i = item.InstancesQuantityInfos.length - 1; i >= 0; i--) {
                const itemQID = item.InstancesQuantityInfos[i]
                if (TemCalculDataQID.includes(itemQID.QuantityID)) {
                  let itemType = TemCalculData[TemCalculDataQID.indexOf(itemQID.QuantityID)].QType
                  if (itemType !== QuantityTypeMap[itemQID.QuantityType]) {
                    let result = CalculDataTH(
                      itemType,
                      TemCalculData[TemCalculDataQID.indexOf(itemQID.QuantityID)]
                    )
                    item.InstancesQuantityInfos[i] = result
                  }
                } else {
                  item.InstancesQuantityInfos.splice(i, 1)
                }
              }
            })
            //2.---上面删除完了 再次添加没有的
            InsInfo.forEach((item) => {
              if (TemplateParamName.length > item.InstancesParamInfos.length) {
                //参数
                InsParpm = item.InstancesParamInfos.map((itemparm) => itemparm.ParamName) //新的
                TemplateParamName.forEach((value, index) => {
                  if (!InsParpm.includes(value)) {
                    let CfgParm = {} as any
                    if (TemInfo.TemplateParamInfos[index].ParamType == 'ParamRealValue') {
                      CfgParm = { RealData: {} }
                    } else if (
                      TemInfo.TemplateParamInfos[index].ParamType == 'ParamRealValueArray'
                    ) {
                      CfgParm = { RealDataArray: [] }
                    } else if (TemInfo.TemplateParamInfos[index].ParamType == 'ParamResData') {
                      CfgParm = { TreeNodeResData: {} }
                    } else if (TemInfo.TemplateParamInfos[index].ParamType == 'ParamResDataArray') {
                      CfgParm = { TreeNodeResDataArray: [] }
                    }
                    item.InstancesParamInfos.push({
                      Description: TemInfo.TemplateParamInfos[index].Description,
                      InstancesID: item.InstancesID,
                      ParamName: TemInfo.TemplateParamInfos[index].ParamName,
                      ParamType: TemInfo.TemplateParamInfos[index].ParamType,
                      ParamValue: CfgParm,
                    })
                  }
                })
              }
              //计算量处理
              if (TemCalculDataQID.length > item.InstancesQuantityInfos.length) {
                CalculDataQID = item.InstancesQuantityInfos.map(
                  (itemCalculData) => itemCalculData.QuantityID
                )
                TemCalculDataQID.forEach((value, index) => {
                  if (!CalculDataQID.includes(value)) {
                    let result = CalculDataTH(TemCalculData[index].QType, TemCalculData[index])
                    item.InstancesQuantityInfos.push(result)
                  }
                })
              }
            })
            epolicyStore.SetInstancesInfos(AllInsInfo) //还得调用接口
            SaveInsInfo()
          },
          onCancel() {},
          class: 'DefaultConfirm',
        })
      }
      function CalculDataTH(type, data) {
        const QuantityTypeMap = {
          遥控: 'DO',
          遥调: 'AO',
          遥测: 'AI',
          遥信: 'DI',
        }
        let result = {} as any
        if (type == '遥测' || type == '遥调') {
          result = {
            QuantityID: data.QID,
            QuantityName: data.Qname,
            QuantityType: QuantityTypeMap[data.QType],
            QuantityUnit: data.Qinfo[0],
            Up2Value: Number(data.Qinfo[1]),
            Up2ReconverValue: Number(data.Qinfo[2]),
            Up2AlarmLevel: data.Qinfo[3],
            UpValue: Number(data.Qinfo[4]),
            UpReconverValue: Number(data.Qinfo[5]),
            UpAlarmLevel: data.Qinfo[6],
            LowValue: Number(data.Qinfo[8]),
            LowReconverValue: Number(data.Qinfo[7]),
            LowAlarmLevel: data.Qinfo[9],
            Low2Value: Number(data.Qinfo[11]),
            Low2ReconverValue: Number(data.Qinfo[10]),
            Low2AlarmLevel: data.Qinfo[12],
            QuantityAlarmEnable: false,
            Description: data.Qinfo[13],
          }
        } else {
          result = {
            QuantityID: data.QID,
            QuantityName: data.Qname,
            QuantityType: QuantityTypeMap[data.QType],
            AlertTrigger: Number(data.Qinfo[1]),
            AlertLevel: data.Qinfo[0],
            Alert0Show: data.Qinfo[2],
            Alert1Show: data.Qinfo[3],
            QuantityAlarmEnable: false,
            Description: data.Qinfo[4],
          }
        }
        return result
      }
      //替换完之后上传 模板下的实例
      function SaveInsInfo() {
        let InstancesInfos = epolicyStore.GetInstancesInfos.filter(
          (item) => item.TemplateID == TemID.value
        )
        OrganizationParam(InstancesInfos)
      }
      //组织变量参数
      function OrganizationParam(InstancesInfos) {
        let parm = {} as any
        let flag = true
        for (let i = 0; i < InstancesInfos.length; i++) {
          parm = {
            //InstancesParamInfos
            TemplateID: TemID.value,
            InstancesID: InstancesInfos[i].InstancesID,
            // InstancesType: InstancesInfos[i].InstancesType,
            InstancesType: TemType.value,
            InstancesName: InstancesInfos[i].InstancesName,
            InstancesEnable: InstancesInfos[i].InstancesEnable == true ? true : false,
            // Expression: InstancesInfos[i].Expression,
            Expression: TemExpression.value,
            // Description: InstancesInfos[i].Description,
            Description: TemDes.value,
            TriggerConditionInfo: InstancesInfos[i].TriggerConditionInfo,
            InstancesParamInfos: InstancesInfos[i].InstancesParamInfos,
            // InstancesQuantityInfos: InstancesInfos[i].InstancesQuantityInfos,
            InstancesQuantityInfos: OrCalculate(),
          }
          epolicyStore
            .EditInstancesInfo(parm)
            .then((res) => {
              //更新本地实例树
              epolicyStore.GetInsInfos()
              epolicyStore.UpdateInstancesInfos('Edit', parm)
              //closeModal()
              flag = true
            })
            .catch((err) => {
              ErrorHandle(err, '实例编辑失败')
              flag = false
            })
          if (i == InstancesInfos.length - 1 && flag) {
            message.success('保存成功')
          }
        }
      }
      return {
        handleResizeColumn,
        register,
        handleShow,
        tjclick,
        closeModal,
        TemID,
        TemName,
        TemDes,
        TemExpression,
        GetDefExpression,
        TableData,
        TableColumn,
        AddParam,
        EditParam,
        DelParam,
        IsShowParmModal,
        ParmModal,
        M_parmName,
        M_parmType,
        M_parmDes,
        rightTableClick,
        TemType,
        AddCalculatedamount,
        registerCalculatedamount,
        CalcuType,
        CloseTemModal,
        TemInfosToAllns,
        FirstInput,
        scrollY,
        RefTable,
        Record_tableData,
        handleTableContextmenu,
        isRowRelated,
      }
    },
  })
</script>
<style scoped></style>

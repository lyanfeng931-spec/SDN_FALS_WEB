import { message } from 'ant-design-vue'
import { defineStore } from 'pinia'
import { v4 as uuidv4 } from 'uuid'
import {
  ackQuantityAlarms,
  addInstancesInfo,
  addTemplateInfo,
  delInstancesInfo,
  delTemplateInfo,
  editInstancesInfo,
  editTemplateInfo,
  getDefaultPythonScript,
  getHisAlarmInfos,
  getHisDataInfos,
  getHisResultInfos,
  getInstancesInfos,
  getInstancesInfosByID,
  getQRealDataInfos,
  getQuantityInfosByInsID,
  getQuantityInfosFormIDs,
  getTemplateInfos,
  getTemplateInfosByID,
  manualExecutionByID,
  manualTestExecution,
  setQuantityInfos,

} from '@/api/sys/Epolicycfg/Epolicycfg'
import { ErrorHandle } from '@/common/common'

export const EpolicyStore = defineStore('EpolicyStore', {
  state: () => ({
    DefaultPythonScript: [] as any, // 默认Python脚本
    TemplateInfos: [] as any, // 策略模版信息
    TemplateInfosID: [] as any, // 策略模版信息
    InstancesInfos: [] as any, // 策略实例信息
    InstancesInfosID: [] as any,
    ExecutionResult: [] as any,
    HisRInfos: [] as any, // 历史信息
    HadleInsData: [] as any,
    CalculData: [] as any, // 模板计算量
    InsCalculData: [] as any, // 实例计算量
  }),
  getters: {
    GetDefPythonScript(): any {
      return this.DefaultPythonScript
    },
    GetTemInfos(): any {
      return this.TemplateInfos
    },
    GetTemInfosByID(): any {
      return this.TemplateInfosID
    },
    GetInstancesInfos(): any {
      return this.InstancesInfos
    },
    GetInsInfosByID(): any {
      return this.InstancesInfosID
    },
    GetExecutionResult(): any {
      return this.ExecutionResult
    },
    GetHisRInfos(): any {
      return this.HisRInfos
    },
    GetHadleInsData(): any {
      return this.HadleInsData
    },
    GetCalculData(): any {
      return this.CalculData
    },
    GetInsCalculData(): any {
      return this.InsCalculData
    },

  },
  actions: {
    SetDefPythonScript(data) {
      this.DefaultPythonScript = data
    },
    SetTemInfos(data) {
      this.TemplateInfos = data
      this.OrangeCalculData(data)
    },
    SetTemInfosByID(data): any {
      this.TemplateInfosID = data
    },
    SetInstancesInfos(data) {
      this.InstancesInfos = data
      this.OrangeInsCalculData(data)
    },
    SetInsInfosByID(data): any {
      this.InstancesInfosID = data
    },
    SetExecutionResult(data): any {
      this.ExecutionResult = data
    },
    SetHisRInfos(data) {
      this.HisRInfos = data
    },
    // 接口调用
    GetDefaultPythonScript() {
      let result = null as any
      getDefaultPythonScript().then((res) => {
        result = res.result
        this.SetDefPythonScript(result)
      }).catch((err) => {
        ErrorHandle(err, '/epolicy/getDefaultPythonScript')
      })
    },
    // 策略模板信息
    GetTemplateInfos() {
      let result = null as any
      getTemplateInfos().then((res) => {
        result = res.result
        this.SetTemInfos(result)
      }).catch((err) => {
        ErrorHandle(err, '/epolicy/epolicy/getTemplateInfos')
      })
    },
    // 通过Id 获取策略模板信息
    GetTemplateInfosByID(ID) {
      let result = null as any
      getTemplateInfosByID(ID).then((res) => {
        result = res.result
        this.SetTemInfosByID(result)
      }).catch((err) => {
        ErrorHandle(err, '/epolicy/getTemplateInfos?TemplateID=')
      })
    },
    // 添加策略模板信息
    AddTemplateInfo(parpm) {
      return addTemplateInfo(parpm)
    },
    // 编辑策略模板信息
    EditTemplateInfo(parpm) {
      return editTemplateInfo(parpm)
    },
    // 删除策略模板信息
    DelTemplateInfo(ID) {
      return delTemplateInfo(ID)
    },
    // 修改本地TemplateInfos
    UpdateLocalTemplateInfos(type, parpm) {
      if (type == 'Add') {
        this.TemplateInfos.push(
          parpm,
        )
      }
      else if (type == 'Edit') {
        for (let i = 0; i < this.TemplateInfos.length; i++) {
          if (this.TemplateInfos[i].TemplateID == parpm.TemplateID) {
            this.TemplateInfos[i] = parpm
            break
          }
        }
      }
      else if (type == 'Del') {
        for (let i = 0; i < this.TemplateInfos.length; i++) {
          if (this.TemplateInfos[i].TemplateID == parpm.TemplateID) {
            this.TemplateInfos.splice(i, 1)
            break
          }
        }
      }
      this.SetTemInfos(this.TemplateInfos)
    },
    async loadConfig() {
      try {
        const res = await fetch('/config.json')
        return await res.json()
      } catch (err) {
        ErrorHandle(err)
      }
    },
    // 获取策略实例信息
    async GetInsInfos() {
      const { IsUseEpolicy } = await this.loadConfig()
      if (!IsUseEpolicy)
        return

      let result = null as any
      getInstancesInfos().then((res) => {
        result = res.result
        this.SetInstancesInfos(result)
      }).catch((err) => {
        ErrorHandle(err, '/epolicy/getInstancesInfos')
      })
    },
    // 通过ID获取策略实例信息
    GetInstancesInfosByID(ID) {
      let result = null as any
      getInstancesInfosByID(ID).then((res) => {
        result = res.result
        this.SetInsInfosByID(result)
      }).catch((err) => {
        ErrorHandle(err, '/epolicy/getTemplateInfos?TemplateID=')
      })
    },
    // 添加策略实例信息
    AddInstancesInfo(parpm) {
      return addInstancesInfo(parpm)
    },
    // 编辑策略实例信息
    EditInstancesInfo(parpm) {
      return editInstancesInfo(parpm)
    },
    // 删除策略实例信息
    DelInstancesInfo(ID) {
      return delInstancesInfo(ID)
    },
    UpdateInstancesInfos(type, parpm) {
      if (type == 'Add') {
        this.InstancesInfos.push(parpm)
      }
      else if (type == 'Edit') {
        for (let i = 0; i < this.InstancesInfos.length; i++) {
          if (this.InstancesInfos[i].InstancesID == parpm.InstancesID) {
            this.InstancesInfos[i] = parpm
            break
          }
        }
      }
      else if (type == 'Del') {
        for (let i = 0; i < this.InstancesInfos.length; i++) {
          if (this.InstancesInfos[i].InstancesID == parpm.InstancesID) {
            this.InstancesInfos.splice(i, 1)
            break
          }
        }
      }
      this.SetInstancesInfos(this.InstancesInfos)
    },
    // 查询历史信息
    GetHisResultInfos(parpm) {
      let result = [] as any
      const msgDestroy = message.loading('正在查询请稍等...', 0)
      getHisResultInfos(parpm).then((res) => {
        msgDestroy()
        result = res.result
        this.SetHisRInfos(result)
        if (result.length > 0) {
          message.success({ content: '查询成功', key: '1' })
        }
        else {
          message.success({ content: '查询结果为空,当前时间段内无诊断记录', key: '1' })
        }
      }).catch((err) => {
        ErrorHandle(err, '/epolicy/getHisResultInfos')
        msgDestroy()
      })
    },
    // 根据Id执行并且保存历史 SetExecutionResult
    ManualExecutionByID(ID) {
      let result = [] as any
      manualExecutionByID(ID).then((res) => {
        result = res.result
        this.SetExecutionResult(result)
      }).catch((err) => {
        ErrorHandle(err, '/epolicy/manualExecution?InstancesID=')
      })
    },
    // 手动输入参数并且测试执行
    ManualTestExecution(parpm) {
      return manualTestExecution(parpm)
    },

    SetHadleInsData(data) { // 变量列表  实例
      this.HadleInsData = data
    },
    OrangeCalculData(data) { // 模板计算量
      const QuantityTypeMap = {
        DO: '遥控',
        AO: '遥调',
        AI: '遥测',
        DI: '遥信',
      }
      let CalculData = [] as any
      for (let i = 0; i < data.length; i++) {
        let TemplateQuantityInfos = data[i].TemplateQuantityInfos
        for (let j = 0; j < TemplateQuantityInfos.length; j++) {
          if (TemplateQuantityInfos[j].QuantityType == 'AI' || TemplateQuantityInfos[j].QuantityType == 'AO') { // 遥测遥调
            CalculData.push(
              {
                QID: TemplateQuantityInfos[j].QuantityID,
                TemID: data[i].TemplateID,
                Qname: TemplateQuantityInfos[j].QuantityName,
                Description: TemplateQuantityInfos[j].Description,
                Qinfo: [
                  TemplateQuantityInfos[j].QuantityUnit,
                  TemplateQuantityInfos[j].Up2Value,
                  TemplateQuantityInfos[j].Up2ReconverValue,
                  TemplateQuantityInfos[j].Up2AlarmLevel,
                  TemplateQuantityInfos[j].UpValue,
                  TemplateQuantityInfos[j].UpReconverValue,
                  TemplateQuantityInfos[j].UpAlarmLevel,
                  TemplateQuantityInfos[j].LowReconverValue,
                  TemplateQuantityInfos[j].LowValue,
                  TemplateQuantityInfos[j].LowAlarmLevel,
                  TemplateQuantityInfos[j].Low2ReconverValue,
                  TemplateQuantityInfos[j].Low2Value,
                  TemplateQuantityInfos[j].Low2AlarmLevel,
                  TemplateQuantityInfos[j].Description,
                ],
                QType: QuantityTypeMap[TemplateQuantityInfos[j].QuantityType],
                key: uuidv4(),
              },
            )
          }
          else { // 遥信遥控
            CalculData.push(
              {
                QID: TemplateQuantityInfos[j].QuantityID,
                TemID: data[i].TemplateID,
                Qname: TemplateQuantityInfos[j].QuantityName,
                Description: TemplateQuantityInfos[j].Description,
                Qinfo: [
                  TemplateQuantityInfos[j].AlertLevel,
                  TemplateQuantityInfos[j].AlertTrigger,
                  TemplateQuantityInfos[j].Alert0Show,
                  TemplateQuantityInfos[j].Alert1Show,
                  TemplateQuantityInfos[j].Description,
                ],
                QType: QuantityTypeMap[TemplateQuantityInfos[j].QuantityType],
                key: uuidv4(),
              },
            )
          }
        }
        if (i == data.length - 1) {
          this.SetCalculData(CalculData)
        }
      }
    },
    OrangeInsCalculData(data) { // 实例计算量
      const QuantityTypeMap = {
        DO: '遥控',
        AO: '遥调',
        AI: '遥测',
        DI: '遥信',
      }
      let InsCalculData = [] as any
      for (let i = 0; i < data.length; i++) {
        let InstancesQuantityInfos = data[i].InstancesQuantityInfos
        for (let j = 0; j < InstancesQuantityInfos.length; j++) {
          if (InstancesQuantityInfos[j].QuantityType == 'AI' || InstancesQuantityInfos[j].QuantityType == 'AO') { // 遥测遥调
            InsCalculData.push(
              {
                QID: InstancesQuantityInfos[j].QuantityID,
                TemID: data[i].TemplateID,
                InsID: data[i].InstancesID,
                Ispb: InstancesQuantityInfos[j].QuantityAlarmEnable == true ? 'true' : 'false',
                Qname: InstancesQuantityInfos[j].QuantityName,
                Description: InstancesQuantityInfos[j].Description,
                Qinfo: [
                  InstancesQuantityInfos[j].QuantityUnit,
                  InstancesQuantityInfos[j].Up2Value,
                  InstancesQuantityInfos[j].Up2ReconverValue,
                  InstancesQuantityInfos[j].Up2AlarmLevel,
                  InstancesQuantityInfos[j].UpValue,
                  InstancesQuantityInfos[j].UpReconverValue,
                  InstancesQuantityInfos[j].UpAlarmLevel,
                  InstancesQuantityInfos[j].LowReconverValue,
                  InstancesQuantityInfos[j].LowValue,
                  InstancesQuantityInfos[j].LowAlarmLevel,
                  InstancesQuantityInfos[j].Low2ReconverValue,
                  InstancesQuantityInfos[j].Low2Value,
                  InstancesQuantityInfos[j].Low2AlarmLevel,
                  InstancesQuantityInfos[j].Description,
                ],
                QType: QuantityTypeMap[InstancesQuantityInfos[j].QuantityType],
                key: uuidv4(),
              },
            )
          }
          else {
            InsCalculData.push(
              {
                QID: InstancesQuantityInfos[j].QuantityID,
                TemID: data[i].TemplateID,
                InsID: data[i].InstancesID,
                Qname: InstancesQuantityInfos[j].QuantityName,
                Ispb: InstancesQuantityInfos[j].QuantityAlarmEnable == true ? 'true' : 'false',
                Description: InstancesQuantityInfos[j].Description,
                Qinfo: [
                  InstancesQuantityInfos[j].AlertLevel,
                  InstancesQuantityInfos[j].AlertTrigger,
                  InstancesQuantityInfos[j].Alert0Show,
                  InstancesQuantityInfos[j].Alert1Show,
                  InstancesQuantityInfos[j].Description,
                ],
                QType: QuantityTypeMap[InstancesQuantityInfos[j].QuantityType],
                key: uuidv4(),
              },
            )
          }
        }
        if (i == data.length - 1) {
          this.SetInsCalculData(InsCalculData)
        }
      }
    },
    // 变量状态信息存储
    SetCalculData(data) {
      this.CalculData = data
    },
    SetInsCalculData(data): any {
      this.InsCalculData = data
    },
    // 获取计算量信息
    GetQuantityInfosByInsID(ID) {
      return getQuantityInfosByInsID(ID)
    },
    // 获取计算量历史数据
    GetHisDataInfos(parpm) {
      return getHisDataInfos(parpm)
    },

    // 获取计算量历史告警
    GetHisAlarmInfos(parpm) {
      return getHisAlarmInfos(parpm)
    },
    // 获取量信息
    GetQuantityInfosFormIDs(parpm, config = {}) {
      return getQuantityInfosFormIDs(parpm, config)
    },
    // 获取量实时数据
    GetQRealDataInfos(parpm) {
      return getQRealDataInfos(parpm)
    },
    // 根据量ID告警确认
    AckQuantityAlarms(parpm) {
      return ackQuantityAlarms(parpm)
    },
    // 设置量信息
    SetQuantityInfos(param) {
      return setQuantityInfos(param)
    },

  },
})

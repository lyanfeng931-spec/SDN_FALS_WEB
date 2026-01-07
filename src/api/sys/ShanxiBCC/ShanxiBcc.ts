import axios from 'axios';
enum Api {

  getStationCountByVoltageLevel = '/EAGLE_DS/getStationCountByVoltageLevel?AreaID=',//按电压等级获取站个数
  getDevcieCountByPowerBrand = '/EAGLE_DS/getDeviceCountByPowerBrand?AreaID=',//按电源品牌统计设备个数
  getDeviceCountByAlarmLevel = '/EAGLE_DS/getPowerDeviceCountByAlarmLevel?AreaID=',//按告警等级统计设备个数
  getDeviceCountByBatteryBrand = '/EAGLE_DS/getDeviceCountByBatteryBrand?AreaID=',//按蓄电池品牌统计
  getDeviceCountByBatteryVoltage = '/EAGLE_DS/getDeviceCountByBatteryVoltage?AreaID=',//按蓄电池电压统计
  getExceptionCountByBattery = '/EAGLE_DS/getExceptionCountByBattery?AreaID=',//蓄电池故障状态
  getBatteryCountInfo ='/EAGLE_DS/getBatteryCountInfo?AreaID=',//蓄电池工作状态
  getAlarmLevelCountByPowerBrand ='/EAGLE_DS/getAlarmLevelCountByPowerBrand?AreaID=',//电源分析

  getStationHumitureInfo = '/EAGLE_DS/getStationHumitureInfo?StationID=',//获取通信站温湿度

  
  getAlarmCountByPower = '/EAGLE_DS/getAlarmCountByPower',//电源告警数量
  getAlarmCountByBattery = '/EAGLE_DS/getAlarmCountByBattery',//电池告警数量
 
  getCurrentAlarmCountByDeviceType = '/EAGLE_DS/getCurrentAlarmCountByDeviceType?AreaID=',//实时告警分布                            
  getBatteryGroupCount = '/EAGLE_DS/getBatteryGroupCount?AreaID=',//蓄电池劣化分析
  getCountInfo = '/EAGLE_DS/getCountInfo?AreaID=',//获取统计信息
  getBatteryMaxMinValue = '/EAGLE_DS/getBatteryGroupMaxMinValue?ID=',//获取电池极值
  getBatteryDurationTime = '/EAGLE_DS/getBatteryDurationTime?StationID=',//备电时间
  getHisBatteryDurationTime = '/EAGLE_DS/getHisBatteryDurationTime?StationID=',//七天历史备电时间
  getBatteryCountByBrand = '/EAGLE_DS/getBatteryCountByBrand',//蓄电池分析



  getNodesStateByNodesID ='/EAGLE_DS/getNodesStateByNodesID',//获取负载电流  电源实时24小时值
  getPowerMaxMinValue = '/EAGLE_DS/getPowerMaxMinValue?StationID=',//获取24小时极值
  getBVCOCount = '/EAGLE_DS/getBatteryVerifyCapacityOverCount?AreaID=',//核容统计


}
//按电压等级获取站个数
export const GetStationCountByVoltageLevel = (ID="") => {
  return axios.get(Api.getStationCountByVoltageLevel + ID)
};
//按品牌统计设备个数
export const GetDevcieCountByPowerBrand = (ID="") => {
  return axios.get(Api.getDevcieCountByPowerBrand + ID)
};
//按告警等级统计设备个数
export const GetDeviceCountByAlarmLevel = (ID="") => {
  return axios.get(Api.getDeviceCountByAlarmLevel + ID)
};
//按蓄电池品牌统计
export const GetDeviceCountByBatteryBrand = (ID="") => {
  return axios.get(Api.getDeviceCountByBatteryBrand + ID)
};
//按蓄电池电压统计
export const GetDeviceCountByBatteryVoltage  = (ID="") => {
  return axios.get(Api.getDeviceCountByBatteryVoltage + ID)
};

//按照蓄电池故障状态
export const GetExceptionCountByBattery = (ID="") => {
  return axios.get(Api.getExceptionCountByBattery + ID)
};
//按照蓄电池工作状态
export const GetBatteryCountInfo = (ID="") => {
  return axios.get(Api.getBatteryCountInfo + ID)
};
//电源分析
export const GetAlarmLevelCountByBrand= (ID="") => {
  return axios.get(Api.getAlarmLevelCountByPowerBrand + ID)
};
//获取通信站温湿度
export const GetStationHumitureInfo= (ID="") => {
  return axios.get(Api.getStationHumitureInfo + ID)
};
//电源分析
export const GetAlarmCountByPower= () => {
  return axios.get(Api.getAlarmCountByPower)
};
//获取通信站温湿度
export const GetAlarmCountByBattery= () => {
  return axios.get(Api.getAlarmCountByBattery)
};
//实时告警分布
export const GetCurrentAlarmCountByDeviceType= (ID="") => {
  return axios.get(Api.getCurrentAlarmCountByDeviceType + ID)
};
//蓄电池劣化分析
export const GetBatteryGroupCount= (ID="") => {
  return axios.get(Api.getBatteryGroupCount + ID)
};
//获取统计信息 getCountInfo
export const GetCountInfo = (ID="") => {
  return axios.get(Api.getCountInfo + ID)
};
//获取电池极值
export const GetBatteryMaxMinValue = (ID="") => {
  return axios.get(Api.getBatteryMaxMinValue + ID)
};
//获取备电时间
export const GetBatteryDurationTime= (ID="") => {
  return axios.get(Api.getBatteryDurationTime+ ID)
};
//获取七天历史备电时间
export const GetHisBatteryDurationTime = (ID="") => {
  return axios.get(Api.getHisBatteryDurationTime + ID)
};
//蓄电池分析
export const GetBatteryCountByBrande = (ID="") => {
  return axios.get(Api.getBatteryCountByBrand + ID)
};
//获取负载电流
export const GetLoadA = (params) => {
  return axios.post(
    Api.getNodesStateByNodesID,
    params
  )
}
//获取24小时极值
export const getMaxMinValue = (ID) =>{
  return axios.get(Api.getPowerMaxMinValue+ ID)
}
//核容统计
export const GetBVCOCount = (ID) =>{
  return axios.get(Api.getBVCOCount+ ID)
}



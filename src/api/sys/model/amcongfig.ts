export interface CollectUnit {
  //路由需要的配置
  name:string,
  path:string,
  meta:{
    title:string,
  },
  //功能点数据类型
  CUID:String;
  CUName: string;
  CUType: string;
  // CUIPAddr:string;
  // CUPort: Number;
  CUEnable:boolean;
  CUDescription:string;
  CUAddressInfo:String;
  CUChannelIndex:Number;
  ThriftParams:{
    RTDBIPAddr:string;
    RTDBPort: Number;
    ConnTimeout: Number,
		SendTimeout: Number,
		RecvTimeout: Number,
		ReConnectTime: Number,
		ReRealDataTime: Number,
		UserName: String,
		Password: String,
		CallbackIPAddr: String
  } | null;
  BInterfaceParams:{
    SUUrl: String,
    SUID: String,
    SUPort: Number,
    ConnTimeout: Number,
    SendTimeout: Number,
    RecvTimeout: Number,
    TransferTimeout: Number
  } | null,
	IEC61850Params:{
    IPAddr: String,
    Port: Number,
    Password: String,
    ReConnectSecond: Number,
    ConnectTimeoutMs: Number,
    RequestTimeoutMs: Number,
    ReGeneralInterrogationSecond: Number,
    NeedSigned: Boolean,
    HeartbeatReference: String,
    PinCode: String,
    UKeyID: String,
    DeviceSN: String,
    SignValue: String,
    SignReturn: String,
  } | null,
	CURunState: String 
}
export interface DeviceInfo {
  CUID: String,
  DeviceID: String,
  DeviceName: String,
  DeviceType: String,
  DeviceSiteName: String,
  DeviceRoomName: String,
  DeviceModel: String,
  DeviceRatedCapacity: String,
  DeviceBeginRunTime: String,
  DeviceExtraParams: String,
  Cescription:String,
  TDState: String
}
export interface Quantityinfo {
  QID: string;
  QName: string;
  QType: string;
  QAlarmEnable: boolean;
  QDescription: string;
  QUnit: string;
  QUpvalue: string;
  QUpRecoverValue: string;
  QUpAlarmLevel: string;
  QUp2Value: string;
  QUp2RecoverValue: string;
  QUp2AlarmLevel: string;
  QLowValue: string;
  QLowRecoverValue: string;
  QLowAlarmLevel: string;
  QLow2Value: string;
  QLow2RecoverValue: string;
  QLow2AlarmLevel: string;
  QAlertTriger: string;
  QAlertLevel: string;
  QAlert0Show: string;
  QAlert1Show: string;
}
export interface RealData {
  QuantityID: String,
  QuantityValue: Number,
  QuantityValid: boolean
  QuantityState:String
}
export interface QAlarmData {
  CUID: string;
  CUName: string;
  QID: string;
  QName: string;
  QUnit: string;
  QState: string;
  AlarmValue: string;
  OldValue: string;
  AlarmLevel: string;
  AlarmTime: string;
  AlarmDesc: string;
}
export interface TDAlramData {
  CUID: string;
  CUName: string;
  InterruptType: string;
  DeviceID: string;
  DeviceName: string;
  NetType: string;
  DeviceIP: string;
  DevicePort: string;
  DeviceCom: string;
}
export interface HisDataInfos{
  CUID: String,
	CUName: String,
	DeviceID: String,
	DeviceName: String,
	DeviceType: String,
	DeviceSiteName: String,
	DeviceRoomName: String,
	DeviceModel: String,
	DeviceRatedCapacity: String,
	DeviceBeginRunTime: String,
	QuantityID: String,
	QuantityType: String,
	QuantityTypeString: String,
	QuantityUnit: String,
	QuantityUpValue: Number,
	QuantityUpReconverValue: Number,
	QuantityUpAlarmLevel: String,
	QuantityUp2Value:Number,
	QuantityUp2ReconverValue: Number,
	QuantityUp2AlarmLevel: String,
	QuantityLowValue: Number,
	QuantityLowReconverValue: Number,
	QuantityLowAlarmLevel: String,
	QuantityLow2Value: Number,
	QuantityLow2ReconverValue: Number,
	QuantityLow2AlarmLevel: String,
	QuantityValue: Number,
	QuantityValueString: String,
	QuantityValueTime: String,
	QuantitySaveTime: String,
	QuantityState: String,
	QuantityStateString: String
}
export interface HisAlarmInfos{
  AlarmUUID: string,
	CUID: string,
	CUName: string,
	DeviceID: string,
	DeviceName: string,
	DeviceType:string,
	DeviceSiteName: string,
	DeviceRoomName: string,
	DeviceModel: string,
	DeviceRatedCapacity: string,
	DeviceBeginRunTime: string,
	QuantityID: string,
	QuantityName: string,
	QuantityType: string,
	QuantityTypeString: string,
	QuantityUnit: string,
	QuantityUpValue: Number,
	QuantityUpReconverValue: Number,
	QuantityUpAlarmLevel: string,
	QuantityUp2Value: Number,
	QuantityUp2ReconverValue: Number,
	QuantityUp2AlarmLevel: string,
	QuantityLowValue: Number,
	QuantityLowReconverValue: Number,
	QuantityLowAlarmLevel: string,
	QuantityLow2Value: Number,
	QuantityLow2ReconverValue: Number,
	QuantityLow2AlarmLevel: string,
	QuantityAlertTrigger: Number,
	QuantityAlertLevel: string,
	QuantityAlert0Show: string,
	QuantityAlert1Show: string,
	QuantityValue: Number,
	QuantityValueString: string,
	QuantityOldValue: 1,
	QuantityOldValueString: string,
	QuantityState: string,
	QuantityStateString: string,
	QuantityOldState: string,
	QuantityOldStateString: string,
	QuantityAlarmTime: string,
	QuantityOldAlarmTime: string,
	QuantityAlarmReason: string,
	QuantityAlarmAckFlag: boolean,
	QuantityAlarmAckTime: string,
	QuantityAlarmAckInfo: string
}

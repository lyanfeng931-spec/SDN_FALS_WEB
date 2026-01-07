export interface QuantityAlarmInfos {
  AreaID: string;
  StationID: string;
  IEquipmentID: string;
  QuantityID: string;
  AreaName: string;
  StationName: string;
  IEquipmentName: string;
  QuantityName: string;
  Unit: string;
  AlarmTime: string;
  AckTime: string;
  AcknowledgeInfo: string;
  QAlarmState: number;
}
export type AllQuantityAlarm = QuantityAlarmInfos[];

export interface ChannelAlarmInfos {
  TDID: string;
  TDName: string;
  AlarmTime: string;
  AckTime: string;
  AcknowledgeInfo: string;
  CAlarmState: number;
  BackObjects: [];
}
export type AllChannelAlarm = ChannelAlarmInfos[];

export interface AlarmInfoBTNIDResult {
  code: number;
  message: string;
  type: string;
  // bSuccess: boolean;
  // strErrorReason: string;
}

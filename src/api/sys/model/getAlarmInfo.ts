interface AlarmInfo{
  varAlarmInfo:{
    DepartmentName:string,
    NamingseverAdder:string,
    ServerID:string,
    AreaID:string,
    AreaName:string,
    StationID:string,
    StationName:string,
    IEquipmentID:string,
    IEquipmentName:string,
    ManufacturerID:string,
    ManufacturerName:string,
    ClassifyID:string,
    ClassifyName:string,
    QuantityID:string,
    QuantityName:string,
    Unit:string,
    Value:string,
    OldValue:string,
    varState:{
      value:number,
    },
    AlarmLevel:{
      value:number,
    },
    // AckAlarmTime:string,
    // Acknowledge:boolean,
    // AcknowledgeInfo:string,
  },
  AckAlarmTime:string,
  Acknowledge:boolean,
  AcknowledgeInfo:string,
}
interface TdalAlarmInfo{
  AlarmType:{
    value:number,
  }
  AlarmChanleNum:string,
  AlarmChanleName:string,
  AlarmLevel:string,
  state:{
    value:number,
  },
  Acknowledge:boolean,
  AlarmTime:string,
  AckTime:string,
  AcknowledgeInfo:string,
  varBackObjects:[],
}
export interface AlarmStatistics{
  varInfo:{
    strGroupID:string,
    nCritalAlarmNum:number, //紧急
    nMajorAlarmNum:number,//主要
    nMinnerAlarmNum:number,//次要
    nWarningAlarmNum:number,//警告
    nIgnoreAlarmNum:number,//
    nTDAlarmIDNum:number,//通道
  }
  
}

// export type varAlarmInfo = AlarmInfo[];
// export type varTdalAlarmInfo = TdalAlarmInfo[];
export interface CurrentAlarmInfo{
  varAlarmInfoSeq:[AlarmInfo],
  TvarTDALARMINFOSeq:[TdalAlarmInfo],
}
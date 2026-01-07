export interface RPAInfo {
  DataSetID: string
  PatrolInspectionID: string
  PatrolInspectionEnable: boolean
  PatrolInspectionName: string
  PatrolInspectionStartTime: string
  PatrolInspectionEndTime: string
  PatrolInspectionCycleInfo: PatrolInspectionCycleInfo
  PIRelationIDInfos: PIRelationIDInfo[]
  PIFunRelationInfos: PIFunRelationInfo[]
  HisPIDataFileNames: Recordable<HisPIDataFileNames>
  Description: string
}

export interface HisPIDataFileNames {
  ReportFileNames: string[]
  RiskCount: number
  ReviewState: number
}

export type CycleType = 'Day' | 'Week' | 'Month'

export type PatrolInspectionCycleInfo = { CycleType: 'Day', CycleTimeDayInfos: CycleTimeDayInfo[] }
  | { CycleType: 'Week', CycleTimeWeekInfos: CycleTimeWeekInfo[] }
  | { CycleType: 'Month', CycleTimeMonthInfos: CycleTimeMonthInfo[] }

export interface CycleTimeDayInfo {
  CycleTime: string
}

export interface CycleTimeWeekInfo {
  CycleTimeWeek: number
  CycleTime: string
}

export interface CycleTimeMonthInfo {
  CycleTimeDay: number
  CycleTime: string
}

export interface PIRelationIDInfo {
  RelationIDType: string
  DataSetID: string
  RelationID: string
  ISelect: boolean
  QuantityIDs?: string[]
}

export interface PIFunRelationInfo extends PIFunInfo {
  DataSetID: string
  PatrolInspectionID: string
  PatrolInspectionFunRelationIDInfos: PIRelationIDInfo[]
  PatrolInspectionFunExParams?: PatrolInspectionFunExParams
}

type PatrolInspectionFunParamType = 'Follow' | 'Custom'

export interface PIFunInfo {
  PatrolInspectionFunID: string
  PatrolInspectionFunName: string
  Description: string
  PatrolInspectionFunParamType: PatrolInspectionFunParamType
  enabled: boolean
}

export interface PatrolInspectionFunExParams {
  Hour: string
}

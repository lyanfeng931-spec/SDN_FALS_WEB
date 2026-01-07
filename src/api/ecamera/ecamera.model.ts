export interface PTZPreset {
  DeviceID: string
  DeviceChannel: number
  PresetIndex: number
  PresetName: string
}

export interface CUQuantityRelationInfo {
  CUQuantityID: string
  AlarmGotoPreset: boolean
  AlarmSaveVideo: boolean
}

export interface RelateQuantity {
  PTZPreset: PTZPreset
  CUQuantityRelationInfos: CUQuantityRelationInfo[]
}

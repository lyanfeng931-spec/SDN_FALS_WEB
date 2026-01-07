import type { TreeNodeStateType } from '@/api/sys/system.model'

export interface RowVO {
  QuantityID: string
  QuantityStateString: string
  QuantityState: TreeNodeStateType
  QuantityAlarmReason: string
  QuantityAlarmTime: string
  QuantityName: string
  QuantityAlarmValueString: string
  QuantityAlarmAckInfo: string
  QuantityAlarmAckTime: string
  QuantityValueString: string
  HasAlarmVideo: string
  TreeNodeBaseInfos: { TreeNodeName: string, TreeNodeID: string, TreeNodeType: string }[]
}

export interface CountInfo {
  GroupID: string
  TreeNodeID: string
  UnknownCount: number
  ClearCount: number
  CriticalCount: number
  MajorCount: number
  MinorCount: number
  HintCount: number
  CriticalAckCount: number
  MajorAckCount: number
  MinorAckCount: number
  HintAckCount: number
  TNUnknownCount: number
  TNClearCount: number
  TNCriticalCount: number
  TNMajorCount: number
  TNMinorCount: number
  TNHintCount: number
  TNCriticalAckCount: number
  TNMajorAckCount: number
  TNMinorAckCount: number
  TNHintAckCount: number
}

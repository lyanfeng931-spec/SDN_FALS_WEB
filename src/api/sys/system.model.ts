export enum TreeNodeStateEnum {
  nsUnknown = '未知/无效',
  nsNormal = '正常',
  nsShield = '告警屏蔽',
  nsHintAck = '提示告警/已确认',
  nsMinorAck = '次要告警/已确认',
  nsMajorAck = '主要告警/已确认',
  nsCriticalAck = '紧急告警/已确认',
  nsHint = '提示告警',
  nsMinor = '次要告警',
  nsMajor = '主要告警',
  nsCritical = '紧急告警',
}

export enum ChannelStateEnum {
  csUnknown = '未知/无效',
  csConnected = '通信连接',
  csDisconnectAck = '通信断开/已确认',
  csDisconnect = '通信断开',
}

export interface ColorConfig {
  TreeNodeState: TreeNodeStateType
  TreeNodeStateString: `${TreeNodeStateEnum}`
  TreeNodeStateColor: string
}

export type TreeNodeStateType = keyof typeof TreeNodeStateEnum

export interface ChannelColorConfig {
  ChannelState: keyof typeof ChannelStateEnum
  ChannelStateString: `${ChannelStateEnum}`
  ChannelStateColor: string
}

export interface SystemConfig {
  Colors: ColorConfig[]
  ChannelColors: ChannelColorConfig[]
}

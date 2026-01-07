export interface TreeNode {
  DataSetID: string
  TreeNodeID: string
  TreeNodeName: string
  TreeNodeType: string
  TreeNodeTypeString: string
  TreeNodeDisplayType: string
  TreeNodeRefObjectID: string
  TreeNodePictureFile: string
  TreeNodeDisplayTypeString: string
  TreeNodeDescribe: string
  TreeNodeDisplayTypeData: TreeNodeDisplayTypeData
  TreeNodeResData: TreeNodeResData
  TreeNodeRegionData: any[]
}

export interface TreeNodeDisplayTypeData {
  CustomType: string
  CenterPoint: number[]
  SceneUrl: string
  StatinMap: string
  FileName: string
  SvgFileName: string
}

export interface TreeNodeResData {
  TreeOlineVideoData: TreeOlineVideoData
  EpolicyResourceinfo: EpolicyResourceinfo
}

export interface TreeOlineVideoData {
  V_ViedeoID: string
}

export interface EpolicyResourceinfo {
  DeviceType: string
  DeviceTypeTms: string
  DeviceBand: string
  DeviceRunTime: string
  ACOutputBranchCount: number
  DCOutputBranchCount: number
  PowerKey: string
  batCount: number
  outsideATS: number
  recCount: number
}

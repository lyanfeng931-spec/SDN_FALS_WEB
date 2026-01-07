export type TreeNodeType = 'ntRoot' | 'ntArea' | 'ntStation' | 'ntRoom' | 'ntDevice'
export enum TreeNodeTypeEnum {
  ntRoot = '根',
  ntArea = '区域',
  ntStation = '站',
  ntRoom = '机房',
  ntDevice = '设备',
}

export type TreeNodeDisplayType = 'dtCustom' | 'dtMap' | 'dtList'
export enum TreeNodeDisplayTypeEnum {
  dtCustom = '自定义',
  dtMap = '地图',
  dtList = '列表',
}

export interface TreeNodeDTO {
  DataSetID: string
  TreeNodeDescribe: string
  TreeNodeDisplayType: TreeNodeDisplayType
  TreeNodeDisplayTypeString: `${TreeNodeDisplayTypeEnum}`
  TreeNodeDisplayTypeData: Record<string, any>
  TreeNodeID: string
  TreeNodeName: string
  TreeNodePictureFile: string
  TreeNodeRefObjectID: string
  TreeNodeRegionData: any[]
  TreeNodeResData: Record<string, any>
  TreeNodeType: TreeNodeType
  TreeNodeTypeString: `${TreeNodeTypeEnum}`
  ChildTreeNodeExInfos?: TreeNodeDTO[]
}

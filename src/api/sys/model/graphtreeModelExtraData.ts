export interface GraphTreeExtraData {

  ZoomScale: string;
  RegionData: number[];
  CenterPoint: number[];
  DisplayType: string;
  ChildRegionData:number[];
  SceneUrl:string;
}
export interface AllTreeNodeData {
  RegionData: number[];
  CenterPoint: number[];
  ChildRegionData:number[];
  SceneUrl:string;
  NodeShowSubType:string,
}
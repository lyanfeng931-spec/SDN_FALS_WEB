export interface SvgJson{
  svgjson:[],
}
export interface SvgData{
  id:
  {
    NodesID:string,
    NodesName:string,
    NodesValue:string,
    NodeState:number,
  }
  
}
export interface SvgResult{
  varNodesStateByNodesID:SvgData,
}
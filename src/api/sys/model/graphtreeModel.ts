import { GraphTreeExtraData ,AllTreeNodeData} from './graphtreeModelExtraData';

export interface GraphTreeData {
  strTreeNodeID: string;
  strTreeNodeName: String;
  eTreeNodeType: number;
  strRefObjectID: string;
  strPictureFile: string;
  eQAlarmState: number;
  eCAlarmState: number;
  eNodeState: number;
  ExtraData?: GraphTreeExtraData[];
}

/**
 * @description: Get graphtree return value
 */
export type AllGraphTreeInfo = GraphTreeData[];

export interface TreeResult {
  code: number;
  message: string;
  type: string;
}
export interface AllTreeData {
  NodeID: string;
  NodeName: String;
  NodeType: number;
  NodeState: string;
  DisplayType: string;
  NodeData?: AllTreeNodeData[];
}

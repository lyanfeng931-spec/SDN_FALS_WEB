import { GraphTreeData } from './graphtreeModel';
import { PowerComAlarmColorInfo } from './powercomAlarmColor';

export interface AllGraphTreeApiResult {
  AllGraphTreeInfo: GraphTreeData[];
  AllPowerComColor: PowerComAlarmColorInfo[];
}
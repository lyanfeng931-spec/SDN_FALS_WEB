export interface YTstates {
  NewRemoteAdjustment: boolean;
  QuantityID: string;
  PreQuantityNum: string;
  RemoteAdjustmentCommands: remoteadjustmentcommands[];
}
interface remoteadjustmentcommands {
  CommandIndex: number;
  CommandName: string;
  CommandCurrentValue: string;
  CommandUsableValues: [];
}
export interface SendYT {
  NewRemoteAdjustment: boolean;
  QuantityID: string;
  RemoteAdjustmentCommands: remote[];
}
interface remote {
  CommandIndex: number;
  CommandName: string;
  CommandCurrentValue: string;
}

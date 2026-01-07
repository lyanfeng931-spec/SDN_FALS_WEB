export interface PowerComAlarmColorInfo {
  ColorID: number;
  ColorEName: string;
  ColorCName: string;
  ColorValue: string;
}
export type AllPowerComColor = PowerComAlarmColorInfo[];

export interface ColorResult {
  code: number;
  message: string;
  type: string;
  // bSuccess: boolean;
  // strErrorReason: string;
}

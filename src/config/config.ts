enum QuantityTypeEnum {
  DI = '遥信',
  DO = '遥控',
  AI = '遥测',
  AO = '遥调',
}

const QuantityTypeLabelMap: Record<keyof typeof QuantityTypeEnum, string> = {
  DI: QuantityTypeEnum.DI,
  DO: QuantityTypeEnum.DO,
  AI: QuantityTypeEnum.AI,
  AO: QuantityTypeEnum.AO,
}

export { QuantityTypeEnum, QuantityTypeLabelMap }

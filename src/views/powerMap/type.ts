export interface ResourceItem {
  id: string
  model?: string
  type: string
  name?: string
  manufacturers?: string
  production_time?: string
  operation_time?: string
  maintenance_time?: string
  maintenance_cycle?: number
  ps?: P[]
  ac_out_branch?: number
  ac_out_capacity?: number[]
  ratedCurrent?: number
  poles?: string
  icw?: number
  transfer_time?: number
  has_ats?: number
  input_capacity?: number
  module_count?: number
  module_capacity?: number
  dc_out_branch?: number
  dc_out_capacity?: number[]
  battery_count?: number
  battery_fuse_capacity?: number[]
  battery?: Battery[]
  dc?: Dc[]
  unit_count?: number
  equipment?: Equipment[]
  specifications?: number
  cable_type?: string
  source_equipment?: string
  source_port?: number
  end_equipment?: string
  end_port?: number
  parentLoadCabinetId?: string
  containedCables?: ContainedCable[]
  orderedKeys?: string[]
}

export interface P {
  source_eq: string
  source_branch: number
  cable_type: string
  cable_specifications: number
}

export interface Battery {
  id: string
  model: string
  type: string
  name: string
  manufacturers: string
  production_time: string
  operation_time: string
  maintenance_time: string
  maintenance_cycle: number
  battery_capacity: number
  single_voltage: number
  single_count: number
  ps: P2[]
}

export interface P2 {
  source_eq: string
  source_branch: number
  cable_type: string
  cable_specifications: number
}

export interface Dc {
  id: string
  model: string
  type: string
  name: string
  manufacturers: string
  production_time: string
  operation_time: string
  maintenance_time: string
  maintenance_cycle: number
  ps: P3[]
  dc_out_branch: number
  dc_out_capacity: number[]
}

export interface P3 {
  source_eq: string
  source_branch: number
  cable_type: string
  cable_specifications: number
}

export interface Equipment {
  id: string
  name: string
  model: string
  manufacturers: string
  production_time: string
  operation_time: string
  maintenance_time: string
  maintenance_cycle: number
  ps: P4[]
  unit_number: string
  type: string
  pdu_input_capacity?: number[]
  pdu_output_capacity?: number[]
}

export interface P4 {
  source_eq: string
  source_branch: number
  cable_type: string
  cable_specifications: number
}

export interface ContainedCable {
  id: string
  type: string
  specifications: number
  cable_type: string
  source_equipment: string
  source_port: number
  end_equipment: string
  end_port: number
  parentLoadCabinetId: string
}

export interface TreeNode {
  key: string
  title: string
  children?: TreeNode[]
  qId?: string
  isLeaf?: boolean
  disabled?: boolean
  defaultValue?: any
  value?: any
}

export interface ValueSourceItem {
  QuantityID: string
  QuantityValue: any
}

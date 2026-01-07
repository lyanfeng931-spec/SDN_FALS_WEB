export interface Dataset {
  DataSetID: string
  DataSetName: string
  DataSetDescribe: string
}

export interface Props { dataset: Dataset, mode: 'ADD' | 'EDIT', allList: Dataset[] }

import type { UploadFileParams } from '/#/axios'
import type { UploadApiResult } from './model/uploadModel'
import { useGlobSetting } from '@/hooks/setting'
import { defHttp } from '@/utils/http/axios'

const { uploadUrl = '' } = useGlobSetting()

/**
 * @description: Upload interface
 */
export function uploadApi(
  params: UploadFileParams,
  onUploadProgress: (progressEvent: ProgressEvent) => void,
) {
  return defHttp.uploadFile<UploadApiResult>(
    {
      url: uploadUrl,
      onUploadProgress,
    },
    params,
  )
}

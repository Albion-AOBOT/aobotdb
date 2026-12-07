import type { GetReadinessResponse } from '../../gen/aobot/api/v1/system_pb'
import type { ReadinessView } from '../../shared/view-types'

export function toReadinessView(response: GetReadinessResponse): ReadinessView {
  return {
    ready: response.ready,
    postgres: response.postgres,
    warehouse: response.warehouse,
    archiveCache: response.archiveCache,
  }
}

import MonitoringLogger from 'loggers/monitoring.log.js'
import StorageLogger from 'loggers/storage.log.js'
import { emitter } from 'services/common.js'

export function logListener() {
	emitter.on('log/monitoring', MonitoringLogger.log)
	emitter.on('log/storage', StorageLogger.log)
}

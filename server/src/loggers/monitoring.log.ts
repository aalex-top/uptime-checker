import { timeSchema } from 'schemas/date.js'
import { emitter } from 'services/common.js'
import { LogService } from 'services/log.service.js'
import { LOG_TYPE, MsgBuilderConfig } from 'types/index.js'

const builder = (msg: string, config?: MsgBuilderConfig) => {
	const time = timeSchema.parse(new Date())
	const type = config?.logType || LOG_TYPE.INFO
	const prefix = `[${time}][${type}][MONITORING]`

	if (!config?.site) return prefix + `[${msg}]`

	const { site } = config
	const siteData = `[ID:${site.id}][URL:${site.url}]`

	return prefix + siteData + `[${msg}]`
}

const MonitoringLogger = new LogService(builder)

export default MonitoringLogger

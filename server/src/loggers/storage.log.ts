import { Site } from '@shared/types.js'
import { timeSchema } from 'schemas/date.js'
import { LogService } from 'services/log.service.js'
import { LOG_TYPE } from 'types/log.js'

const builder = (msg: string, site?: Site) => {
	const time = timeSchema.parse(new Date())
	const prefix = `[${time}][${LOG_TYPE.INFO}][STORAGE]`

	if (!site) return prefix + `[${msg}]`

	const siteData = `[ID:${site.id}][URL:${site.url}]`

	return prefix + siteData + `[${msg}]`
}

const StorageLogger = new LogService(builder)

export default StorageLogger

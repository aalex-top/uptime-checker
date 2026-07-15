import { Site } from '@shared/types.js'
import { emitter } from './common.js'
import Storage from './storage.service.js'
import axios from 'axios'
import MonitorLogger from '../loggers/monitoring.log.js'
import { LOG_TYPE } from 'types/index.js'

const POLLING_INTERVAL = 5000

class MonitoringService {
	private set = new Set<string>()

	private onSiteAdd = (site: Site) => this.poll(site)
	private onSiteRemove = (site: Site) => this.deactivate(site)

	start() {
		MonitorLogger.log('STARTING...')

		const currentSites = Storage.getSites()
		currentSites.forEach(site => {
			this.set.add(site.id)
			this.poll(site)
		})

		emitter.on('site-add', this.onSiteAdd)
		emitter.on('site-remove', this.onSiteRemove)

		MonitorLogger.log('STARTED!')
	}

	private async poll(site: Site) {
		MonitorLogger.log('POLLING...', { site })

		this.set.add(site.id)

		Storage.updateSiteStatus(site.id, 'pending')
		const lastChecked = Date.now()

		try {
			const response = await axios.get(site.url, { timeout: POLLING_INTERVAL })

			const responseTime = Date.now() - lastChecked

			if (response.status === 200) {
				Storage.updateSiteMeta(site.id, {
					lastChecked,
					status: 'up',
					responseTime
				})

				MonitorLogger.log(`SITE IS UP! RESPONSE TIME: ${responseTime}MS`, {
					site
				})
			}
		} catch (error) {
			MonitorLogger.log(`SITE IS DOWN!`, { site, logType: LOG_TYPE.ERROR })

			if (this.set.has(site.id))
				Storage.updateSiteMeta(site.id, {
					lastChecked,
					status: 'down',
					responseTime: Date.now() - lastChecked
				})
		} finally {
			if (this.set.has(site.id))
				setTimeout(() => this.poll(site), POLLING_INTERVAL)
		}
	}

	private deactivate(site: Site) {
		this.set.delete(site.id)

		MonitorLogger.log('POLLING STOPPED', { site })
	}

	stop() {
		MonitorLogger.log('STOPPING...')

		this.set.clear()
		emitter.off('site-add', this.onSiteAdd)
		emitter.off('site-remove', this.onSiteRemove)

		MonitorLogger.log('STOPPED')
	}
}

const Monitoring = new MonitoringService()

export default Monitoring

import { Site } from '@shared/types.js'
import { emitter } from './common.js'
import Storage from './storage.service.js'
import axios from 'axios'

const POLLING_INTERVAL = 5000

class MonitorService {
	private set = new Set<string>()

	private onSiteAdd = (site: Site) => this.poll(site)
	private onSiteRemove = (site: Site) => this.deactivate(site)

	start() {
		const currentSites = Storage.getSites()
		currentSites.forEach(site => {
			this.set.add(site.id)
			this.poll(site)
		})

		emitter.on('site-add', this.onSiteAdd)
		emitter.on('site-remove', this.onSiteRemove)
	}

	private async poll(site: Site) {
		this.set.add(site.id)

		Storage.updateSiteStatus(site.id, 'pending')
		const lastChecked = Date.now()

		try {
			const response = await axios.get(site.url, { timeout: POLLING_INTERVAL })

			console.log('Site ', site.url, ' is up!') // TODO: сделать LogService
			if (response.status === 200) {
				Storage.updateSiteMeta(site.id, {
					lastChecked,
					status: 'up',
					responseTime: Date.now() - lastChecked
				})
			}
		} catch (error) {
			console.error(error) // TODO: сделать LogService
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
	}

	stop() {
		this.set.clear()
		emitter.off('site-add', this.onSiteAdd)
		emitter.off('site-remove', this.onSiteRemove)
	}
}

const Monitoring = new MonitorService()

export default Monitoring

import { Site } from '@shared/types.js'
import { emitter } from './common.js'
import axios from 'axios'
import { LOG_TYPE } from 'types/index.js'

const POLLING_INTERVAL = 5000

class MonitoringService {
	private set = new Set<string>()

	start(sites: Site[]) {
		emitter.emit('log/monitoring', 'STARTING...')

		sites.forEach(site => {
			this.set.add(site.id)
			this.poll(site)
		})

		emitter.on('storage/add-site', this.poll)
		emitter.on('storage/remove-site', this.deactivate)

		emitter.emit('log/monitoring', 'STARTED!')
	}

	private poll = async (site: Site) => {
		emitter.emit('log/monitoring', 'POLLING...', { site })

		this.set.add(site.id)

		emitter.emit('storage/update-site-status', site.id, 'pending')
		const lastChecked = Date.now()

		try {
			const response = await axios.get(site.url, { timeout: POLLING_INTERVAL })

			const responseTime = Date.now() - lastChecked

			if (response.status === 200) {
				emitter.emit('storage/update-site-meta', site.id, {
					lastChecked,
					status: 'up',
					responseTime
				})

				emitter.emit(
					'log/monitoring',
					`SITE IS UP! RESPONSE TIME: ${responseTime}MS`,
					{
						site
					}
				)
			}
		} catch (error) {
			emitter.emit('log/monitoring', `SITE IS DOWN!`, {
				site,
				logType: LOG_TYPE.ERROR
			})

			if (this.set.has(site.id)) {
				emitter.emit('storage/update-site-meta', site.id, {
					lastChecked,
					status: 'down',
					responseTime: Date.now() - lastChecked
				})
			}
		} finally {
			if (this.set.has(site.id))
				setTimeout(() => this.poll(site), POLLING_INTERVAL)
		}
	}

	private deactivate = (site: Site) => {
		this.set.delete(site.id)

		emitter.emit('log/monitoring', 'POLLING STOPPED', { site })
	}

	stop() {
		emitter.emit('log/monitoring', 'STOPPING...')

		this.set.clear()
		emitter.off('storage/add-site', this.poll)
		emitter.off('storage/remove-site', this.deactivate)

		emitter.emit('log/monitoring', 'STOPPED')
	}
}

const Monitoring = new MonitoringService()

export default Monitoring

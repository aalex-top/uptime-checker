import { Site, SiteMeta, SiteStatus } from '@shared/types.js'
import { v4 } from 'uuid'
import { emitter } from './common.js'

// TODO Replace errors with HTTP-requests to database
class StorageService {
	private map = new Map<string, Site>()
	private usedUrls = new Set<string>()

	constructor() {
		emitter.on('storage/update-site-status', this.updateSiteStatus)
		emitter.on('storage/update-site-meta', this.updateSiteMeta)
	}

	private defaultMeta = (): SiteMeta => ({
		status: 'pending',
		lastChecked: null,
		responseTime: null
	})

	private checkSite(id: string) {
		const site = this.map.get(id)

		if (!site)
			throw new Error('Not Found', {
				cause: 'not_found'
			})

		return site
	}

	addSite(url: string) {
		if (this.usedUrls.has(url))
			throw new Error('This website is already being monitored', {
				cause: 'exist'
			})

		this.usedUrls.add(url)

		const id = v4()
		const site = { url, id, meta: this.defaultMeta() }

		this.map.set(id, site)

		emitter.emit('storage/add-site', site)
		emitter.emit('log/storage', 'SITE IS REGISTERED!', site)

		return site
	}

	removeSite(id: string) {
		try {
			const site = this.checkSite(id)

			const { url } = site
			this.usedUrls.delete(url)

			this.map.delete(id)

			emitter.emit('storage/remove-site', site)
			emitter.emit('log/storage', 'SITE IS REMOVED', site)
		} catch (error) {
			throw error
		}
	}

	updateSiteMeta = (id: string, newMeta: Partial<SiteMeta>) => {
		try {
			const site = this.checkSite(id)

			const meta = { ...site.meta, ...newMeta }
			const newSite = { ...site, meta }

			this.map.set(id, newSite)
			emitter.emit(
				'log/storage',
				`SITE META IS UPDATED! META: "${newMeta.toString()}"`,
				site
			)

			return newSite
		} catch (error) {
			throw error
		}
	}

	updateSiteStatus = (id: string, status: SiteStatus) => {
		try {
			const site = this.checkSite(id)

			this.updateSiteMeta(site.id, { ...site.meta, status })
			emitter.emit('log/storage', `STATUS UPDATE: "${status}"`, site)
		} catch (error) {
			throw error
		}
	}

	getSites() {
		return Array.from(this.map.values())
	}
}

const Storage = new StorageService()

export default Storage

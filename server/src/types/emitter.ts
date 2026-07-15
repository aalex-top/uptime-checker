import { Site, SiteMeta, SiteStatus } from '@shared/types.js'
import { MsgBuilderConfig } from './monitoring.js'

export type AppEvents = {
	'log/monitoring': [msg: string, config?: MsgBuilderConfig]
	'log/storage': [msg: string, site?: Site]
	'storage/add-site': [site: Site]
	'storage/remove-site': [site: Site]
	'storage/update-site-meta': [id: Site['id'], newMeta: SiteMeta]
	'storage/update-site-status': [id: Site['id'], status: SiteStatus]
}

export interface StrictEmitter {
	emit<K extends keyof AppEvents>(eventName: K, ...args: AppEvents[K]): boolean
	on<K extends keyof AppEvents>(
		eventName: K,
		listener: (...args: AppEvents[K]) => void
	): StrictEmitter
	once<K extends keyof AppEvents>(
		eventName: K,
		listener: (...args: AppEvents[K]) => void
	): StrictEmitter
	off<K extends keyof AppEvents>(
		eventName: K,
		listener: (...args: AppEvents[K]) => void
	): StrictEmitter
}

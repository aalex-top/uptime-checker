export type BaseSite = {
	id: string
	url: string
}

export type SiteStatus = 'up' | 'pending' | 'down'

export type SiteMeta = {
	lastChecked: number | null
	responseTime: number | null
	status: SiteStatus
}

export type Site = BaseSite & { meta: SiteMeta }

export type BaseSite = {
	id: string
	url: string
}

type SiteStatus = 'up' | 'pending' | 'down'

export type SiteMeta = {
	lastChecked: number | null
	responseTime: number | null
	status: SiteStatus
}

export type Site = BaseSite & { meta: SiteMeta }

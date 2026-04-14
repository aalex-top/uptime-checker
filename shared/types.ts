export type BaseSite = {
	id: string
	url: string
}

enum SITE_STATUS {
	'UP' = 'UP',
	'PENDING' = 'PENDING',
	'DOWN' = 'DOWN'
}

type SiteMeta = {
	lastChecked?: number
	responseTime?: number
	status: SITE_STATUS
}

export type Site = BaseSite & { meta: SiteMeta }

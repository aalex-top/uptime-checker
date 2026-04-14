import { Router } from 'express'
import Storage from '../services/storage.service.js'

const router = Router()

// GET /api/sites
router.get('/', (_, res) => res.json(Storage.getSites()))

// POST /api/sites/
router.post('/', (req, res) => {
	try {
		const { url } = req.body

		if (!url) {
			return res.status(400).json({ error: 'Incorrect payload: no url passed' })
		}

		const createdSite = Storage.addSite(url)

		return res.status(201).json(createdSite)
	} catch (error) {
		if (error instanceof Error && error.cause === 'exist') {
			return res.status(409).json({ error: error.message })
		}

		return res.status(500).json({ error: 'Server Error' })
	}
})

// DELETE /api/sites/:id
router.delete('/:id', (req, res) => {
	try {
		const id = req.params.id

		if (!id) {
			return res
				.status(400)
				.json({ error: 'Incorrect request: "id" url parameter is not passed' })
		}

		Storage.removeSite(id)

		return res.status(200)
	} catch (error) {
		if (error instanceof Error && error.cause === 'not_found') {
			return res.status(404).json({ error: error.message })
		}

		return res.status(500).json({ error: 'Server Error' })
	}
})

// PUT /api/sites/:id
router.put('/:id', (req, res) => {
	try {
		const id = req.params.id

		if (!id) {
			return res
				.status(400)
				.json({ error: 'Incorrect request: "id" url parameter is not passed' })
		}

		const { meta } = req.body

		if (!meta) {
			return res
				.status(400)
				.json({ error: 'Incorrect payload: "meta" field is not passed' })
		}

		const updatedSite = Storage.updateSiteMeta(id, meta)

		return res.status(200).json(updatedSite)
	} catch (error) {
		if (error instanceof Error && error.cause === 'not_found') {
			return res.status(404).json({ error: error.message })
		}

		return res.status(500).json({ error: 'Server Error' })
	}
})

export default router

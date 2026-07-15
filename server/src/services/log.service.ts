import fs from 'node:fs/promises'
import path from 'node:path'
import { dateSchema } from 'schemas/date.js'

const DEFAULT_LOG_PATH = 'log'

// TODO Add logs queue
export class LogService<T extends (...args: any[]) => string> {
	constructor(
		private msgBuilder: T,
		private logPath: string = path.resolve(DEFAULT_LOG_PATH)
	) {}

	public log = async (...args: Parameters<T>) => {
		if (!this.msgBuilder) return

		const msg = this.msgBuilder(...args)
		await this.write(msg)
	}

	private async write(msg: string) {
		const currDate = dateSchema.parse(new Date())
		const fileName = currDate + '.log'

		await fs.mkdir(this.logPath, { recursive: true })

		await fs.appendFile(path.join(this.logPath, fileName), msg + '\n')
	}
}

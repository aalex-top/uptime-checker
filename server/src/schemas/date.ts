import { z } from 'zod'

export const dateSchema = z
	.date()
	.transform(d => d.toISOString().slice(0, 10))
	.catch('Некорректная дата')

export const timeSchema = z
	.date()
	.transform(d => d.toISOString().slice(11, 19))
	.catch('Некорректное время')

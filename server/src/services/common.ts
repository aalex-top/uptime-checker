import { StrictEmitter } from 'types/emitter.js'
import EventEmitter from 'node:events'

export const emitter = new EventEmitter() as StrictEmitter

// Standalone Node tests do not use the Next.js server resolver. No production imports.
import { createRequire, Module } from 'node:module'
const require = createRequire(import.meta.url)
const boundaryId = require.resolve('server-only')
const boundary = new Module(boundaryId)
boundary.loaded = true
require.cache[boundaryId] = boundary

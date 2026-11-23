import { generateApi } from 'swagger-typescript-api'
import path from 'node:path'
import fs from 'node:fs'
const swaggerPath = process.env.LIGHTING_SWAGGER_PATH || 'docs/lighting-equipment-swagger.json'
const spec = JSON.parse(fs.readFileSync(swaggerPath, 'utf8'))
// Авторизация написана вручную на Axios. Генерируем только домен светильников.
spec.paths = Object.fromEntries(Object.entries(spec.paths).filter(([url]) => url.startsWith('/lighting-equipment')))
await generateApi({ spec, output: path.resolve('src/api/generated'), fileName: 'LightingEquipmentApi.ts', apiClassName: 'LightingEquipmentApi', httpClientType: 'axios', generateClient: true, extractRequestParams: true })

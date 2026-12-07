import { test } from 'node:test'
import assert from 'node:assert/strict'
import { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'
import { createLightingStore } from '../src/store/store'
import { lightingEquipmentClient, lightingMediaUrl } from '../src/api/lightingEquipmentClient'
import { loadLightingEquipment, loadLightingEquipmentFeed, lightingEquipmentPowerChanged, initialLightingEquipmentState, saveLightingEquipmentAttributes } from '../src/store/lightingEquipmentSlice'
import { lightingUserAuthenticated, lightingUserSignedOut } from '../src/store/lightingUserSlice'

const user = { userId: 1, login: 'a.parahnevich', fullName: 'Парахневич А.' }
const response = (config: InternalAxiosRequestConfig, data: unknown): AxiosResponse => ({ config, data, headers: {}, status: 200, statusText: 'OK' })
test('гостевой fallback, параметры фильтра и отсутствие JWT из localStorage', async () => {
  const store = createLightingStore()
  store.dispatch(lightingEquipmentPowerChanged({ minPowerWatt: 4.5, maxPowerWatt: 5 }))
  lightingEquipmentClient.instance.defaults.adapter = async config => {
    assert.equal(config.url, '/lighting-equipment')
    assert.deepEqual(config.params, { minPowerWatt: 4.5, maxPowerWatt: 5 })
    assert.equal(config.headers.Authorization, undefined)
    throw new AxiosError('offline', 'ERR_NETWORK', config)
  }
  await store.dispatch(loadLightingEquipment())
  assert.equal(store.getState().lightingEquipment.source, 'mock')
  assert.deepEqual(store.getState().lightingEquipment.items.map(item => item.equipmentId), [1, 4])
})
test('авторизованному пользователю mock не выдаётся; выход очищает фильтр и данные', async () => {
  const store = createLightingStore()
  store.dispatch(lightingUserAuthenticated({ user, token: 'test-jwt' }))
  store.dispatch(lightingEquipmentPowerChanged({ minPowerWatt: 4, maxPowerWatt: 5 }))
  lightingEquipmentClient.instance.defaults.adapter = async config => {
    assert.equal(config.headers.Authorization, 'Bearer test-jwt')
    throw new AxiosError('offline', 'ERR_NETWORK', config)
  }
  const action = await store.dispatch(loadLightingEquipment())
  assert.ok(loadLightingEquipment.rejected.match(action))
  assert.equal(store.getState().lightingEquipment.source, null)
  store.dispatch(lightingUserSignedOut())
  assert.deepEqual(store.getState().lightingEquipment, initialLightingEquipmentState)
  assert.equal(createLightingStore().getState().lightingUser.token, null)
})
test('запоздавший запрос после выхода не возвращает приватные данные', async () => {
  const store = createLightingStore()
  store.dispatch(lightingUserAuthenticated({ user, token: 'test-jwt' }))
  let finish!: () => void
  lightingEquipmentClient.instance.defaults.adapter = config => new Promise(resolve => { finish = () => resolve(response(config, [{ equipmentId: 90, equipmentName: 'Private', isCreatedByCurrentUser: 1 }])) })
  const request = store.dispatch(loadLightingEquipment())
  store.dispatch(lightingUserSignedOut())
  finish()
  await request
  assert.deepEqual(store.getState().lightingEquipment.items, [])
  assert.deepEqual(store.getState().lightingEquipment.pending, {})
})
test('HTTP 404 не подменяется mock; путь S3 сохраняет имя объекта', async () => {
  const store = createLightingStore()
  lightingEquipmentClient.instance.defaults.adapter = async config => { throw new AxiosError('not found', 'ERR_BAD_REQUEST', config, undefined, response(config, { description: 'Светильник не найден' }) && { ...response(config, { description: 'Светильник не найден' }), status: 404 }) }
  await store.dispatch(loadLightingEquipmentFeed(1))
  assert.equal(store.getState().lightingEquipment.feed, null)
  assert.equal(store.getState().lightingEquipment.error, 'Светильник не найден')
  assert.equal(lightingMediaUrl('http://localhost:9000/lighting-equipment/a.jpg'), '/s3/lighting-equipment/a.jpg')
})

test('характеристики читаются из API и заменяются через сгенерированный клиент', async () => {
 const store = createLightingStore()
 store.dispatch(lightingUserAuthenticated({ user, token: 'attributes-test' }))
 lightingEquipmentClient.instance.defaults.adapter = async config => response(config, { equipmentId: 1, equipmentName: 'Лампа', creator: user, attributes: [{ attributeId: 1, attributeName: 'Цоколь', attributeValue: 'E27' }] })
 await store.dispatch(loadLightingEquipmentFeed(1))
 assert.equal(store.getState().lightingEquipment.feed?.attributes?.[0].attributeValue, 'E27')
 assert.equal(store.getState().lightingEquipment.feed?.creatorId, 1)
 lightingEquipmentClient.instance.defaults.adapter = async config => {
  assert.equal(config.url, '/lighting-equipment/1/attributes')
  assert.equal(config.method, 'put')
  assert.equal(config.headers.Authorization, 'Bearer attributes-test')
  assert.deepEqual(JSON.parse(config.data), { attributes: [] })
  return response(config, [{ attributeId: 1, attributeName: 'Цоколь', attributeValue: '' }])
 }
 await store.dispatch(saveLightingEquipmentAttributes({ equipmentId: 1, attributes: [] }))
 assert.deepEqual(store.getState().lightingEquipment.feed?.attributes, [{ attributeId: 1, attributeName: 'Цоколь', attributeValue: '' }])
})

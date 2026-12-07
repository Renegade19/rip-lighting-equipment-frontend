import { createAsyncThunk, createSlice, isAnyOf, isPending, isRejected, type PayloadAction } from '@reduxjs/toolkit'
import axios from 'axios'
import { lightingEquipmentClient, lightingAuthorization, lightingError, lightingMediaUrl, isLightingBackendUnavailable } from '../api/lightingEquipmentClient'
import { lightingEquipmentMock } from '../mocks/lightingEquipmentMock'
import { defaultLightingEquipmentPowerFilter, filterLightingEquipment, getLightingEquipmentById } from '../modules/lightingEquipmentRepository'
import { lightingUserAuthenticated, lightingUserSignedOut } from './lightingUserSlice'
import type { RootState } from './store'
import type { LightingEquipment, LightingEquipmentPowerFilter, LightingEquipmentAttribute } from '../types/lightingEquipment'
import type { DsLightingEquipmentSerializer, DsLightingEquipmentFeedSerializer, DsLightingEquipmentTileSerializer } from '../api/generated/LightingEquipmentApi'

import { lightingPagesDemo } from '../lightingDeployment'

type RequestConfig = { state: RootState; rejectValue: string }
const equipmentThunk = createAsyncThunk.withTypes<RequestConfig>()
export function normalizeLightingEquipment(row: DsLightingEquipmentSerializer | DsLightingEquipmentFeedSerializer | DsLightingEquipmentTileSerializer): LightingEquipment {
  if (!row.equipmentId || !row.equipmentName) throw new Error('Некорректный ответ веб-сервиса.')
  const detail = row as DsLightingEquipmentFeedSerializer & DsLightingEquipmentSerializer & DsLightingEquipmentTileSerializer
  return { equipmentId: row.equipmentId, equipmentName: row.equipmentName,
    shortDescription: detail.shortDescription || '', equipmentStatus: detail.equipmentStatus === 'черновик' ? 'черновик' : 'опубликован',
    imageUrl: lightingMediaUrl(row.imageUrl), videoUrl: lightingMediaUrl(detail.videoUrl),
    powerWatt: row.powerWatt ?? 0, beamAngleDeg: detail.beamAngleDeg ?? 0,
    likesTotal: detail.likesTotal ?? 0, isCreatedByCurrentUser: detail.isCreatedByCurrentUser ?? 0,
    isLikedByCurrentUser: detail.isLikedByCurrentUser ?? 0, creatorId: detail.creatorId ?? detail.creator?.userId,
    attributes: (detail.attributes || []).map(a => ({ attributeId: a.attributeId, attributeName: a.attributeName || '', attributeValue: a.attributeValue || '' })),
  }
}
export const loadLightingEquipment = equipmentThunk('lightingEquipment/loadLightingEquipment', async (_, { getState, rejectWithValue, signal }) => {
  const { powerFilter } = getState().lightingEquipment
  const token = getState().lightingUser.token
  if (lightingPagesDemo) return { items: filterLightingEquipment(lightingEquipmentMock, powerFilter), source: 'mock' as const }
  try {
    const { data } = await lightingEquipmentClient.lightingEquipment.lightingEquipmentList(powerFilter, { ...lightingAuthorization(token), signal })
    return { items: data.map(normalizeLightingEquipment), source: 'backend' as const }
  } catch (error) {
    if (!token && isLightingBackendUnavailable(error)) return { items: filterLightingEquipment(lightingEquipmentMock, powerFilter), source: 'mock' as const }
    return rejectWithValue(lightingError(error))
  }
})
export const loadLightingEquipmentFeed = equipmentThunk('lightingEquipment/loadLightingEquipmentFeed', async (equipmentId: number | undefined, { getState, rejectWithValue, signal }) => {
  const token = getState().lightingUser.token
  const mockEquipment = () => equipmentId === undefined
    ? lightingEquipmentMock.find(item => item.equipmentStatus === 'опубликован')
    : getLightingEquipmentById(String(equipmentId))
  if (lightingPagesDemo) {
    const equipment = mockEquipment()
    return equipment
      ? { equipment, source: 'mock' as const }
      : rejectWithValue('Светильник недоступен.')
  }
  try {
    const { data } = await lightingEquipmentClient.lightingEquipment.feedList({ equipmentId }, { ...lightingAuthorization(token), signal })
    return { equipment: normalizeLightingEquipment(data), source: 'backend' as const }
  } catch (error) {
    if (!token && isLightingBackendUnavailable(error)) {
      const equipment = mockEquipment()
      if (equipment) return { equipment, source: 'mock' as const }
    }
    return rejectWithValue(lightingError(error))
  }
})
export const loadLightingEquipmentDraft = equipmentThunk('lightingEquipment/loadLightingEquipmentDraft', async (_, { getState, rejectWithValue, signal }) => {
  try {
    const { data } = await lightingEquipmentClient.lightingEquipment.draftList({ ...lightingAuthorization(getState().lightingUser.token), signal })
    return normalizeLightingEquipment(data)
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) return null
    return rejectWithValue(lightingError(error))
  }
})
export const createLightingEquipment = equipmentThunk('lightingEquipment/createLightingEquipment', async (input: { equipmentName: string; equipmentImage: File; equipmentVideo: File }, { getState, rejectWithValue }) => {
  try {
    const { data } = await lightingEquipmentClient.lightingEquipment.lightingEquipmentCreate(input, lightingAuthorization(getState().lightingUser.token))
    return normalizeLightingEquipment(data)
  } catch (error) { return rejectWithValue(lightingError(error)) }
})
export const publishLightingEquipment = equipmentThunk('lightingEquipment/publishLightingEquipment', async (input: { equipmentId: number; shortDescription: string; powerWatt: number; beamAngleDeg: number; attributes?: LightingEquipmentAttribute[] }, { getState, rejectWithValue }) => {
  try {
    const { equipmentId, ...fields } = input
    const { data } = await lightingEquipmentClient.lightingEquipment.publishUpdate({ equipmentId }, fields, lightingAuthorization(getState().lightingUser.token))
    return normalizeLightingEquipment(data)
  } catch (error) { return rejectWithValue(lightingError(error)) }
})
export const saveLightingEquipmentAttributes = equipmentThunk('lightingEquipment/saveLightingEquipmentAttributes', async (input: { equipmentId: number; attributes: LightingEquipmentAttribute[] }, { getState, rejectWithValue }) => {
  try {
    const { data } = await lightingEquipmentClient.lightingEquipment.attributesUpdate({ equipmentId: input.equipmentId }, { attributes: input.attributes }, lightingAuthorization(getState().lightingUser.token))
    return { equipmentId: input.equipmentId, attributes: data.map(a => ({ attributeId: a.attributeId, attributeName: a.attributeName || '', attributeValue: a.attributeValue || '' })) }
  } catch (error) { return rejectWithValue(lightingError(error)) }
})
export const deleteLightingEquipment = equipmentThunk('lightingEquipment/deleteLightingEquipment', async (equipmentId: number, { getState, rejectWithValue }) => {
  try {
    await lightingEquipmentClient.lightingEquipment.lightingEquipmentDelete({ equipmentId }, lightingAuthorization(getState().lightingUser.token))
    return equipmentId
  } catch (error) { return rejectWithValue(lightingError(error)) }
})
export const setLightingEquipmentLike = equipmentThunk('lightingEquipment/setLightingEquipmentLike', async (input: { equipmentId: number; equipmentLike: number }, { getState, rejectWithValue }) => {
  try {
    const { data } = await lightingEquipmentClient.lightingEquipment.likeCreate({ equipmentId: input.equipmentId }, { equipmentLike: input.equipmentLike }, lightingAuthorization(getState().lightingUser.token))
    return data
  } catch (error) { return rejectWithValue(lightingError(error)) }
})
export interface LightingEquipmentState {
  powerFilter: LightingEquipmentPowerFilter
  items: LightingEquipment[]
  feed: LightingEquipment | null
  draft: LightingEquipment | null
  source: 'backend' | 'mock' | null
  pending: Record<string, string>
  error: string | null
  revision: number
}
export const initialLightingEquipmentState: LightingEquipmentState = { powerFilter: { ...defaultLightingEquipmentPowerFilter }, items: [], feed: null, draft: null, source: null, pending: {}, error: null, revision: 0 }
const slice = createSlice({ name: 'lightingEquipment', initialState: initialLightingEquipmentState,
  reducers: {
    lightingEquipmentPowerChanged(state, action: PayloadAction<LightingEquipmentPowerFilter>) {
      const { minPowerWatt, maxPowerWatt } = action.payload
      state.powerFilter = { minPowerWatt: Math.min(minPowerWatt, maxPowerWatt), maxPowerWatt: Math.max(minPowerWatt, maxPowerWatt) }
    },
    lightingEquipmentErrorCleared(state) { state.error = null },
  },
  extraReducers: builder => {
    builder.addCase(lightingUserSignedOut, () => ({ ...initialLightingEquipmentState, pending: {}, items: [] }))
      .addCase(lightingUserAuthenticated, state => { state.items = []; state.feed = null; state.draft = null; state.pending = {}; state.error = null; state.source = null })
    const current = (state: LightingEquipmentState, type: string, requestId: string) => state.pending[type] === requestId
    builder.addCase(loadLightingEquipment.fulfilled, (state, action) => {
      if (!current(state, loadLightingEquipment.typePrefix, action.meta.requestId)) return
      state.items = action.payload.items; state.source = action.payload.source
    }).addCase(loadLightingEquipmentFeed.fulfilled, (state, action) => {
      if (!current(state, loadLightingEquipmentFeed.typePrefix, action.meta.requestId)) return
      state.feed = action.payload.equipment; state.source = action.payload.source
    }).addCase(loadLightingEquipmentDraft.fulfilled, (state, action) => {
      if (current(state, loadLightingEquipmentDraft.typePrefix, action.meta.requestId)) state.draft = action.payload
    }).addCase(createLightingEquipment.fulfilled, (state, action) => {
      if (current(state, createLightingEquipment.typePrefix, action.meta.requestId)) state.draft = action.payload
    }).addCase(publishLightingEquipment.fulfilled, (state, action) => {
      if (!current(state, publishLightingEquipment.typePrefix, action.meta.requestId)) return
      state.draft = null; state.revision++
    }).addCase(deleteLightingEquipment.fulfilled, (state, action) => {
      if (!current(state, deleteLightingEquipment.typePrefix, action.meta.requestId)) return
      state.items = state.items.filter(item => item.equipmentId !== action.payload)
      if (state.draft?.equipmentId === action.payload) state.draft = null
      if (state.feed?.equipmentId === action.payload) state.feed = null
      state.revision++
    }).addCase(setLightingEquipmentLike.fulfilled, (state, action) => {
      if (!current(state, setLightingEquipmentLike.typePrefix, action.meta.requestId)) return
      if (state.feed && state.feed.equipmentId === action.payload.equipmentId) Object.assign(state.feed, action.payload)
      const tile = state.items.find(item => item.equipmentId === action.payload.equipmentId)
      if (tile) tile.likesTotal = action.payload.likesTotal
    })
    builder.addCase(saveLightingEquipmentAttributes.fulfilled, (state, action) => {
      if (!current(state, saveLightingEquipmentAttributes.typePrefix, action.meta.requestId)) return
      if (state.feed?.equipmentId === action.payload.equipmentId) state.feed.attributes = action.payload.attributes
      if (state.draft?.equipmentId === action.payload.equipmentId) state.draft.attributes = action.payload.attributes
    })
    const thunks = [saveLightingEquipmentAttributes, loadLightingEquipment, loadLightingEquipmentFeed, loadLightingEquipmentDraft, createLightingEquipment, publishLightingEquipment, deleteLightingEquipment, setLightingEquipmentLike] as const
    // Request id защищает от ответов старого фильтра, выхода и смены пользователя.
    builder.addMatcher(isPending(...thunks), (state, action) => {
      state.pending[action.type.slice(0, -8)] = action.meta.requestId; state.error = null
    }).addMatcher(isRejected(...thunks), (state, action) => {
      const operation = action.type.replace(/\/rejected$/, '')
      if (!current(state, operation, action.meta.requestId)) return
      delete state.pending[operation]
      if (!action.meta.aborted) state.error = action.payload || 'Ошибка запроса.'
    }).addMatcher(isAnyOf(...thunks.map(thunk => thunk.fulfilled)), (state, action) => {
      const operation = action.type.replace(/\/fulfilled$/, '')
      if (current(state, operation, action.meta.requestId)) delete state.pending[operation]
    })
  },
})
export const { lightingEquipmentPowerChanged, lightingEquipmentErrorCleared } = slice.actions
export default slice.reducer

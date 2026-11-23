import { configureStore } from '@reduxjs/toolkit'
import lightingEquipment from './lightingEquipmentSlice'
import lightingUser from './lightingUserSlice'
// configureStore включает redux-thunk и Redux DevTools. Состояние не персистируется.
export const createLightingStore = () => configureStore({ reducer: { lightingEquipment, lightingUser } })
export const lightingStore = createLightingStore()
export type RootState = ReturnType<typeof lightingStore.getState>
export type LightingDispatch = typeof lightingStore.dispatch

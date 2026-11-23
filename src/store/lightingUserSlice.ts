import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { LightingUser } from '../types/lightingEquipment'
// JWT намеренно не восстанавливается из localStorage после F5: требование ЛР6.
export interface LightingUserState { user: LightingUser | null; token: string | null; pending: boolean; error: string | null }
export const initialLightingUserState: LightingUserState = { user: null, token: null, pending: false, error: null }
const slice = createSlice({ name: 'lightingUser', initialState: initialLightingUserState,
  reducers: {
    lightingUserRequestStarted(state) { state.pending = true; state.error = null },
    lightingUserAuthenticated(state, action: PayloadAction<{ user: LightingUser; token: string }>) { Object.assign(state, action.payload, { pending: false, error: null }) },
    lightingUserRequestFailed(state, action: PayloadAction<string>) { state.pending = false; state.error = action.payload },
    lightingUserSignedOut: () => ({ ...initialLightingUserState }),
  },
})
export const { lightingUserRequestStarted, lightingUserAuthenticated, lightingUserRequestFailed, lightingUserSignedOut } = slice.actions
export default slice.reducer

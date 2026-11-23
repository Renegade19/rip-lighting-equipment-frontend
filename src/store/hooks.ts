import { useDispatch, useSelector } from 'react-redux'
import type { LightingDispatch, RootState } from './store'
export const useLightingDispatch = useDispatch.withTypes<LightingDispatch>()
export const useLightingSelector = useSelector.withTypes<RootState>()

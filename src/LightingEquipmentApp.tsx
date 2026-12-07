import { useEffect } from 'react'
import { Alert, Button, Spinner } from 'react-bootstrap'
import { Provider } from 'react-redux'
import { BrowserRouter, HashRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { LightingEquipmentNavigation } from './components/LightingEquipmentNavigation'
import { LightingEquipmentTilePage } from './pages/LightingEquipmentTilePage'
import { LightingEquipmentFeedPage } from './pages/LightingEquipmentFeedPage'
import { LightingEquipmentAddPage } from './pages/LightingEquipmentAddPage'
import { LightingUserLoginPage } from './pages/LightingUserLoginPage'
import { lightingStore } from './store/store'
import { useLightingDispatch, useLightingSelector } from './store/hooks'
import { lightingEquipmentPowerChanged, loadLightingEquipment } from './store/lightingEquipmentSlice'
import { lightingPagesDemo } from './lightingDeployment'

function LightingEquipmentLayout() {
  const dispatch = useLightingDispatch()
  const { items, powerFilter, pending, error, source, revision } = useLightingSelector(state => state.lightingEquipment)
  const { token, pending: userPending, error: userError } = useLightingSelector(state => state.lightingUser)
  const location = useLocation()
  const isFeed = location.pathname.startsWith('/lighting-equipment/feed')
  const busy = userPending || Object.keys(pending).length > 0
  useEffect(() => {
    const request = dispatch(loadLightingEquipment())
    return () => { request.abort() }
  }, [dispatch, powerFilter, token, revision])
  return <div className={`lighting-equipment-screen${isFeed ? ' lighting-equipment-screen-feed' : ''}`}>
    {(error || userError) && <Alert className="lighting-equipment-error" variant="danger" role="alert">{error || userError}<Button variant="link" disabled={busy} onClick={() => dispatch(loadLightingEquipment())}>Повторить загрузку</Button></Alert>}
    {source === 'mock' && !token && <div className="lighting-equipment-source" role="status">{lightingPagesDemo ? 'Демонстрационные данные' : 'Веб-сервис недоступен · демонстрационные данные'}</div>}
    {busy && <div className="lighting-equipment-busy" role="status"><Spinner animation="border" size="sm" /><span>Выполняется запрос…</span></div>}
    <main className="lighting-equipment-content" aria-busy={busy}>
      <fieldset className="lighting-equipment-interactions" disabled={busy} inert={busy}>
        <Routes>
          <Route path="/" element={<Navigate to="/lighting-equipment" replace />} />
          <Route path="/lighting-equipment" element={<LightingEquipmentTilePage lightingEquipment={items} isLightingEquipmentLoading={!!pending[loadLightingEquipment.typePrefix]} powerFilter={powerFilter} onApplyLightingEquipmentPower={filter => dispatch(lightingEquipmentPowerChanged(filter))} />} />
          <Route path="/lighting-equipment/feed" element={<LightingEquipmentFeedPage />} />
          <Route path="/lighting-equipment/feed/:equipmentId" element={<LightingEquipmentFeedPage />} />
          <Route path="/lighting-equipment/add" element={<LightingEquipmentAddPage />} />
          <Route path="/lighting-users/login" element={token || lightingPagesDemo ? <Navigate to="/lighting-equipment" replace /> : <LightingUserLoginPage />} />
          <Route path="*" element={<div className="lighting-equipment-not-found"><h1>Страница не найдена</h1><Link to="/lighting-equipment">Открыть светильники</Link></div>} />
        </Routes>
      </fieldset>
    </main>
    <LightingEquipmentNavigation />
  </div>
}
export function LightingEquipmentApp() {
  const Router = lightingPagesDemo ? HashRouter : BrowserRouter
  return <Provider store={lightingStore}><Router><LightingEquipmentLayout /></Router></Provider>
}

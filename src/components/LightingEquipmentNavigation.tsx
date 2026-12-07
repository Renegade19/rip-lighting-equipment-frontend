import { Nav, Navbar } from 'react-bootstrap'
import { NavLink, useNavigate } from 'react-router-dom'
import { LightingEquipmentIcon } from './LightingEquipmentIcon'
import { useLightingDispatch, useLightingSelector } from '../store/hooks'
import { lightingUserClient, lightingTokenKey, lightingAuthorization, lightingError } from '../api/lightingEquipmentClient'
import { lightingUserRequestStarted, lightingUserSignedOut, lightingUserRequestFailed } from '../store/lightingUserSlice'
import { lightingPagesDemo } from '../lightingDeployment'

export function LightingEquipmentNavigation() {
  const dispatch = useLightingDispatch()
  const navigate = useNavigate()
  const { token } = useLightingSelector(state => state.lightingUser)
  const busy = useLightingSelector(state => state.lightingUser.pending || Object.keys(state.lightingEquipment.pending).length > 0)
  return <Navbar as="nav" className="lighting-equipment-navigation" aria-label="Разделы LumiCalc"><Nav activeKey="">
    <Nav.Link as={NavLink} to="/lighting-equipment/feed" disabled={busy}><LightingEquipmentIcon name="feed" /><span>Лента</span></Nav.Link>
    <Nav.Link as={NavLink} to="/lighting-equipment/add" disabled={!token || busy}><LightingEquipmentIcon name="add" /><span>Добавление</span></Nav.Link>
    <Nav.Link as={NavLink} to="/lighting-equipment" end disabled={busy}><LightingEquipmentIcon name="tiles" /><span>Плитка</span></Nav.Link>
    {token ? <Nav.Link as="button" type="button" disabled={busy} onClick={async () => {
      dispatch(lightingUserRequestStarted())
      try {
        // Деавторизация также вручную: Axios → dispatch обычного action.
        await lightingUserClient.post('/logout', null, lightingAuthorization(token))
        localStorage.removeItem(lightingTokenKey)
        dispatch(lightingUserSignedOut())
        navigate('/lighting-equipment')
      } catch (error) { dispatch(lightingUserRequestFailed(lightingError(error))) }
    }}><LightingEquipmentIcon name="login" /><span>Выход</span></Nav.Link>
      : <Nav.Link as={NavLink} to="/lighting-users/login" disabled={lightingPagesDemo || busy}><LightingEquipmentIcon name="login" /><span>Вход</span></Nav.Link>}
  </Nav></Navbar>
}

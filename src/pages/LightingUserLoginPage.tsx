import { useState } from 'react'
import { Button, Form } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'
import { lightingUserClient, lightingTokenKey, lightingError } from '../api/lightingEquipmentClient'
import { useLightingDispatch } from '../store/hooks'
import { lightingUserAuthenticated, lightingUserRequestStarted, lightingUserRequestFailed } from '../store/lightingUserSlice'
import type { LightingUser } from '../types/lightingEquipment'

export function LightingUserLoginPage() {
  const dispatch = useLightingDispatch()
  const navigate = useNavigate()
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  return <section className="lighting-equipment-form-page"><h1>Вход проектировщика</h1>
    <Form onSubmit={async event => {
      event.preventDefault()
      dispatch(lightingUserRequestStarted())
      try {
        // Авторизация: обычный Axios, без кодогенерации и без thunk.
        const { data } = await lightingUserClient.post<{ accessToken: string; user: LightingUser }>('/login', { login, password })
        localStorage.setItem(lightingTokenKey, data.accessToken)
        dispatch(lightingUserAuthenticated({ user: data.user, token: data.accessToken }))
        navigate('/lighting-equipment')
      } catch (error) { dispatch(lightingUserRequestFailed(lightingError(error))) }
    }}>
      <Form.Group controlId="lighting-user-login"><Form.Label>Логин</Form.Label><Form.Control required autoComplete="username" value={login} onChange={event => setLogin(event.target.value)} /></Form.Group>
      <Form.Group controlId="lighting-user-password"><Form.Label>Пароль</Form.Label><Form.Control required type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} /></Form.Group>
      <Button type="submit">Войти</Button>
    </Form>
  </section>
}

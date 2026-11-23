import { useEffect, useState } from 'react'
import { Alert, Button, Modal, Form } from 'react-bootstrap'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { LightingEquipmentVideo } from '../components/LightingEquipmentVideo'
import { LightingEquipmentIcon } from '../components/LightingEquipmentIcon'
import { getNextLightingEquipment } from '../modules/lightingEquipmentRepository'
import { loadLightingEquipmentFeed, setLightingEquipmentLike, saveLightingEquipmentAttributes } from '../store/lightingEquipmentSlice'
import { useLightingDispatch, useLightingSelector } from '../store/hooks'
import { LightingEquipmentAttributeList, LightingEquipmentAttributeEditor } from '../components/LightingEquipmentAttributes'
import type { LightingEquipment, LightingEquipmentAttribute } from '../types/lightingEquipment'
function LightingEquipmentFeedContent({ equipment, nextEquipment }: { equipment: LightingEquipment; nextEquipment?: LightingEquipment }) {
  const dispatch = useLightingDispatch()
  const navigate = useNavigate()
  const token = useLightingSelector(state => state.lightingUser.token)
  const [showAttributes, setShowAttributes] = useState(false)
  const [editingAttributes, setEditingAttributes] = useState(false)
  const [attributes, setAttributes] = useState<LightingEquipmentAttribute[]>([])
  const user = useLightingSelector(state => state.lightingUser.user)
  const busy = useLightingSelector(state => Object.keys(state.lightingEquipment.pending).length > 0)
  const error = useLightingSelector(state => state.lightingEquipment.error)
  const isOwn = !!token && equipment.creatorId === user?.userId
  const [expanded, setExpanded] = useState(false)
  const count = equipment.likesTotal ?? equipment.likedUserIds?.length ?? 0
  useEffect(() => { document.title = `${equipment.equipmentName} — LumiCalc` }, [equipment.equipmentName])
  return <><Modal show={showAttributes} onHide={() => { if (!busy) setShowAttributes(false) }} centered scrollable>
    <Modal.Header closeButton={!busy}><Modal.Title>Характеристики светильника</Modal.Title></Modal.Header>
    <Modal.Body>{error && <Alert variant="danger">{error}</Alert>}<p>{equipment.equipmentName}</p>{editingAttributes ? <Form onSubmit={async event => {
      event.preventDefault()
      const result = await dispatch(saveLightingEquipmentAttributes({ equipmentId: equipment.equipmentId, attributes }))
      if (saveLightingEquipmentAttributes.fulfilled.match(result)) setEditingAttributes(false)
    }}><fieldset disabled={busy}><LightingEquipmentAttributeEditor attributes={attributes} onChange={setAttributes} /><Button type="submit">Сохранить характеристики</Button><Button variant="link" onClick={() => setEditingAttributes(false)}>Отмена</Button></fieldset></Form> : <>
      <LightingEquipmentAttributeList attributes={equipment.attributes} />
      {isOwn && <Button disabled={busy} onClick={() => { setAttributes((equipment.attributes || []).map(row => ({ ...row }))); setEditingAttributes(true) }}>Изменить характеристики</Button>}
    </>}</Modal.Body>
  </Modal><article className="lighting-equipment-feed">
    <LightingEquipmentVideo key={equipment.equipmentId} lightingEquipment={equipment} />
    <div className="lighting-equipment-feed-gradient" />
    <div className="lighting-equipment-feed-info"><h1>{equipment.equipmentName}</h1>
      <Button variant="link" className="lighting-equipment-description-toggle" onClick={() => { setEditingAttributes(false); setShowAttributes(true) }}>Характеристики</Button>
      <p id="lighting-equipment-description" className={expanded ? '' : 'lighting-equipment-description-short'}>{equipment.shortDescription}</p>
      <Button variant="link" className="lighting-equipment-description-toggle" aria-expanded={expanded} aria-controls="lighting-equipment-description" onClick={() => setExpanded(!expanded)}>{expanded ? 'Меньше' : 'Больше'}</Button>
    </div>
    <aside className="lighting-equipment-feed-side" aria-label="Характеристики светильника">
      <div className="lighting-equipment-feed-spec"><strong>{equipment.powerWatt} Вт</strong><span>Мощность</span></div>
      <div className="lighting-equipment-feed-spec"><strong>{equipment.beamAngleDeg}°</strong><span>Угол</span></div>
      <Button variant="link" className="lighting-equipment-feed-likes" disabled={!token} aria-label={equipment.isLikedByCurrentUser ? 'Отменить лайк' : 'Поставить лайк'} aria-pressed={!!equipment.isLikedByCurrentUser}
        onClick={() => dispatch(setLightingEquipmentLike({ equipmentId: equipment.equipmentId, equipmentLike: equipment.isLikedByCurrentUser ? 0 : 1 }))}><LightingEquipmentIcon name="like" />{count}</Button>
      <Button className="lighting-equipment-next" variant="link" disabled={!nextEquipment} aria-label="Следующий светильник" onClick={() => { if (nextEquipment) navigate(`/lighting-equipment/feed/${nextEquipment.equipmentId}`) }}><LightingEquipmentIcon name="next" /><span>Далее</span></Button>
    </aside>
  </article></>
}
export function LightingEquipmentFeedPage() {
  const { equipmentId } = useParams()
  const dispatch = useLightingDispatch()
  const { feed, items, pending } = useLightingSelector(state => state.lightingEquipment)
  const token = useLightingSelector(state => state.lightingUser.token)
  const validId = !equipmentId || /^[1-9]\d*$/.test(equipmentId)
  const resolvedId = equipmentId ? Number(equipmentId) : items[0]?.equipmentId
  useEffect(() => {
    if (!validId || !resolvedId) return
    const request = dispatch(loadLightingEquipmentFeed(resolvedId))
    return () => { request.abort() }
  }, [dispatch, resolvedId, validId, token])
  const matches = validId && feed && feed.equipmentId === resolvedId
  if (!matches || pending[loadLightingEquipmentFeed.typePrefix]) return <div className="lighting-equipment-feed-unavailable"><Alert variant="light">{Object.keys(pending).length ? 'Загрузка светильника…' : 'Светильник недоступен.'}<Link to="/lighting-equipment">Вернуться к плитке</Link></Alert></div>
  return <LightingEquipmentFeedContent key={feed.equipmentId} equipment={feed} nextEquipment={getNextLightingEquipment(items, feed.equipmentId)} />
}

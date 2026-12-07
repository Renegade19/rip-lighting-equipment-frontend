import { useEffect, useRef, useState } from 'react'
import { Alert, Button } from 'react-bootstrap'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { LightingEquipmentVideo } from '../components/LightingEquipmentVideo'
import { LightingEquipmentIcon } from '../components/LightingEquipmentIcon'
import { getNextLightingEquipment } from '../modules/lightingEquipmentRepository'
import { loadLightingEquipmentFeed, setLightingEquipmentLike } from '../store/lightingEquipmentSlice'
import { useLightingDispatch, useLightingSelector } from '../store/hooks'
import { LightingEquipmentAttributeList } from '../components/LightingEquipmentAttributes'
import type { LightingEquipment } from '../types/lightingEquipment'
function LightingEquipmentFeedContent({ equipment, nextEquipment }: { equipment: LightingEquipment; nextEquipment?: LightingEquipment }) {
  const dispatch = useLightingDispatch()
  const navigate = useNavigate()
  const token = useLightingSelector(state => state.lightingUser.token)
  const user = useLightingSelector(state => state.lightingUser.user)
  const isOwn = !!token && equipment.creatorId === user?.userId
  const [expanded, setExpanded] = useState(false)
  const count = equipment.likesTotal ?? equipment.likedUserIds?.length ?? 0
  const videoPanel = useRef<HTMLElement>(null)
  useEffect(() => { videoPanel.current?.closest('main')?.scrollTo(0, 0) }, [])
  useEffect(() => { document.title = `${equipment.equipmentName} — LumiCalc` }, [equipment.equipmentName])
  return <><article className="lighting-equipment-feed" ref={videoPanel}>
    <LightingEquipmentVideo key={equipment.equipmentId} lightingEquipment={equipment} />
    <Link className="lighting-equipment-feed-back" to="/lighting-equipment">← Плитка</Link>
    <div className="lighting-equipment-feed-gradient" />
    <div className="lighting-equipment-feed-info"><h1>{equipment.equipmentName}</h1>
      <Button variant="link" className="lighting-equipment-description-toggle"
        onClick={() => document.getElementById('lighting-equipment-attributes-title')?.scrollIntoView()}>Характеристики</Button>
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
  </article>
  <section className="lighting-equipment-details" aria-labelledby="lighting-equipment-attributes-title">
    <Link className="lighting-equipment-back-to-tiles" to="/lighting-equipment">Вернуться к плитке</Link>
    <h2 id="lighting-equipment-attributes-title">Дополнительные характеристики</h2>
    <LightingEquipmentAttributeList attributes={equipment.attributes} />
    {isOwn && <Link to={`/lighting-equipment/add?edit=${equipment.equipmentId}`}>Изменить характеристики</Link>}
  </section></>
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

import { Button, Card } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { LightingEquipmentImage } from './LightingEquipmentImage'
import { LightingEquipmentIcon } from './LightingEquipmentIcon'
import { useLightingDispatch, useLightingSelector } from '../store/hooks'
import { deleteLightingEquipment } from '../store/lightingEquipmentSlice'
import type { LightingEquipment } from '../types/lightingEquipment'
export function LightingEquipmentCard({ lightingEquipment: equipment }: { lightingEquipment: LightingEquipment }) {
  const dispatch = useLightingDispatch()
  const isUser = useLightingSelector(state => !!state.lightingUser.token)
  const count = equipment.likesTotal ?? equipment.likedUserIds?.length ?? 0
  return <Card className="lighting-equipment-card">
    <Link to={`/lighting-equipment/feed/${equipment.equipmentId}`} aria-label={`Открыть ${equipment.equipmentName}`}>
      <LightingEquipmentImage key={equipment.imageUrl} imageUrl={equipment.imageUrl} equipmentName={equipment.equipmentName} className="lighting-equipment-card-image" />
      <Card.Body><Card.Title as="h2">{equipment.equipmentName}</Card.Title><p className="lighting-equipment-card-power">{equipment.powerWatt} Вт</p>
        <span className="lighting-equipment-likes" aria-label={`Лайков: ${count}`}><LightingEquipmentIcon name="like" />{count}</span>
      </Card.Body>
    </Link>
    {isUser && equipment.isCreatedByCurrentUser === 1 && <Button className="lighting-equipment-delete" variant="outline-danger" onClick={() => dispatch(deleteLightingEquipment(equipment.equipmentId))}>Удалить</Button>}
  </Card>
}

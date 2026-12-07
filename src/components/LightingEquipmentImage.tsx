import { lightingStaticUrl } from '../lightingDeployment'
import { useState } from 'react'
import { Card } from 'react-bootstrap'

export const defaultLightingEquipmentImage = lightingStaticUrl('media/default-lighting-equipment.svg')

type LightingEquipmentImageProps = {
  imageUrl: string; equipmentName: string; className?: string
}

export function LightingEquipmentImage(props: LightingEquipmentImageProps) {
  return <LightingEquipmentImageSource key={props.imageUrl} {...props} />
}

function LightingEquipmentImageSource({ imageUrl, equipmentName, className = '' }: LightingEquipmentImageProps) {
  const [isLightingEquipmentImageUnavailable, setIsLightingEquipmentImageUnavailable] = useState(false)
  return <Card.Img className={className} src={isLightingEquipmentImageUnavailable || !imageUrl
    ? defaultLightingEquipmentImage : imageUrl}
    alt={equipmentName} loading="lazy" onError={() => setIsLightingEquipmentImageUnavailable(true)} />
}

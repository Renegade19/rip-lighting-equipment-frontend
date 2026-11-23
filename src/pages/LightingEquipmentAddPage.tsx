import { useEffect, useState } from 'react'
import { Alert, Button, Form } from 'react-bootstrap'
import { Navigate, useNavigate } from 'react-router-dom'
import { useLightingDispatch, useLightingSelector } from '../store/hooks'
import { createLightingEquipment, deleteLightingEquipment, loadLightingEquipmentDraft, publishLightingEquipment } from '../store/lightingEquipmentSlice'
import { LightingEquipmentAttributeEditor } from '../components/LightingEquipmentAttributes'
import type { LightingEquipmentAttribute } from '../types/lightingEquipment'
import { LightingEquipmentImage } from '../components/LightingEquipmentImage'

export function LightingEquipmentAddPage() {
  const dispatch = useLightingDispatch()
  const navigate = useNavigate()
  const token = useLightingSelector(state => state.lightingUser.token)
  const draft = useLightingSelector(state => state.lightingEquipment.draft)
  const [attributes, setAttributes] = useState<LightingEquipmentAttribute[]>([])
  const [name, setName] = useState('')
  const [image, setImage] = useState<File | null>(null)
  const [video, setVideo] = useState<File | null>(null)
  const [description, setDescription] = useState('')
  const [power, setPower] = useState('4.8')
  const [angle, setAngle] = useState('300')
  const [fileError, setFileError] = useState('')
  useEffect(() => {
    if (!token) return
    const request = dispatch(loadLightingEquipmentDraft())
    return () => { request.abort() }
  }, [dispatch, token])
  useEffect(() => { setAttributes(draft?.attributes || []); setDescription(draft?.shortDescription || ''); setPower(String(draft?.powerWatt || 4.8)); setAngle(String(draft?.beamAngleDeg || 300)) }, [draft?.equipmentId])
  if (!token) return <Navigate to="/lighting-users/login" replace />
  return <section className="lighting-equipment-form-page"><h1>Добавление светильника</h1>
    {fileError && <Alert variant="danger">{fileError}</Alert>}
    {!draft ? <Form onSubmit={async event => {
      event.preventDefault(); setFileError('')
      if (!image || !video) return
      if (image.size > 10 * 1024 * 1024 || video.size > 100 * 1024 * 1024) { setFileError('Изображение — до 10 МБ, видео — до 100 МБ.'); return }
      await dispatch(createLightingEquipment({ equipmentName: name.trim(), equipmentImage: image, equipmentVideo: video }))
    }}>
      <p>Сначала загрузите изображение и видео и создайте черновик. Затем заполните характеристики и опубликуйте светильник.</p>
      <Form.Group controlId="lighting-equipment-image"><Form.Label>Изображение</Form.Label><Form.Control type="file" accept="image/jpeg,image/png,image/webp,image/gif" required onChange={event => setImage((event.target as HTMLInputElement).files?.[0] || null)} /></Form.Group>
      <Form.Group controlId="lighting-equipment-video"><Form.Label>Видео</Form.Label><Form.Control type="file" accept="video/mp4,video/webm" required onChange={event => setVideo((event.target as HTMLInputElement).files?.[0] || null)} /></Form.Group>
      <Form.Group controlId="lighting-equipment-name"><Form.Label>Название светильника</Form.Label><Form.Control required maxLength={150} value={name} onChange={event => setName(event.target.value)} /></Form.Group>
      <Button type="submit">Далее</Button>
    </Form> : <>
      <Alert variant="light">Черновик №{draft.equipmentId}: {draft.equipmentName}</Alert>
      <LightingEquipmentImage imageUrl={draft.imageUrl} equipmentName={draft.equipmentName} className="lighting-equipment-draft-image" />
      <video className="lighting-equipment-draft-video" src={draft.videoUrl} controls muted />
      <Form onSubmit={async event => {
        event.preventDefault()
        const result = await dispatch(publishLightingEquipment({ equipmentId: draft.equipmentId, shortDescription: description.trim(), powerWatt: Number(power), beamAngleDeg: Number(angle), attributes }))
        if (publishLightingEquipment.fulfilled.match(result)) navigate(`/lighting-equipment/feed/${draft.equipmentId}`)
      }}>
        <Form.Group controlId="lighting-equipment-description"><Form.Label>Краткое описание</Form.Label><Form.Control as="textarea" rows={3} required maxLength={500} value={description} onChange={event => setDescription(event.target.value)} /></Form.Group>
        <Form.Group controlId="lighting-equipment-power"><Form.Label>Мощность, Вт</Form.Label><Form.Control type="number" required min={0.01} max={9999.99} step={0.01} value={power} onChange={event => setPower(event.target.value)} /></Form.Group>
        <Form.Group controlId="lighting-equipment-angle"><Form.Label>Угол рассеивания, °</Form.Label><Form.Control type="number" required min={1} max={360} step={1} value={angle} onChange={event => setAngle(event.target.value)} /></Form.Group>
        <LightingEquipmentAttributeEditor attributes={attributes} onChange={setAttributes} />
        <Button type="submit">Опубликовать</Button>
        <Button variant="outline-danger" onClick={() => dispatch(deleteLightingEquipment(draft.equipmentId))}>Удалить черновик</Button>
      </Form>
    </>}
  </section>
}

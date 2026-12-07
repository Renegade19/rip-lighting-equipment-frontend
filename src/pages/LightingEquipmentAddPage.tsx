import { useEffect, useState } from 'react'
import { Alert, Button, Form } from 'react-bootstrap'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useLightingDispatch, useLightingSelector } from '../store/hooks'
import { createLightingEquipment, deleteLightingEquipment, loadLightingEquipmentDraft, loadLightingEquipmentFeed, publishLightingEquipment, saveLightingEquipmentAttributes } from '../store/lightingEquipmentSlice'
import { assignedLightingEquipmentAttributes, LightingEquipmentAttributeEditor } from '../components/LightingEquipmentAttributes'
import type { LightingEquipment, LightingEquipmentAttribute } from '../types/lightingEquipment'
import { LightingEquipmentImage } from '../components/LightingEquipmentImage'

import { lightingPagesDemo } from '../lightingDeployment'

export function LightingEquipmentAddPage() {
  const [params] = useSearchParams()
  const token = useLightingSelector(state => state.lightingUser.token)
  const edit = params.get('edit')
  if (lightingPagesDemo) return <Navigate to="/lighting-equipment" replace />
  if (!token) return <Navigate to="/lighting-users/login" replace />
  if (edit === null) return <LightingEquipmentDraftForm />
  if (!/^[1-9]\d*$/.test(edit) || !Number.isSafeInteger(Number(edit))) {
    return <Alert variant="light">Светильник недоступен.</Alert>
  }
  return <LightingEquipmentEdit key={`${token}:${edit}`} equipmentId={Number(edit)} />
}

function LightingEquipmentEdit({ equipmentId }: { equipmentId: number }) {
  const dispatch = useLightingDispatch()
  const userId = useLightingSelector(state => state.lightingUser.user?.userId)
  const [equipment, setEquipment] = useState<LightingEquipment | null>()
  useEffect(() => {
    let active = true
    const request = dispatch(loadLightingEquipmentFeed(equipmentId))
    void request.unwrap().then(
      result => { if (active) setEquipment(result.equipment) },
      () => { if (active) setEquipment(null) },
    )
    return () => { active = false; request.abort() }
  }, [dispatch, equipmentId])

  if (equipment === undefined) return null
  if (!equipment || equipment.creatorId !== userId) {
    return <Alert variant="light">Светильник недоступен для редактирования. <Link to="/lighting-equipment">Вернуться к плитке</Link></Alert>
  }
  return <LightingEquipmentEditForm equipment={equipment} />
}

function LightingEquipmentEditForm({ equipment }: { equipment: LightingEquipment }) {
  const dispatch = useLightingDispatch()
  const navigate = useNavigate()
  const [attributes, setAttributes] = useState(equipment.attributes ?? [])
  const details = `/lighting-equipment/feed/${equipment.equipmentId}`
  return <section className="lighting-equipment-form-page">
    <h1>Редактирование характеристик</h1>
    <p>{equipment.equipmentName}</p>
    <Form onSubmit={async event => {
      event.preventDefault()
      const result = await dispatch(saveLightingEquipmentAttributes({
        equipmentId: equipment.equipmentId,
        attributes: assignedLightingEquipmentAttributes(attributes),
      }))
      if (saveLightingEquipmentAttributes.fulfilled.match(result)) navigate(details)
    }}>
      <LightingEquipmentAttributeEditor attributes={attributes} onChange={setAttributes} />
      <Button type="submit">Сохранить</Button>
      <Link to={details}>Отмена</Link>
    </Form>
  </section>
}

function LightingEquipmentDraftForm() {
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
    {!draft ? <Form className="lighting-equipment-upload-form" onSubmit={async event => {
      event.preventDefault(); setFileError('')
      if (!image || !video) return
      if (image.size > 10 * 1024 * 1024 || video.size > 100 * 1024 * 1024) { setFileError('Изображение — до 10 МБ, видео — до 100 МБ.'); return }
      await dispatch(createLightingEquipment({ equipmentName: name.trim(), equipmentImage: image, equipmentVideo: video }))
    }}>
      <p>Сначала загрузите изображение и видео и создайте черновик. Затем заполните характеристики и опубликуйте светильник.</p>
      <Form.Group controlId="lighting-equipment-image"><Form.Label>Изображение</Form.Label><Form.Control type="file" accept="image/jpeg,image/png,image/webp,image/gif" required onChange={event => setImage((event.target as HTMLInputElement).files?.[0] || null)} /></Form.Group>
      <Form.Group controlId="lighting-equipment-video"><Form.Label>Видео</Form.Label><Form.Control type="file" accept="video/mp4,video/webm" required onChange={event => setVideo((event.target as HTMLInputElement).files?.[0] || null)} /></Form.Group>
      <Form.Group className="lighting-equipment-upload-name" controlId="lighting-equipment-name"><Form.Label>Название светильника</Form.Label><Form.Control required maxLength={150} value={name} onChange={event => setName(event.target.value)} /></Form.Group>
      <Button type="submit">Далее</Button>
    </Form> : <>
      <Alert variant="light">Черновик №{draft.equipmentId}: {draft.equipmentName}</Alert>
      <LightingEquipmentImage imageUrl={draft.imageUrl} equipmentName={draft.equipmentName} className="lighting-equipment-draft-image" />
      <video className="lighting-equipment-draft-video" src={draft.videoUrl} controls muted />
      <Form onSubmit={async event => {
        event.preventDefault()
        const result = await dispatch(publishLightingEquipment({ equipmentId: draft.equipmentId, shortDescription: description.trim(), powerWatt: Number(power), beamAngleDeg: Number(angle), attributes: assignedLightingEquipmentAttributes(attributes) }))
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

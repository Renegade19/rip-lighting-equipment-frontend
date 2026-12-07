import { Button, Form, Table } from 'react-bootstrap'
import type { LightingEquipmentAttribute } from '../types/lightingEquipment'

export function LightingEquipmentAttributeList({ attributes = [] }: { attributes?: LightingEquipmentAttribute[] }) {
  if (!attributes.length) return <p>Справочник характеристик пока пуст.</p>

  return <Table size="sm" className="lighting-equipment-attributes">
    <thead><tr><th scope="col">Характеристика</th><th scope="col">Значение</th></tr></thead>
    <tbody>{attributes.map(attribute => <tr key={attribute.attributeId ?? attribute.attributeName}>
      <th scope="row">{attribute.attributeName}</th>
      <td>{attribute.attributeValue}</td>
    </tr>)}</tbody>
  </Table>
}

export function LightingEquipmentAttributeEditor({ attributes, onChange }: {
  attributes: LightingEquipmentAttribute[]
  onChange: (attributes: LightingEquipmentAttribute[]) => void
}) {
  const updateRow = (index: number, patch: Partial<LightingEquipmentAttribute>) => {
    onChange(attributes.map((row, i) => i === index ? { ...row, ...patch } : row))
  }

  return <section className="lighting-equipment-attribute-editor" aria-labelledby="lighting-attribute-editor-title">
    <h2 id="lighting-attribute-editor-title">Дополнительные характеристики</h2>
    <p>Оставьте поле пустым, чтобы очистить значение у этого светильника.</p>
    <Table size="sm" className="lighting-equipment-attributes">
      <thead><tr><th scope="col">Характеристика</th><th scope="col">Значение</th></tr></thead>
      <tbody>{attributes.map((attribute, index) => {
        const isNew = attribute.attributeId === undefined
        return <tr key={attribute.attributeId ?? `new-${index}`}>
          <th scope="row">{isNew
            ? <Form.Control aria-label={`Название новой характеристики ${index + 1}`} placeholder="Название" required maxLength={100}
                value={attribute.attributeName} onChange={event => updateRow(index, { attributeName: event.target.value })} />
            : attribute.attributeName}</th>
          <td>
            <Form.Control aria-label={isNew ? `Значение новой характеристики ${index + 1}` : attribute.attributeName}
              required={isNew} maxLength={500} value={attribute.attributeValue}
              onChange={event => updateRow(index, { attributeValue: event.target.value })} />
            {isNew && <Button variant="outline-danger" size="sm" type="button" onClick={() => onChange(attributes.filter((_, i) => i !== index))}>
              Убрать строку
            </Button>}
          </td>
        </tr>
      })}</tbody>
    </Table>
    <Button variant="outline-secondary" type="button"
      onClick={() => onChange([...attributes, { attributeName: '', attributeValue: '' }])}>Добавить характеристику</Button>
  </section>
}

export function assignedLightingEquipmentAttributes(attributes: LightingEquipmentAttribute[]) {
  return attributes
    .filter(row => row.attributeId === undefined || row.attributeValue.trim() !== '')
    .map(({ attributeName, attributeValue }) => ({ attributeName, attributeValue }))
}

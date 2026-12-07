import { Table } from 'react-bootstrap'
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

import { lightingStaticUrl } from '../lightingDeployment'
import type { LightingEquipment } from '../types/lightingEquipment'

// ЛР5: данные для гостевого интерфейса. Изображения и видео тоже локальные.
const mockEquipment: readonly LightingEquipment[] = [
  { equipmentId: 1, attributes: [{ attributeId: 1, attributeName: 'Цоколь', attributeValue: 'E27' }, { attributeId: 2, attributeName: 'Управление', attributeValue: 'Matter' }], equipmentName: 'SMART+ MATTER Filament Multicolor Classic Edison 40 4.8W E27', shortDescription: 'Умная филаментная лампа с поддержкой Matter и настройкой цвета. Подходит для тёплого освещения жилых помещений. Знакомая форма Edison сочетается с управлением светом в умном доме.', equipmentStatus: 'опубликован', imageUrl: lightingStaticUrl('media/vintage-1906-classic-a.jpg'), videoUrl: lightingStaticUrl('media/smart-matter-classic-a.mp4'), powerWatt: 4.8, beamAngleDeg: 300, likedUserIds: [3, 7, 8, 12, 15, 19, 21, 24, 28, 31, 33, 36, 39] },
  { equipmentId: 2, attributes: [{ attributeId: 1, attributeName: 'Цоколь', attributeValue: 'E27' }, { attributeId: 3, attributeName: 'Колба', attributeValue: 'Золотистая' }], equipmentName: 'Vintage 1906 Edison 28 Filament 4W 820 Gold E27', shortDescription: 'Филаментная лампа Edison с золотистой колбой для акцентного декоративного освещения.', equipmentStatus: 'опубликован', imageUrl: lightingStaticUrl('media/vintage-1906-edison-28-gold-e27.jpg'), videoUrl: '', powerWatt: 4, beamAngleDeg: 300, likedUserIds: [2, 7, 11, 15, 22, 29, 34] },
  { equipmentId: 3, equipmentName: 'Vintage 1906 Big Oval 10 Filament Magnetic 4W 818 Smoke E27', shortDescription: 'Большая овальная филаментная лампа с дымчатой колбой и декоративной нитью накала.', equipmentStatus: 'опубликован', imageUrl: lightingStaticUrl('media/vintage-1906-big-oval-10-smoke-e27.jpg'), videoUrl: '', powerWatt: 4, beamAngleDeg: 320, likedUserIds: [5, 12, 18, 27] },
  { equipmentId: 4, attributes: [{ attributeId: 1, attributeName: 'Цоколь', attributeValue: 'E14' }], equipmentName: 'Vintage 1906 Classic B 40 Filament DIM 4.8W 827 Clear E14', shortDescription: 'Диммируемая филаментная свеча с прозрачной колбой и цоколем E14 для декоративных светильников.', equipmentStatus: 'опубликован', imageUrl: lightingStaticUrl('media/vintage-1906-classic-b40-clear-e14.jpg'), videoUrl: '', powerWatt: 4.8, beamAngleDeg: 320, likedUserIds: [1, 7, 9, 14, 15, 20, 23, 30, 35, 38] },
  { equipmentId: 5, equipmentName: 'Vintage 1906 Big Elipse 6 Filament Magnetic 4W 818 Smoke E27', shortDescription: 'Логически удалённый светильник. В интерфейс не попадает.', equipmentStatus: 'удалён', imageUrl: lightingStaticUrl('media/vintage-1906-big-elipse-6-smoke-e27.jpg'), videoUrl: '', powerWatt: 4, beamAngleDeg: 320, likedUserIds: [] },
  { equipmentId: 6, equipmentName: 'Vintage 1906 Edison 22 Filament 2.5W 824 Gold E27', shortDescription: 'Черновик светильника. Гостю недоступен.', equipmentStatus: 'черновик', imageUrl: lightingStaticUrl('media/vintage-1906-edison-22-gold-e27.jpg'), videoUrl: '', powerWatt: 2.5, beamAngleDeg: 300, likedUserIds: [] },
  // Пустые поля — воспроизводимый пример подстановки медиа по умолчанию.
  { equipmentId: 7, equipmentName: 'LED Value Classic A 60 8.5W 827 E27', shortDescription: 'Светодиодная лампа классической формы. Изображение и видеопревью модели пока не добавлены.', equipmentStatus: 'опубликован', imageUrl: '', videoUrl: '', powerWatt: 8.5, beamAngleDeg: 200, likedUserIds: [] },
]


// Mock воспроизводит общий справочник с пустыми значениями у отдельных моделей.
const attributeCatalog = new Map<number, string>()
for (const equipment of mockEquipment) {
  for (const { attributeId, attributeName } of equipment.attributes ?? []) {
    if (attributeId !== undefined) attributeCatalog.set(attributeId, attributeName)
  }
}

export const lightingEquipmentMock: readonly LightingEquipment[] = mockEquipment.map(equipment => ({
  ...equipment,
  attributes: Array.from(attributeCatalog, ([attributeId, attributeName]) => ({
    attributeId,
    attributeName,
    attributeValue: equipment.attributes?.find(attribute => attribute.attributeId === attributeId)?.attributeValue ?? '',
  })).sort((a, b) => a.attributeName.localeCompare(b.attributeName, 'ru')),
}))

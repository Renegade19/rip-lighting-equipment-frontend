import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'bootstrap/dist/css/bootstrap.min.css'
import './lighting-equipment.css'
import { LightingEquipmentApp } from './LightingEquipmentApp'

createRoot(document.getElementById('root')!).render(
  <StrictMode><LightingEquipmentApp /></StrictMode>,
)

if (import.meta.env.MODE === 'pages' && 'serviceWorker' in navigator) {
  void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(error => {
    console.error('Не удалось подготовить LumiCalc для работы без сети.', error)
  })
}

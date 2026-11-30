import { createContext, useContext } from 'react'
import type { Materials } from './materials'

export const MaterialsContext = createContext<Materials | null>(null)
export const useMaterials = () => {
  const m = useContext(MaterialsContext)
  if (!m) throw new Error('useMaterials must be used inside <ProductRig>')
  return m
}

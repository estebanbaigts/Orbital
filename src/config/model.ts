/**
 * Product model source.
 * Switch to { type: 'glb', url: './models/orbital.glb' } once a production model
 * exists. See src/three/headphones/GLBHeadphones.tsx for the naming contract.
 */
export type ModelSource = { type: 'procedural' } | { type: 'glb'; url: string }
export const MODEL_SOURCE: ModelSource = { type: 'procedural' }

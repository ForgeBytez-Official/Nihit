import { Sprout, Fish, Leaf, FlaskConical, Microscope, Rabbit, type LucideIcon } from 'lucide-react'

/**
 * Returns the specific Lucide icon for a known genre, or null if none is specified.
 */
export function getGenreIcon(genreName: string): LucideIcon | null {
  const g = genreName.toLowerCase()
  if (g.includes('agri')) return Sprout
  if (g.includes('aqua') || g.includes('fish')) return Fish
  if (g.includes('bio') || g.includes('eco')) return Leaf
  if (g.includes('chem')) return FlaskConical
  if (g.includes('med') || g.includes('micro')) return Microscope
  if (g.includes('livestock') || g.includes('rabbit') || g.includes('animal') || g.includes('vet')) return Rabbit
  return null
}

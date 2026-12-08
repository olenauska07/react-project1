import type { PetType } from '../types/survey.ts'
import { getPetTypeLabel } from '../utils/results.ts'
import './PetBadge.css'

interface PetBadgeProps {
  petType: PetType
}

const petTypeIcons: Record<PetType, string> = {
  dog: '🐶',
  cat: '🐱',
  other: '🐾',
}

/** Бейдж типу тварини: колір, декоративне емодзі та текстова мітка. */
function PetBadge({ petType }: PetBadgeProps) {
  return (
    <span className={`pet-badge pet-badge--${petType}`}>
      <span aria-hidden="true">{petTypeIcons[petType]}</span>
      {getPetTypeLabel(petType)}
    </span>
  )
}

export default PetBadge

import type { ItemStackView } from '../view-types'
import { t } from '../i18n'
import type { MessageKey } from '../i18n'
import { ItemIcon } from './ItemIcon'

const SLOTS: Array<{ key: string; label: MessageKey }> = [
  { key: 'MainHand', label: 'equipment.slotMainHand' },
  { key: 'OffHand', label: 'equipment.slotOffHand' },
  { key: 'Head', label: 'equipment.slotHead' },
  { key: 'Armor', label: 'equipment.slotArmor' },
  { key: 'Shoes', label: 'equipment.slotShoes' },
  { key: 'Bag', label: 'equipment.slotBag' },
  { key: 'Cape', label: 'equipment.slotCape' },
  { key: 'Mount', label: 'equipment.slotMount' },
  { key: 'Potion', label: 'equipment.slotPotion' },
  { key: 'Food', label: 'equipment.slotFood' },
]

function Slot({ label, stack }: { label: string; stack?: ItemStackView }) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-1 rounded-lg border-2 border-ink/30 p-2">
      <span className="text-[10px] font-bold uppercase tracking-wide text-muted-fg">{label}</span>
      {stack ? (
        <>
          <ItemIcon itemId={stack.type} quality={stack.quality} size={40} />
          <span className="w-full truncate text-center text-[10px]" title={stack.type}>
            {stack.name ?? stack.type}
          </span>
          <span className="text-[10px] font-bold">×{stack.count}</span>
        </>
      ) : (
        <span className="text-sm text-muted-fg">—</span>
      )}
    </div>
  )
}

export function EquipmentGrid({
  equipment,
  inventory,
}: {
  equipment: Record<string, ItemStackView>
  inventory: ItemStackView[]
}) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {SLOTS.map((slot) => (
          <Slot key={slot.key} label={t(slot.label)} stack={equipment[slot.key]} />
        ))}
      </div>
      {inventory.length > 0 ? (
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-fg">
            {t('equipment.bag')}
          </p>
          <div className="grid grid-cols-6 gap-2 sm:grid-cols-8">
            {inventory.slice(0, 48).map((stack, index) => (
              <div className="flex flex-col items-center" key={`${stack.type}-${index}`}>
                <ItemIcon itemId={stack.type} quality={stack.quality} size={32} />
                <span className="w-full truncate text-center text-[10px]" title={stack.type}>
                  {stack.name ?? stack.type}
                </span>
                <span className="text-[10px] font-bold">×{stack.count}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}

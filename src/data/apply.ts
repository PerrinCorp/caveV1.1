import type { CaveData, Op } from '../lib/types'

/** Applique des opérations de façon idempotente (rejouables sans doublon). */
export function applyOps(d: CaveData, ops: Op[]): CaveData {
  const out: CaveData = { lines: [...d.lines], movements: [...d.movements], tastings: [...d.tastings], comments: [...d.comments] }
  const upsert = <T extends { id: string }>(arr: T[], item: T) => {
    const i = arr.findIndex((x) => x.id === item.id)
    if (i >= 0) arr[i] = item
    else arr.push(item)
  }
  for (const op of ops) {
    switch (op.kind) {
      case 'line.upsert': {
        const prev = out.lines.find((l) => l.id === op.line.id)
        // RG-10 : dernière modification reçue l'emporte, champ par champ
        upsert(out.lines, prev ? { ...prev, ...op.line } : op.line)
        break
      }
      case 'line.delete': {
        const l = out.lines.find((x) => x.id === op.lineId)
        if (l) l.supprimeLe = op.at
        break
      }
      case 'movement.add': {
        // Les mouvements sont uniquement ajoutés : fusion sans conflit
        if (!out.movements.some((m) => m.id === op.movement.id)) out.movements.push(op.movement)
        else upsert(out.movements, op.movement)
        break
      }
      case 'tasting.upsert': upsert(out.tastings, op.tasting); break
      case 'comment.add': if (!out.comments.some((c) => c.id === op.comment.id)) out.comments.push(op.comment); break
    }
  }
  return out
}

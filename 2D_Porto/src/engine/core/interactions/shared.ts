import { type BubbleAction, type TownEngine } from '../../TownEngine';
import { sfx } from '../../../game/sfx';
import { gameStore } from '../../../game/store';
import { MOVES_DB, resolveOverworldEncounterSpec } from '../../../game/pokemonRpgData';

export function buildOverworldCatchAction(
  engine: TownEngine,
  rawSpeciesId: string,
  npcX: number,
  npcY: number
): BubbleAction | null {
  const spec = resolveOverworldEncounterSpec(rawSpeciesId);
  if (!spec) return null;
  const st = gameStore.getState();
  const partyIdx = st.party.findIndex((p) => p.speciesId === spec.speciesId);
  const boxIdx = st.pcBox.findIndex((p) => p.speciesId === spec.speciesId);
  const sigMoveName = MOVES_DB[spec.moves[0]]?.name || spec.moves[0];

  if (partyIdx === 0) {
    return {
      label: `✨ Caught · Battle Lead (Heal ${spec.name})`,
      onClick: () => {
        gameStore.healPartyMember(0, 999);
        engine.setActiveFollower(spec.speciesId);
        sfx.heal();
        engine.callbacks.onBubble?.(
          `${spec.icon} ${spec.name} Ready for Battle!`,
          `${spec.name} is already caught and active in Slot #1 (Lead) with full HP and signature move ${sigMoveName}!`
        );
      },
    };
  }

  if (partyIdx > 0) {
    return {
      label: `⭐ Caught · Set ${spec.name} as Lead`,
      onClick: () => {
        gameStore.setLeadPartyMember(partyIdx);
        engine.setActiveFollower(spec.speciesId);
        sfx.select();
        engine.callbacks.onBubble?.(
          `${spec.icon} ${spec.name} → Slot #1 Lead!`,
          `${spec.name} is now your Slot #1 Battle Lead for all Wild & Trainer Battles!`
        );
      },
    };
  }

  if (boxIdx >= 0) {
    return {
      label: `📥 Caught (PC) · Move ${spec.name} to Lead`,
      onClick: () => {
        const cur = gameStore.getState();
        if (cur.party.length < 6) {
          gameStore.withdrawFromBox(boxIdx);
          const newIdx = gameStore.getState().party.findIndex((p) => p.speciesId === spec.speciesId);
          if (newIdx > 0) gameStore.setLeadPartyMember(newIdx);
        } else {
          gameStore.swapPartyWithBox(0, boxIdx);
        }
        engine.setActiveFollower(spec.speciesId);
        sfx.catchSuccess();
        engine.callbacks.onBubble?.(
          `${spec.icon} ${spec.name} Ready in Slot #1!`,
          `${spec.name} was moved from Bill's PC to Slot #1 (Lead) of your active Battle Party!`
        );
      },
    };
  }

  const leadLv = Math.max(5, st.party[0]?.level || 5);
  const estLv = Math.max(
    spec.minLevel,
    Math.min(spec.maxLevel, leadLv + (spec.rarity === 'legendary' ? 3 : 2))
  );
  return {
    label: `⚔️ Battle & Catch ${spec.name} (Lv.${estLv})`,
    onClick: () => {
      const curBag = gameStore.getState().bag;
      const totalBalls =
        (curBag.pokeball || 0) +
        (curBag.greatball || 0) +
        (curBag.ultraball || 0) +
        (curBag.duskball || 0) +
        (curBag.premierball || 0) +
        (curBag.netball || 0) +
        (curBag.quickball || 0) +
        (curBag.luxuryball || 0) +
        (curBag.masterball || 0);
      if (totalBalls <= 0) {
        sfx.bump();
        engine.callbacks.onBubble?.(
          `🎒 Out of Poké Balls!`,
          `You need at least 1 Poké Ball to catch ${spec.name}. Grab free Poké Balls at the Poké Center or buy Great/Ultra Balls at the Poké Mart first!`,
          [
            { label: '🏥 Poké Center (Free Balls)', href: '/reception' },
            { label: '🏪 Poké Mart', href: '/mart' },
          ]
        );
        return;
      }
      sfx.select();
      engine.triggerSignatureMove(spec.speciesId, npcX, npcY);
      window.dispatchEvent(
        new CustomEvent('town:wild-encounter', {
          detail: {
            habitat: 'static',
            forcedSpecies: spec.speciesId,
            zoneName: spec.zoneName,
            zoneIcon: spec.icon,
          },
        })
      );
    },
  };
}

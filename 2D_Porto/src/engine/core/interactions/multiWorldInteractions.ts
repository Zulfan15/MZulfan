import { type TownEngine } from '../../TownEngine';
import { getSkyInteriorConfig } from '../../sky/skyInteriorsRegistry';
import { triggerSkyWave } from '../../sky/skySceneBase';
import { getDigiInteriorConfig } from '../../digi/digiInteriorsRegistry';
import { triggerDigiWave } from '../../digi/digiSceneBase';
import { getKingdomInteriorConfig, isKingdomInteriorScene } from '../../kingdom/kingdomInteriorsRegistry';
import { triggerKingdomWave } from '../../kingdom/kingdomSceneBase';
import { getHarbourInteriorConfig } from '../../harbour/harbourInteriorsRegistry';
import { triggerHarbourWave } from '../../harbour/harbourSceneBase';
import { CATHEDRAL_PROPS, triggerCathedralEchoWave } from '../../cathedralScene';
import { FORGE_PROPS, triggerForgePlasmaWave } from '../../forgeScene';
import { MANOR_PROPS, triggerManorShadowWave } from '../../manorScene';
import { VAULT_PROPS, triggerVaultChronoWave } from '../../vaultScene';
import { sfx } from '../../../game/sfx';

function runMultiWorld(engine: TownEngine, activeTarget: string | null): void {
    const activeKingdomInterior = getKingdomInteriorConfig(engine.currentScene);
    if (activeKingdomInterior) {
      const fx = engine.playerPos.x + (engine.playerDir === 'right' ? 1 : engine.playerDir === 'left' ? -1 : 0);
      const fy = engine.playerPos.y + (engine.playerDir === 'down' ? 1 : engine.playerDir === 'up' ? -1 : 0);
      const prop =
        activeKingdomInterior.props.find((p) => p.id === activeTarget) ||
        activeKingdomInterior.props.find((p) => fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h);

      if (prop) {
        sfx.select();
        triggerKingdomWave(activeKingdomInterior.id, prop.label.toUpperCase(), activeKingdomInterior.waveColor);
        const desc =
          prop.hint ||
          (prop.target.type === 'note' ? prop.target.text : `Interacted with ${prop.label}.`);
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(prop.label, desc, [
            {
              label: `${activeKingdomInterior.icon} Open Sanctum Section`,
              onClick: () => {
                const target = document.getElementById(prop.scrollTarget || 'content');
                target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              },
            },
          ]);
        } else {
          engine.callbacks.onDialogue(prop.label, [desc]);
        }
        engine.pendingTarget = null;
        engine.wake();
      }
      return;
    }

    const activeHarbourInterior = getHarbourInteriorConfig(engine.currentScene);
    if (activeHarbourInterior) {
      const fx = engine.playerPos.x + (engine.playerDir === 'right' ? 1 : engine.playerDir === 'left' ? -1 : 0);
      const fy = engine.playerPos.y + (engine.playerDir === 'down' ? 1 : engine.playerDir === 'up' ? -1 : 0);
      const prop =
        activeHarbourInterior.props.find((p) => p.id === activeTarget) ||
        activeHarbourInterior.props.find((p) => fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h);

      if (prop) {
        sfx.select();
        triggerHarbourWave(activeHarbourInterior.id, prop.label.toUpperCase(), activeHarbourInterior.waveColor);
        const desc =
          prop.hint ||
          (prop.target.type === 'note' ? prop.target.text : `Interacted with ${prop.label}.`);
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(prop.label, desc, [
            {
              label: `${activeHarbourInterior.icon} Open Sanctum Section`,
              onClick: () => {
                const target = document.getElementById(prop.scrollTarget || 'content');
                target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              },
            },
          ]);
        } else {
          engine.callbacks.onDialogue(prop.label, [desc]);
        }
        engine.pendingTarget = null;
        engine.wake();
      }
      return;
    }

    const activeSkyInterior = getSkyInteriorConfig(engine.currentScene);
    if (activeSkyInterior) {
      const fx = engine.playerPos.x + (engine.playerDir === 'right' ? 1 : engine.playerDir === 'left' ? -1 : 0);
      const fy = engine.playerPos.y + (engine.playerDir === 'down' ? 1 : engine.playerDir === 'up' ? -1 : 0);
      const prop =
        activeSkyInterior.props.find((p) => p.id === activeTarget) ||
        activeSkyInterior.props.find((p) => fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h);

      if (prop) {
        sfx.select();
        triggerSkyWave(activeSkyInterior.id, prop.label.toUpperCase(), activeSkyInterior.waveColor);
        const desc =
          prop.hint ||
          (prop.target.type === 'note' ? prop.target.text : `Interacted with ${prop.label}.`);
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(prop.label, desc, [
            {
              label: `${activeSkyInterior.icon} Open Sanctum Section`,
              onClick: () => {
                const target = document.getElementById(prop.scrollTarget || 'content');
                target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              },
            },
          ]);
        } else {
          engine.callbacks.onDialogue(prop.label, [desc]);
        }
        engine.pendingTarget = null;
        engine.wake();
      }
      return;
    }

    const activeDigiInterior = getDigiInteriorConfig(engine.currentScene);
    if (activeDigiInterior) {
      const fx = engine.playerPos.x + (engine.playerDir === 'right' ? 1 : engine.playerDir === 'left' ? -1 : 0);
      const fy = engine.playerPos.y + (engine.playerDir === 'down' ? 1 : engine.playerDir === 'up' ? -1 : 0);
      const prop =
        activeDigiInterior.props.find((p) => p.id === activeTarget) ||
        activeDigiInterior.props.find((p) => fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h);

      if (prop) {
        sfx.select();
        triggerDigiWave(activeDigiInterior.id, prop.label.toUpperCase(), activeDigiInterior.waveColor);
        window.dispatchEvent(
          new CustomEvent('town:digi-prop-interact', {
            detail: { id: prop.id, tabTarget: prop.tabTarget },
          })
        );
        const desc =
          prop.hint ||
          (prop.target.type === 'note' ? prop.target.text : `Interacted with ${prop.label}.`);
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(prop.label, desc, [
            {
              label: `${activeDigiInterior.icon} Open Sanctuary Panel`,
              onClick: () => {
                if (prop.tabTarget) {
                  window.dispatchEvent(
                    new CustomEvent('town:digi-select-tab', { detail: { tab: prop.tabTarget } })
                  );
                }
                const target = document.getElementById(prop.scrollTarget || 'celestia-deck');
                target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              },
            },
          ]);
        } else {
          engine.callbacks.onDialogue(prop.label, [desc]);
        }
        engine.pendingTarget = null;
        engine.wake();
      }
      return;
    }

    if (
      engine.currentScene === 'dark-cathedral' ||
      engine.currentScene === 'dark-forge' ||
      engine.currentScene === 'dark-manor' ||
      engine.currentScene === 'dark-vault' ||
      isKingdomInteriorScene(engine.currentScene)
    ) {
      const propsList =
        engine.currentScene === 'dark-cathedral'
          ? CATHEDRAL_PROPS
          : engine.currentScene === 'dark-forge'
            ? FORGE_PROPS
            : engine.currentScene === 'dark-manor'
              ? MANOR_PROPS
              : VAULT_PROPS;

      const fx = engine.playerPos.x + (engine.playerDir === 'right' ? 1 : engine.playerDir === 'left' ? -1 : 0);
      const fy = engine.playerPos.y + (engine.playerDir === 'down' ? 1 : engine.playerDir === 'up' ? -1 : 0);

      const prop =
        propsList.find((p) => p.id === activeTarget) ||
        propsList.find((p) => fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h);

      if (prop) {
        sfx.select();
        const actionMap: Record<string, { title: string; desc: string; buttonLabel: string; scrollTarget: string }> = {
          lunala: {
            title: '🌙 Lunala · Choir Matriarch',
            desc: '"Through moonlight harmonics, chaotic production logs sing in order. Synchronize all 3 rounds on the Grand Echo Organ to claim the Seal of Echoes!"',
            buttonLabel: '🎹 Play Echo Organ',
            scrollTarget: 'cathedral-echo-puzzle',
          },
          'pipe-organ': {
            title: '🎹 Grand Echoes Pipe Organ',
            desc: 'Resonant golden organ pipes tuned to four harmonic WebAudio frequencies (C4 · E4 · G4 · C5). Reproduce 3 sequences to earn the Seal of Echoes!',
            buttonLabel: '🎵 Play Echo Organ',
            scrollTarget: 'cathedral-echo-puzzle',
          },
          'stained-rose': {
            title: '🔮 Harmonic Rose Resonance Altar',
            desc: 'The luminous heart of the Sunken Choir Nave. Glows violet and gold when all four organ tones synchronize.',
            buttonLabel: '✨ Inspect Echo Puzzle',
            scrollTarget: 'cathedral-echo-puzzle',
          },
          necrozma: {
            title: '💠 Prism Necrozma · Nocturne Keeper',
            desc: '"Listen closely through the prism to the four celestial organ tones and mirror every sequence faithfully!"',
            buttonLabel: '🎵 Challenge Necrozma',
            scrollTarget: 'cathedral-echo-puzzle',
          },
          gardevoir: {
            title: '✨ Cantor Gardevoir · Keeper of Lore',
            desc: '"I chronicle Zulfan’s deepest production war stories in The Obsidian Grimoire—from Redis stampedes to OpenCV frame leaks."',
            buttonLabel: '📖 Read Grimoire',
            scrollTarget: 'cathedral-grimoire',
          },
          'war-stories-grimoire': {
            title: '📖 The Obsidian Grimoire (NW)',
            desc: 'Illuminated manuscript recording 4 battlefield software engineering rescues and architecture transformations.',
            buttonLabel: '📖 Open Grimoire',
            scrollTarget: 'cathedral-grimoire',
          },
          'confession-shrine': {
            title: '🕯️ Spirit Cleanse & Confession Shrine (NE)',
            desc: 'Cleanse cognitive stack traces and bestow a +50% speed blessing inside the Cathedral Relic Coffer!',
            buttonLabel: '🕯️ Open Spirit Shrine',
            scrollTarget: 'cathedral-relic-section',
          },
          'east-pews': {
            title: '🔔 Brass Cathedral Chimes (SE)',
            desc: 'Tuned cathedral chimes protecting the WebAudio Synthesis Blueprint and Dark Castle Seal Tracker.',
            buttonLabel: '🟣 Open Relic Coffer',
            scrollTarget: 'cathedral-relic-section',
          },
          'magma-core': {
            title: '🌋 Crimson Geothermal Reactor Core',
            desc: 'Overclocked dark-matter turbines threaten to melt the east ward. Balance all 3 valve sliders between 95%–100% for 5 seconds to claim the Seal of Ember!',
            buttonLabel: '⚡ Stabilize Reactor',
            scrollTarget: 'forge-reactor-game',
          },
          'tech-anvil': {
            title: '🔨 The Tech Stack Anvil (NW)',
            desc: 'Combine Core Engines and Target Realms to forge production architecture blueprints, latency budgets, and trade-offs.',
            buttonLabel: '🔨 Open Tech Anvil',
            scrollTarget: 'forge-tech-anvil',
          },
          machinedramon: {
            title: '🤖 Machinedramon · Forge Master',
            desc: '"SYSTEM ALERT: Geothermal pressure critical! Balance Coolant Flush, Magnetic Confinement, and Dampening Rods inside 95–100% Optimal Zone!"',
            buttonLabel: '⚡ Stabilize Core',
            scrollTarget: 'forge-reactor-game',
          },
          'telemetry-terminal': {
            title: '📊 Reactor Telemetry Console (NE)',
            desc: 'Streams live thermal flux waveforms, throughput ceilings, and forged memory latency budgets.',
            buttonLabel: '🔨 Forge Blueprint',
            scrollTarget: 'forge-tech-anvil',
          },
          charizard: {
            title: '🔥 Charizard · Smelting Ignition',
            desc: '"GRAAAH! Keep the blast furnace blazing hot—strike raw Rust & TensorRT code on the NW Tech Anvil!"',
            buttonLabel: '🔨 Ignite Anvil',
            scrollTarget: 'forge-tech-anvil',
          },
          groudon: {
            title: '🌋 Groudon · Tectonic Core Warden',
            desc: '"THE MAGMA PLATES RUMBLE! Channel geothermal output cleanly or summon +50% Overdrive Speed from the SE Relic Coffer."',
            buttonLabel: '🔋 Inspect Coffer',
            scrollTarget: 'forge-relic-section',
          },
          'forge-altar': {
            title: '⚙️ Chaos Turbine Core Pedestal',
            desc: 'Levitating geothermal gyroscope synchronizing every conduit across the Crimson Reactor Forge.',
            buttonLabel: '⚡ Tune Reactor',
            scrollTarget: 'forge-reactor-game',
          },
          'coolant-valves': {
            title: '❄️ Liquid Nitrogen Cryo Valves (SW)',
            desc: 'High-pressure cryogenic conduits feeding sub-zero coolant straight to the magma chamber.',
            buttonLabel: '⚡ Tune Coolants',
            scrollTarget: 'forge-reactor-game',
          },
          'plasma-batteries': {
            title: '🔋 Plasma Capacitor Vault & Coffer (SE)',
            desc: 'Activate +50% Geothermal Overdrive Sprint, unlock the Edge TensorRT Blueprint, and track your 4 Abyssal Seals.',
            buttonLabel: '🔋 Open Relic Coffer',
            scrollTarget: 'forge-relic-section',
          },
          'darkrai-throne': {
            title: '👑 Obsidian Nightmare Throne',
            desc: 'Darkrai awaits a challenger brave enough to resolve production system crises in tactical debugging combat.',
            buttonLabel: '⚔️ Start Shadow Trial',
            scrollTarget: 'manor-shadow-duel',
          },
          darkrai: {
            title: '🌑 Darkrai · Sovereign of Nightmares',
            desc: '"Show me your engineering resolve! Counter distributed locks, memory leaks, TensorRT bottlenecks, and cache stampedes to claim the Seal of Valor!"',
            buttonLabel: '⚔️ Duel Darkrai',
            scrollTarget: 'manor-shadow-duel',
          },
          giratina: {
            title: '🐉 Giratina · Distortion Rift Arbiter',
            desc: '"Through the Distortion World I witness every sub-pixel glitch and cache cascade. Inspect the Cursed Bug Gallery to purify the code!"',
            buttonLabel: '🖼️ View Bug Gallery',
            scrollTarget: 'manor-bug-gallery',
          },
          urshifu: {
            title: '🥋 Urshifu · Manor Sentinel of Valor',
            desc: '"Hmph! Channel Wicked Blow focus or claim my Valor Ward in the Relic Coffer to gain +50% movement speed across all Dark Castle wards!"',
            buttonLabel: '🥋 Open Relic Coffer',
            scrollTarget: 'manor-relic-section',
          },
          'crimson-altar': {
            title: '⚔️ Sunken Arena Duel Altar',
            desc: 'Crossed crimson blades consecrated for tactical system-design trials against Darkrai.',
            buttonLabel: '⚔️ Enter Duel',
            scrollTarget: 'manor-shadow-duel',
          },
          'bug-gallery-1': {
            title: '🖼️ Gallery of Cursed Bugs (Cursed Gallery · West Wing)',
            desc: 'Exhibit I: The Floating-Point Phantom & Cache Stampede Hydra—complete with Cursed vs. Pure Code inspections.',
            buttonLabel: '🖼️ Inspect Exhibits',
            scrollTarget: 'manor-bug-gallery',
          },
          'bug-gallery-2': {
            title: '🖼️ The Render Ouroboros Exhibit (Crimson Parlor · East Wing)',
            desc: 'Exhibit II: Unconditional 60fps render loops and zombie DOM listener leaks, fixed with Wake-on-Demand Governors.',
            buttonLabel: '🖼️ Inspect Code Diff',
            scrollTarget: 'manor-bug-gallery',
          },
          'blood-fireplace': {
            title: '🔥 Grand Crimson Hearth (Under Mezzanine)',
            desc: 'Spectral blue-crimson flames crackle softly beneath the elevated mezzanine balcony, restoring resolve for night debugging.',
            buttonLabel: '⚔️ Resume Shadow Duel',
            scrollTarget: 'manor-shadow-duel',
          },
          'demon-crenellations': {
            title: '🦇 Winged Gargoyle & Valor Safe (East Parlor)',
            desc: 'A perched obsidian gargoyle guarding Darkrai’s Production Incident Runbook inside the sealed Valor vault.',
            buttonLabel: '🩸 Inspect Valor Relics',
            scrollTarget: 'manor-relic-section',
          },
          'clockwork-face': {
            title: '⏳ Grand Astronomical Chronometer',
            desc: 'Four interlocking brass gears bind this sapphire sanctum. Align all four to 12:00 to shatter the chains and earn the Seal of Eternity!',
            buttonLabel: '⚙️ Align Clockwork Gears',
            scrollTarget: 'vault-clockwork-section',
          },
          dialga: {
            title: '💎 Dialga · Sovereign of Time',
            desc: '"Temporal threads weave past launches into future systems. Align the four brass gears to unlock my Adamant Coffer, or explore the Time-Machine!"',
            buttonLabel: '⚙️ Synchronize Gears',
            scrollTarget: 'vault-clockwork-section',
          },
          celebi: {
            title: '🌿 Celebi · Time-Travel Envoy',
            desc: '"Bii! I drifted across the Forest of Time straight into the Grand Horologium! Step through Zulfan’s 4 Engineering Epochs with me!"',
            buttonLabel: '🕰️ Open Time-Machine',
            scrollTarget: 'vault-chronology-section',
          },
          chronomon: {
            title: '🕰️ Chronomon DM · Sovereign Time-Keeper',
            desc: '"Every epoch inside this vault is verified—from Huawei CyberSec & YOLOv11 Edge AI to custom 60 FPS TypeScript engines!"',
            buttonLabel: '🕰️ Inspect Chronology',
            scrollTarget: 'vault-chronology-section',
          },
          'time-capsule': {
            title: '🕰️ Celestial Orrery & Epoch Time-Capsule',
            desc: 'The glowing heart of the Sunken Astrolabe Pit, chronicling Muhammad Zulfan’s engineering eras across software, CV robotics, and 2D game worlds.',
            buttonLabel: '📜 Open Time-Capsule',
            scrollTarget: 'vault-chronology-section',
          },
          'gear-pedestal-1': {
            title: '⚙️ I. West Sun-Gear Brass Foundry',
            desc: 'Three interlocking brass gears driving Outer Ring (I) and Inner Core (II) in unison.',
            buttonLabel: '⚙️ Turn Sun Gear',
            scrollTarget: 'vault-clockwork-section',
          },
          'gear-pedestal-2': {
            title: '⏱️ II. East Escapement Crystal Loom',
            desc: 'Sapphire crystal loom weaving luminous temporal threads across the East Glass Alcove.',
            buttonLabel: '⚙️ Turn Escapement',
            scrollTarget: 'vault-clockwork-section',
          },
          'chrono-pendulum': {
            title: '🔔 West Grandfather Pendulum Horologe',
            desc: 'Tall 2-tile brass-framed glass pendulum clock keeping temporal drift below 0.001ms.',
            buttonLabel: '📜 View Archives',
            scrollTarget: 'vault-chronology-section',
          },
          'temporal-coffer': {
            title: '🔐 East Imperial Adamant Vault Safe',
            desc: 'Round brass bulkhead vault sealed by the 4-Gear Clockwork Lock. Unlock the Seal of Eternity to inspect Zulfan’s 2D Canvas Engine Blueprint!',
            buttonLabel: '🔓 Open Coffer',
            scrollTarget: 'vault-artifact-section',
          },
        };

        const item = actionMap[prop.id];
        if (engine.currentScene === 'dark-vault') {
          const waveColor =
            prop.id === 'celebi' ? '#34d399' : prop.id === 'clockwork-face' || prop.id === 'dialga' ? '#38bdf8' : '#fbbf24';
          triggerVaultChronoWave(
            prop.id === 'dialga'
              ? 'ROAR OF TIME!'
              : prop.id === 'celebi'
                ? 'TIME TRAVEL RIPPLE!'
                : 'CHRONO RESONANCE!',
            waveColor
          );
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('vault:canvas-interact', { detail: { id: prop.id } }));
          }
        } else if (engine.currentScene === 'dark-manor') {
          const waveColor =
            prop.id === 'giratina' ? '#a855f7' : prop.id === 'urshifu' ? '#fde047' : '#ef4444';
          triggerManorShadowWave(
            prop.id === 'darkrai'
              ? 'DARK VOID CHALLENGE!'
              : prop.id === 'giratina'
                ? 'SHADOW FORCE RIFT!'
                : prop.id === 'urshifu'
                  ? 'WICKED VALOR WARD!'
                  : 'VALOR RESONANCE!',
            waveColor
          );
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('manor:canvas-interact', { detail: { id: prop.id } }));
          }
        } else if (engine.currentScene === 'dark-cathedral') {
          const waveColor =
            prop.id === 'lunala' ? '#fde047' : prop.id === 'confession-shrine' ? '#38bdf8' : '#c084fc';
          triggerCathedralEchoWave(
            prop.id === 'lunala'
              ? 'MOONGEIST ECHO!'
              : prop.id === 'pipe-organ'
                ? 'HARMONIC CHORD!'
                : prop.id === 'confession-shrine'
                  ? 'SPIRIT CLEANSED!'
                  : 'ECHO RESONANCE!',
            waveColor
          );
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('cathedral:canvas-interact', { detail: { id: prop.id } }));
          }
        } else if (engine.currentScene === 'dark-forge') {
          const waveColor =
            prop.id === 'coolant-valves' || prop.id === 'telemetry-terminal'
              ? '#38bdf8'
              : prop.id === 'plasma-batteries'
                ? '#10b981'
                : '#fb923c';
          triggerForgePlasmaWave(
            prop.id === 'machinedramon'
              ? 'FOUNDRY OVERDRIVE!'
              : prop.id === 'coolant-valves'
                ? 'CRYO QUENCH!'
                : prop.id === 'magma-core'
                  ? 'REACTOR STABILIZED!'
                  : prop.id === 'tech-anvil'
                    ? 'STACK FORGED!'
                    : 'THERMAL PULSE!',
            waveColor
          );
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('forge:canvas-interact', { detail: { id: prop.id } }));
          }
        }
        if (item && engine.callbacks.onBubble) {
          engine.callbacks.onBubble(item.title, item.desc, [
            {
              label: item.buttonLabel,
              onClick: () => {
                const el = document.getElementById(item.scrollTarget);
                el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              },
            },
          ]);
        }
        engine.wake();
        return;
      }
    }
}

export function handleMultiWorldInteraction(engine: TownEngine, activeTarget: string | null): boolean {
  const matched =
    Boolean(getKingdomInteriorConfig(engine.currentScene)) ||
    Boolean(getHarbourInteriorConfig(engine.currentScene)) ||
    Boolean(getSkyInteriorConfig(engine.currentScene)) ||
    engine.currentScene === 'dark-cathedral' ||
    engine.currentScene === 'dark-forge' ||
    engine.currentScene === 'dark-manor' ||
    engine.currentScene === 'dark-vault' ||
    isKingdomInteriorScene(engine.currentScene);
  if (!matched) return false;
  runMultiWorld(engine, activeTarget);
  return true;
}

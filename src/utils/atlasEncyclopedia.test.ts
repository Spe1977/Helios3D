import test from 'node:test';
import assert from 'node:assert/strict';
import {SOLAR_SYSTEM_BODIES} from '../data/solarSystemData';
import {
  ALL_ATLAS_ENTRIES,
  ATLAS_BY_BODY_ID,
  countMissionsByStatus,
  formatMissionYears,
  getAtlasEntry,
  getLayerThicknessPercent,
} from '../data/atlasEncyclopedia';
import type {BilingualText} from '../types/astronomy';

function assertBilingual(text: BilingualText, label: string, minLen = 10): void {
  assert.ok(
    text.it.trim().length >= minLen,
    `${label} (it) too short or empty: "${text.it}"`,
  );
  assert.ok(
    text.en.trim().length >= minLen,
    `${label} (en) too short or empty: "${text.en}"`,
  );
}

test('Atlas Coverage — exact 1-to-1 match for all 32 celestial bodies with zero duplicates or orphans', () => {
  assert.equal(ALL_ATLAS_ENTRIES.length, SOLAR_SYSTEM_BODIES.length);
  assert.equal(ATLAS_BY_BODY_ID.size, SOLAR_SYSTEM_BODIES.length);

  for (const body of SOLAR_SYSTEM_BODIES) {
    const entry = getAtlasEntry(body.id);
    assert.ok(entry, `Missing Atlas entry for celestial body "${body.id}"`);
    assert.equal(entry.bodyId, body.id);
  }

  assert.equal(getAtlasEntry('nonexistent_world'), null);
});

test('Atlas Bilingual Completeness — every body has rich IT/EN history, structure, missions, takeaway & sources', () => {
  for (const entry of ALL_ATLAS_ENTRIES) {
    const id = entry.bodyId;

    assertBilingual(entry.age, `${id}.age`, 6);
    assertBilingual(entry.discoveryYear, `${id}.discoveryYear`, 4);
    assertBilingual(entry.discoveredBy, `${id}.discoveredBy`, 8);

    assertBilingual(entry.history.formation, `${id}.history.formation`, 35);
    assertBilingual(entry.history.evolution, `${id}.history.evolution`, 35);
    assertBilingual(entry.history.futureFate, `${id}.history.futureFate`, 35);

    assertBilingual(entry.structure.core, `${id}.structure.core`, 20);
    assertBilingual(entry.structure.surface, `${id}.structure.surface`, 20);
    assertBilingual(entry.structure.atmosphere, `${id}.structure.atmosphere`, 15);
    assertBilingual(entry.structure.magneticField, `${id}.structure.magneticField`, 4);

    assertBilingual(entry.studyTakeaway, `${id}.studyTakeaway`, 35);

    assert.ok(entry.sources.length >= 2, `${id} should cite at least 2 verified sources`);
    for (const src of entry.sources) {
      assert.match(src, /NASA|ESA|JPL|IAU|ASI|Nature/i, `${id} source missing authoritative reference: ${src}`);
    }

    assert.ok(entry.missions.length >= 1, `${id} must include at least 1 mission or major observation`);
    for (const mission of entry.missions) {
      assert.ok(mission.name.trim().length > 1, `${id} empty mission name`);
      assert.ok(mission.agency.trim().length > 1, `${id} empty mission agency`);
      assert.ok(mission.years.trim().length >= 4, `${id} invalid mission years: ${mission.years}`);
      assert.ok(
        mission.status === 'completed' ||
          mission.status === 'active' ||
          mission.status === 'planned',
        `${id} invalid mission status: ${mission.status}`,
      );
      assertBilingual(mission.role, `${id}.mission.${mission.name}`, 25);
    }
  }
});

test('Atlas Internal Layers — concentric geometry strictly ordered from core to 1.0 with valid colors & percentages', () => {
  const hexColorRe = /^#[0-9A-Fa-f]{6}$/;

  for (const entry of ALL_ATLAS_ENTRIES) {
    const layers = entry.structure.layers;
    assert.ok(
      layers.length >= 3 && layers.length <= 5,
      `${entry.bodyId} should define 3–5 internal layers (got ${layers.length})`,
    );

    const seenLayerIds = new Set<string>();
    let prevFraction = 0;
    let totalThicknessPct = 0;

    layers.forEach((layer, idx) => {
      assert.ok(!seenLayerIds.has(layer.id), `${entry.bodyId} duplicate layer id "${layer.id}"`);
      seenLayerIds.add(layer.id);

      assertBilingual(layer.name, `${entry.bodyId}.layer.${layer.id}.name`, 4);
      assertBilingual(layer.detail, `${entry.bodyId}.layer.${layer.id}.detail`, 20);
      assert.match(layer.colorHex, hexColorRe, `${entry.bodyId}.${layer.id} invalid color hex`);

      assert.ok(
        layer.radiusFraction > prevFraction && layer.radiusFraction <= 1.0,
        `${entry.bodyId}.${layer.id} radiusFraction (${layer.radiusFraction}) must strictly increase from ${prevFraction}`,
      );
      prevFraction = layer.radiusFraction;

      const pct = getLayerThicknessPercent(layers, idx);
      assert.ok(pct > 0 && pct <= 100, `${entry.bodyId}.${layer.id} invalid thickness ${pct}%`);
      totalThicknessPct += pct;
    });

    assert.equal(
      layers[layers.length - 1].radiusFraction,
      1.0,
      `${entry.bodyId} outermost layer must reach radiusFraction 1.0`,
    );
    assert.ok(
      Math.abs(totalThicknessPct - 100) <= 2,
      `${entry.bodyId} thickness sum (${totalThicknessPct}%) must approximate 100%`,
    );
  }

  // Out-of-bounds indices return 0 safely
  const earthLayers = getAtlasEntry('earth')!.structure.layers;
  assert.equal(getLayerThicknessPercent(earthLayers, -1), 0);
  assert.equal(getLayerThicknessPercent(earthLayers, 99), 0);
});

test('Atlas Science Benchmarks — verifies NASA/ESA densities, escape velocities, fates & landmark missions', () => {
  const sun = getAtlasEntry('sun')!;
  const mercury = getAtlasEntry('mercury')!;
  const earth = getAtlasEntry('earth')!;
  const saturn = getAtlasEntry('saturn')!;
  const phobos = getAtlasEntry('phobos')!;
  const triton = getAtlasEntry('triton')!;
  const ganymede = getAtlasEntry('ganymede')!;
  const titan = getAtlasEntry('titan')!;
  const arrokoth = getAtlasEntry('arrokoth')!;
  const halley = getAtlasEntry('halley')!;
  const vesta = getAtlasEntry('vesta')!;
  const iapetus = getAtlasEntry('iapetus')!;
  const titania = getAtlasEntry('titania')!;
  const makemake = getAtlasEntry('makemake')!;
  const comet67p = getAtlasEntry('comet_67p')!;

  // Physical constants from NASA Fact Sheets
  assert.ok(Math.abs(earth.densityKgM3 - 5514) < 5);
  assert.ok(Math.abs(earth.escapeVelocityKmS - 11.19) < 0.05);
  assert.ok(mercury.densityKgM3 > 5400);
  assert.ok(saturn.densityKgM3 < 1000, 'Saturn mean density must be lower than liquid water');
  assert.ok(sun.escapeVelocityKmS > 600);
  assert.ok(arrokoth.densityKgM3 < 700 && halley.densityKgM3 < 800);
  assert.ok(vesta.densityKgM3 > 3400);
  assert.ok(comet67p.densityKgM3 < 600);
  assert.ok(iapetus.densityKgM3 > 1000 && iapetus.densityKgM3 < 1200);
  assert.ok(titania.densityKgM3 > 1650);
  assert.ok(makemake.densityKgM3 > 1500);

  // Every body has strictly finite positive density & escape velocity
  for (const entry of ALL_ATLAS_ENTRIES) {
    assert.ok(Number.isFinite(entry.densityKgM3) && entry.densityKgM3 > 100);
    assert.ok(Number.isFinite(entry.escapeVelocityKmS) && entry.escapeVelocityKmS > 0);
  }

  // Key scientific fates & historical facts
  assert.match(sun.history.futureFate.en, /red giant/i);
  assert.match(sun.history.futureFate.en, /white dwarf/i);
  assert.match(phobos.history.futureFate.en, /Roche/i);
  assert.match(triton.history.futureFate.en, /Roche/i);
  assert.match(saturn.history.futureFate.en, /ring rain/i);

  // Landmark NASA / ESA / JAXA missions accurately linked & status-consistent (late 2026)
  assert.ok(sun.missions.some((m) => m.name.includes('Parker') && m.status === 'active'));
  assert.ok(mercury.missions.some((m) => m.name.includes('BepiColombo') && m.status === 'active'));
  assert.ok(phobos.missions.some((m) => m.name.includes('MMX') && m.status === 'active'));
  assert.ok(ganymede.missions.some((m) => m.name.includes('JUICE') && m.status === 'active'));
  assert.ok(titan.missions.some((m) => m.name.includes('Dragonfly') && m.status === 'planned'));
  assert.ok(halley.missions.some((m) => m.name.includes('Giotto') && m.status === 'completed'));
  assert.ok(vesta.missions.some((m) => m.name.includes('Dawn') && m.status === 'completed'));
  assert.ok(comet67p.missions.some((m) => m.name.includes('Rosetta') && m.status === 'completed'));
  assert.ok(comet67p.missions.some((m) => m.name.includes('Philae') && m.status === 'completed'));
  assert.ok(iapetus.missions.some((m) => m.name.includes('Cassini') && m.status === 'completed'));
  assert.ok(titania.missions.some((m) => m.name.includes('Voyager 2') && m.status === 'completed'));
  assert.ok(
    makemake.missions.some(
      (m) => (m.name.includes('Hubble') || m.name.includes('James Webb')) && m.status === 'active',
    ),
  );

  // Mission names and agencies must stay language-neutral (no Italian-only words leaking into EN UI)
  const italianLeakRe = /\b(Programma|Armata|Osservatori|Consorzio|priorità|partner|URSS|UE)\b/i;
  for (const entry of ALL_ATLAS_ENTRIES) {
    for (const mission of entry.missions) {
      assert.ok(
        !italianLeakRe.test(mission.name),
        `${entry.bodyId} mission name leaks Italian word: "${mission.name}"`,
      );
      assert.ok(
        !italianLeakRe.test(mission.agency),
        `${entry.bodyId} mission agency leaks Italian word: "${mission.agency}"`,
      );
      // Completed missions must not use ongoing "oggi"/"present" year spans
      if (mission.status === 'completed') {
        assert.ok(
          !/oggi|present/i.test(mission.years),
          `${entry.bodyId} completed mission "${mission.name}" should not use ongoing years "${mission.years}"`,
        );
      }
    }
  }
});

test('Atlas Helpers — localizes mission year spans and summarizes mission statuses accurately', () => {
  assert.equal(formatMissionYears('2018–oggi', 'it'), '2018–oggi');
  assert.equal(formatMissionYears('2018–oggi', 'en'), '2018–present');
  assert.equal(formatMissionYears('2018–present', 'it'), '2018–oggi');
  assert.equal(formatMissionYears('2004–2017', 'en'), '2004–2017');

  const marsCounts = countMissionsByStatus(getAtlasEntry('mars')!);
  assert.ok(marsCounts.completed >= 2); // Viking + InSight
  assert.ok(marsCounts.active >= 2); // MAVEN + Perseverance
  assert.ok(marsCounts.planned >= 1); // ExoMars
});

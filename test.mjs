// Controlla tag, cartelli e testi: node test.mjs
import assert from 'node:assert';
import fs from 'node:fs';

const html = fs.readFileSync(new URL('index.html', import.meta.url), 'utf8');
const LANGS = new Function(html.slice(html.indexOf('const LANGS'), html.indexOf('// Lingua scelta')) + 'return LANGS;')();
const rules = html.slice(html.indexOf('const escapeHtml'), html.indexOf('// Legenda: i testi'));
const { TYPES, PICTOGRAMS, typesOf, buildQuery, sign, facts, oldTags, popupContent, guideContent, nearest, formatKm, withoutDuplicateSigns } = new Function('lang', rules + 'return { TYPES, PICTOGRAMS, typesOf, buildQuery, sign, facts, oldTags, popupContent, guideContent, nearest, formatKm, withoutDuplicateSigns };')(LANGS.it);

const ids = t => typesOf(t).map(type => type.id).join();
for (const [tags, expected] of [
    [{ 'emergency:waiting_area': 'yes', 'emergency:camp_area': 'yes', leisure: 'park' }, 'waiting,camp'],
    [{ 'emergency:waiting_area': 'no' }, ''],
    [{ 'emergency:staging_area': 'rescue' }, 'staging'],
    [{ emergency: 'assembly_point' }, 'assembly'],
    [{ emergency: 'fire_extinguisher; first_aid_kit' }, 'extinguisher,kit'],
    [{ highway: 'emergency_access_point' }, 'access'],
    [{ emergency: 'marine_rescue' }, 'waterrescue'],
    // Su strade e ospedali emergency=yes riguarda accesso e pronto soccorso
    [{ highway: 'service', emergency: 'yes' }, ''],
    [{ amenity: 'hospital', emergency: 'yes' }, 'hospital'],
]) assert.equal(ids(tags), expected, JSON.stringify(tags));

const factsOf = t => facts(t, typesOf(t));
assert.deepEqual(factsOf({ amenity: 'hospital', emergency: 'yes' }), [LANGS.it.erYes]);
assert.deepEqual(factsOf({ amenity: 'hospital' }), []);
assert.deepEqual(factsOf({ emergency: 'assembly_point', 'assembly_point:flood': 'no', 'assembly_point:earthquake': 'yes', 'assembly_point:fire': 'yes' }),
    ['Adatto in caso di: terremoto, incendio.', 'Non adatto in caso di: alluvione.']);
assert.deepEqual(factsOf({ emergency: 'disaster_help_point', 'disaster_help_point:drinking_water': 'yes' }), ['Se attivato, qui trovi: acqua potabile.']);

const oldOf = t => oldTags(t, typesOf(t));
assert.deepEqual(oldOf({ emergency: 'ses_station' }), ['emergency=ses_station è un tag superato: oggi si usa emergency=disaster_response.']);
assert.deepEqual(oldOf({ emergency: 'lifeguard' }), []);

// La query cerca gli stessi valori che poi vengono riconosciuti
const query = buildQuery(TYPES, [1, 2, 3, 4]);
assert.match(query, /\[bbox:1,2,3,4\]/);
for (const type of TYPES) {
    const [key, value] = type.tag.split('=');
    const [, pattern] = query.match(new RegExp(`nwr\\["${key}"~"([^"]+)"\\]`));
    assert.ok(new RegExp(pattern).test(value) && !new RegExp(pattern).test(`${value}x`), type.tag);
}

for (const type of TYPES) {
    assert.ok(PICTOGRAMS[type.id], type.id);
    for (const l of Object.values(LANGS)) assert.ok(l.types[type.id]?.length === 3 && l.types[type.id].every(Boolean) && l.groups[type.group], type.id);
    assert.doesNotMatch(sign(type) + guideContent(type), /undefined|NaN/);
}
assert.equal(Object.keys(PICTOGRAMS).length, TYPES.length);

// Il più vicino: ordina per distanza, usando il centro per aree ed edifici
const near = nearest([{ id: 1, lat: 45.7, lon: 11.9 }, { id: 2, center: { lat: 45.671, lon: 11.9 } }, { id: 3, lat: 45.68, lon: 11.9 }], 45.67, 11.9, 2);
assert.deepEqual(near.map(el => el.id), [2, 3]);
// Il cartello accanto alla sua area sparisce, quello isolato resta
const post = { type: 'node', tags: { man_made: 'sign' } };
assert.deepEqual(withoutDuplicateSigns([{ id: 1, lat: 45.67, lon: 11.9, ...post }, { id: 2, type: 'way', tags: {}, center: { lat: 45.671, lon: 11.9 } }, { id: 3, lat: 45.7, lon: 11.9, ...post }]).map(el => el.id), [2, 3]);
assert.deepEqual([0.111, 0.996, 3.44, 23.6].map(km => formatKm(km, 'it')), ['110 m', '1 km', '3,4 km', '24 km']);
assert.equal(buildQuery([TYPES.find(type => type.id === 'aed')], null, '(around:2000,1,2)'),
    '[out:json][timeout:25];(nwr["emergency"~"(^|; *)(defibrillator)( *;|$)"](around:2000,1,2););out center;');

// Il popup dice se il punto è il cartello o l'area
const waiting = { 'emergency:waiting_area': 'yes', ref: 'A' };
const popupOf = tags => popupContent({ type: 'node', id: 1, tags }, typesOf(tags));
assert.ok(popupOf({ ...waiting, man_made: 'sign' }).includes(LANGS.it.signpostNote) && popupOf({ ...waiting, man_made: 'sign' }).includes('Cartello: Area di attesa A'));
assert.ok(!popupOf(waiting).includes('Cartello'));

// I tag sono dati esterni: mai HTML vivo nel popup
const evil = { emergency: 'assembly_point', name: '<img src=x onerror=1>', '<b>k</b>': '"><script>' };
assert.doesNotMatch(popupContent({ type: 'node', id: 1, tags: evil }, typesOf(evil)), /<img|<script|<b>k/);

// Ogni lingua ha gli stessi testi, e la pagina non chiede chiavi che non esistono
const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => typeof v === 'object' ? keys(v, `${p}${k}.`) : v ? [p + k] : []);
for (const l of Object.values(LANGS)) assert.deepEqual(keys(l), keys(LANGS.it));
for (const [, key] of html.matchAll(/data-i18n(?:-label)?="([^"$]+)"/g)) assert.ok(keys(LANGS.it).includes(key), key);
for (const [, key] of html.matchAll(/\blang\.(\w+)/g)) assert.ok(key in LANGS.it, key);
console.log('ok');

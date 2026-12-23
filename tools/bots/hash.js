import crypto from 'node:crypto';

/** Fingerprint of a level definition. A saved route is only valid for the level data it was proven on. */
export function levelHash(levelDef) {
  return crypto.createHash('sha1').update(JSON.stringify(levelDef)).digest('hex').slice(0, 12);
}

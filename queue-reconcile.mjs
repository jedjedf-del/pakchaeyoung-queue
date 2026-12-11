import {projectQueue} from './queue-public.mjs';

function sameProjection(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length &&
    keys.every(key => Object.hasOwn(b, key) && sameProjection(a[key], b[key]));
}

export async function reconcilePublicQueue(transaction, privateRef, publicRef) {
  const source = await transaction.get(privateRef);
  if (!source.exists()) return;
  const target = await transaction.get(publicRef);
  const projection = projectQueue(source.data());
  if (!target.exists() || !sameProjection(projection, target.data())) {
    transaction.set(publicRef, projection);
  }
}

/**
 * Type-safe Firestore payload serialization utilities.
 *
 * Firestore rejects `undefined` anywhere inside objects or arrays passed to
 * `setDoc`, `updateDoc`, `addDoc`, `WriteBatch`, or `Transaction` writes.
 * Unlike `JSON.stringify` / `JSON.parse`, this utility preserves `Date`,
 * Firestore `Timestamp`, `DocumentReference`, `FieldValue` sentinels
 * (`serverTimestamp()`, `increment()`, `deleteField()`, `arrayUnion()`),
 * `null`, `false`, `0`, and empty strings `""`.
 */

function isFirestoreSpecialObject(val: object): boolean {
  // Date instances
  if (val instanceof Date) return true;

  // Non-plain prototypes (e.g. Firebase FieldValue, Timestamp, DocumentReference, GeoPoint, Bytes)
  const proto = Object.getPrototypeOf(val);
  if (proto !== null && proto !== Object.prototype) {
    return true;
  }

  // Duck-typed checks in case serialized/bundled classes cross realms
  const record = val as Record<string, unknown>;
  if (typeof record.toDate === 'function' && typeof record.toMillis === 'function') {
    return true; // Firestore Timestamp-like
  }
  if (typeof record._methodName === 'string') {
    return true; // Firestore modular FieldValue sentinel
  }
  if (typeof record.path === 'string' && typeof record.id === 'string' && 'firestore' in record) {
    return true; // Firestore DocumentReference-like
  }

  return false;
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  if (val === null || typeof val !== 'object' || Array.isArray(val)) {
    return false;
  }
  return !isFirestoreSpecialObject(val);
}

export type ArrayUndefinedPolicy = 'error' | 'null' | 'omit';

export interface FirestoreSerializeOptions {
  /**
   * Controls how `undefined` entries (or sparse holes) inside arrays are handled:
   * - `'error'` (default): Throws `FirestoreSerializationError` with the exact array path so positional arrays are never silently shifted.
   * - `'null'`: Replaces `undefined` elements with `null` in place, preserving array length and index positions.
   * - `'omit'`: Explicitly filters out `undefined` entries (use only for non-positional tag/ID lists).
   */
  arrayUndefinedPolicy?: ArrayUndefinedPolicy;
}

export class FirestoreSerializationError extends Error {
  readonly path: string;

  constructor(path: string, message?: string) {
    super(
      message ??
        `Firestore payload contains an unsupported \`undefined\` array element at "${path}". Validate positional arrays before writing.`
    );
    this.name = 'FirestoreSerializationError';
    this.path = path;
  }
}

function serializeInner<T>(
  value: T,
  options: Required<FirestoreSerializeOptions>,
  currentPath: string
): T {
  if (value === undefined) {
    return undefined as T;
  }
  if (value === null || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    const out: unknown[] = [];
    for (let idx = 0; idx < value.length; idx++) {
      const hasSlot = Object.prototype.hasOwnProperty.call(value, idx);
      const item = hasSlot ? value[idx] : undefined;
      const itemPath = `${currentPath}[${idx}]`;

      if (item === undefined) {
        if (options.arrayUndefinedPolicy === 'error') {
          throw new FirestoreSerializationError(itemPath);
        }
        if (options.arrayUndefinedPolicy === 'null') {
          out.push(null);
        }
        continue;
      }

      const serialized = serializeInner(item, options, itemPath);
      if (serialized === undefined) {
        if (options.arrayUndefinedPolicy === 'error') {
          throw new FirestoreSerializationError(itemPath);
        }
        if (options.arrayUndefinedPolicy === 'null') {
          out.push(null);
        }
        continue;
      }

      out.push(serialized);
    }
    return out as unknown as T;
  }
  if (!isPlainObject(value)) {
    return value;
  }

  const result: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (entry === undefined) continue;
    const nextPath = currentPath ? `${currentPath}.${key}` : key;
    const serialized = serializeInner(entry, options, nextPath);
    if (serialized !== undefined) {
      result[key] = serialized;
    }
  }
  return result as T;
}

/**
 * Recursively strips `undefined` optional properties from plain objects while preserving
 * valid Firestore primitives (`false`, `0`, `""`, `null`), `Date`, `Timestamp`,
 * `DocumentReference`, and `FieldValue` transforms.
 *
 * Positional array integrity: by default (`arrayUndefinedPolicy: 'error'`), `undefined`
 * elements or sparse holes inside arrays throw `FirestoreSerializationError` instead of
 * silently dropping elements and shifting array indexes.
 */
export function serializeForFirestore<T>(
  value: T,
  options: FirestoreSerializeOptions = {}
): T {
  const resolved: Required<FirestoreSerializeOptions> = {
    arrayUndefinedPolicy: options.arrayUndefinedPolicy ?? 'error',
  };
  return serializeInner(value, resolved, '');
}

/**
 * Preserves index alignment in positional arrays by substituting an explicit placeholder
 * (defaults to `null`) for any `undefined` slot instead of dropping elements.
 */
export function preservePositionalArray<T>(
  items: readonly (T | undefined)[] | undefined | null,
  placeholder: T | null = null
): Array<T | null> {
  if (!Array.isArray(items)) return [];
  const result: Array<T | null> = [];
  for (let i = 0; i < items.length; i++) {
    const entry = Object.prototype.hasOwnProperty.call(items, i) ? items[i] : undefined;
    result.push(entry === undefined ? placeholder : entry);
  }
  return result;
}

/**
 * Explicitly filters out `undefined` values from non-positional sets/tag lists.
 */
export function compactDefinedArray<T>(
  items: readonly (T | undefined | null)[] | undefined | null
): T[] {
  if (!Array.isArray(items)) return [];
  const result: T[] = [];
  for (let i = 0; i < items.length; i++) {
    if (!Object.prototype.hasOwnProperty.call(items, i)) continue;
    const entry = items[i];
    if (entry !== undefined && entry !== null) {
      result.push(entry);
    }
  }
  return result;
}

/**
 * Diagnostic helper (used in tests and guards) that returns dot-separated paths
 * to any `undefined` values remaining inside an object or array.
 */
export function findUndefinedPaths(value: unknown, prefix = ''): string[] {
  if (value === undefined) {
    return [prefix || '<root>'];
  }
  if (value === null || typeof value !== 'object') {
    return [];
  }
  if (Array.isArray(value)) {
    const paths: string[] = [];
    for (let idx = 0; idx < value.length; idx++) {
      const nextPrefix = `${prefix}[${idx}]`;
      const item = Object.prototype.hasOwnProperty.call(value, idx) ? value[idx] : undefined;
      paths.push(...findUndefinedPaths(item, nextPrefix));
    }
    return paths;
  }
  if (!isPlainObject(value)) {
    return [];
  }

  const paths: string[] = [];
  for (const [key, entry] of Object.entries(value)) {
    const nextPrefix = prefix ? `${prefix}.${key}` : key;
    paths.push(...findUndefinedPaths(entry, nextPrefix));
  }
  return paths;
}

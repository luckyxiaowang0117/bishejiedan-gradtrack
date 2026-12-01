const ORDER_NOTE_ENTITY = 'order_note'

function normalizeOrderNote(content) {
  if (typeof content !== 'string') return null
  return content.trim() ? content.replace(/\r\n?/g, '\n') : ''
}

function isVersionId(id) {
  return typeof id === 'string' && /^[a-f\d]{32}$/i.test(id)
}

function isOrderNoteVersion(version) {
  return isVersionId(version?.id)
    && normalizeOrderNote(version.content) !== null
    && Array.isArray(version.parents)
    && version.parents.every(id => isVersionId(id) && id !== version.id)
}

function getNoteVersions(db, orderId) {
  return db.prepare(`
    SELECT versionId AS id, content, parents
    FROM OrderNoteVersions WHERE orderId = ? ORDER BY versionId
  `).all(orderId).map(row => ({ ...row, parents: JSON.parse(row.parents) }))
}

function getNoteHeads(versions) {
  const superseded = new Set(versions.flatMap(version => version.parents))
  return versions.filter(version => !superseded.has(version.id))
}

function storeNoteVersion(db, orderId, version) {
  const result = db.prepare(`
    INSERT OR IGNORE INTO OrderNoteVersions (orderId, versionId, content, parents)
    VALUES (?, ?, ?, ?)
  `).run(orderId, version.id, normalizeOrderNote(version.content), JSON.stringify(version.parents))
  return result.changes > 0
}

function importNoteVersions(db, orderId, versions) {
  const known = new Set(getNoteVersions(db, orderId).map(version => version.id))
  const pending = new Map(versions.filter(version => !known.has(version.id)).map(version => [version.id, version]))
  let imported = 0
  let remaining
  do {
    remaining = pending.size
    for (const version of pending.values()) {
      // Wait for missing ancestors so a delayed old version cannot reappear after a clear.
      if (!version.parents.every(id => known.has(id))) continue
      storeNoteVersion(db, orderId, version)
      known.add(version.id)
      pending.delete(version.id)
      imported += 1
    }
  } while (pending.size < remaining && pending.size > 0)
  return imported
}

module.exports = {
  ORDER_NOTE_ENTITY,
  normalizeOrderNote,
  isOrderNoteVersion,
  getNoteVersions,
  getNoteHeads,
  storeNoteVersion,
  importNoteVersions,
}

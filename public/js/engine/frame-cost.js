/* =====================================================================
   engine/frame-cost.js - what a frame costs the processor (phones are held back by this long before the graphics chip)
     candidates   Babylon asks every mesh in the scene, every frame, whether it should be drawn; most of ours are switched off (other detail levels).
                  Here it only gets the ones that are switched on; the list is made again when something is switched on or off.
     still        meshes made of many copies (grass, leaves, stones) never move as a whole: their place is worked out once.
   ===================================================================== */
(() => {
const { B, scene } = G; let dirty = true, age = 0; const list = { data: [], length: 0 };
const set0 = B.Node.prototype.setEnabled; B.Node.prototype.setEnabled = function (v) { if (this._scene === scene && this._nodeDataStorage && this._nodeDataStorage._isEnabled !== v) dirty = true; set0.call(this, v); };
scene.onNewMeshAddedObservable.add(() => { dirty = true; }); scene.onMeshRemovedObservable.add(() => { dirty = true; });
scene.getActiveMeshCandidates = () => { if (dirty || ++age > 40) { dirty = false; age = 0; let n = 0; for (const m of scene.meshes) if (m.isEnabled()) list.data[n++] = m; list.data.length = n; list.length = n; } return list; };
G.holdStill = () => { for (const m of scene.meshes) if (m.hasThinInstances && !m.parent && !m.isWorldMatrixFrozen) m.freezeWorldMatrix(); };
scene.skipPointerMovePicking = true;                                                          // the game does its own picking (game/interaction.js)
})();

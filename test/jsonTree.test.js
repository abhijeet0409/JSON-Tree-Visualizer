import test from "node:test";
import assert from "node:assert/strict";
import { buildJsonTree } from "../src/jsonTree.js";

test("separates branches and creates stable, unique node IDs", () => {
  const value = { a: { item: null }, b: [{ item: 42 }], "a.item": "literal key" };
  const first = buildJsonTree(value);
  assert.deepEqual(first, buildJsonTree(value));
  assert.equal(first.edges.length, first.nodes.length - 1);
  assert.equal(new Set(first.nodes.map(n => n.id)).size, first.nodes.length);
  const positions = first.nodes.map(n => `${n.position.x},${n.position.y}`);
  assert.equal(new Set(positions).size, first.nodes.length);
  assert(first.nodes.some(n => n.data.path === '$["a.item"]'));
});

test("shows primitives and empty containers", () => {
  assert.equal(buildJsonTree(null).nodes[0].data.label, "$: null");
  assert.equal(buildJsonTree([]).nodes[0].kind, "Array");
  assert.equal(buildJsonTree({}).nodes[0].kind, "Object");
});

test("fails clearly when exceeding graph limits", () => {
  assert.throws(() => buildJsonTree({ a: [1] }, { maxDepth: 1 }), RangeError);
  assert.throws(() => buildJsonTree([1, 2], { maxNodes: 2 }), RangeError);
});

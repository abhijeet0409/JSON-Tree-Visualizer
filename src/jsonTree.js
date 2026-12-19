export function buildJsonTree(data, {
  xGap = 470, yGap = 200, maxNodes = 3000, maxDepth = 150,
} = {}) {
  const nodes = [];
  const edges = [];
  let nextLeaf = 0;

  function visit(value, parent, depth, path) {
    if (depth > maxDepth || nodes.length >= maxNodes) {
      throw new RangeError("This JSON is too large or deeply nested to visualize.");
    }
    const array = Array.isArray(value);
    const object = value !== null && typeof value === "object";
    const kind = array ? "Array" : object ? "Object" : "Value";
    const id = `n${nodes.length}`;
    const node = {
      id, kind,
      data: { label: `${path}: ${object ? kind : String(value)}`, value, path },
      position: { x: 0, y: depth * yGap },
    };
    nodes.push(node);
    if (parent !== null) edges.push({ id: `e-${parent}-${id}`, source: parent, target: id });
    const children = object ? Object.entries(value) : [];
    if (!children.length) {
      node.position.x = nextLeaf++ * xGap;
    } else {
      const xs = children.map(([key, child]) => {
        const segment = array ? `[${key}]` : /^[A-Za-z_$][\w$]*$/.test(key)
          ? `.${key}` : `[${JSON.stringify(key)}]`;
        return visit(child, id, depth + 1, path + segment);
      });
      node.position.x = (xs[0] + xs[xs.length - 1]) / 2;
    }
    return node.position.x;
  }

  visit(data, null, 0, "$");
  return { nodes, edges };
}

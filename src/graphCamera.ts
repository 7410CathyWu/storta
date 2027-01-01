export interface GraphCamera {
  x: number;
  y: number;
  zoom: number;
}
export interface Point {
  x: number;
  y: number;
}
export interface Rect extends Point {
  width: number;
  height: number;
}
export interface TimelineViewState {
  camera: GraphCamera;
  focusId: string | null;
}
export const screenPoint = (p: Point, c: GraphCamera): Point => ({
  x: p.x * c.zoom + c.x,
  y: p.y * c.zoom + c.y,
});
export const worldPoint = (p: Point, c: GraphCamera): Point => ({
  x: (p.x - c.x) / c.zoom,
  y: (p.y - c.y) / c.zoom,
});
export function zoomAt(
  camera: GraphCamera,
  factor: number,
  anchor: Point,
): GraphCamera {
  const zoom = Math.max(0.16, Math.min(2, camera.zoom * factor)),
    world = worldPoint(anchor, camera);
  return { x: anchor.x - world.x * zoom, y: anchor.y - world.y * zoom, zoom };
}
export function fitGraph(bounds: Rect, safe: Rect, maxZoom = 1.2): GraphCamera {
  const zoom = Math.max(
    0.16,
    Math.min(
      maxZoom,
      safe.width / Math.max(1, bounds.width),
      safe.height / Math.max(1, bounds.height),
    ),
  );
  return {
    zoom,
    x: safe.x + (safe.width - bounds.width * zoom) / 2 - bounds.x * zoom,
    y: safe.y + (safe.height - bounds.height * zoom) / 2 - bounds.y * zoom,
  };
}
export function localPoint(el: HTMLElement, root: HTMLElement): Point {
  let x = el.offsetWidth / 2,
    y = el.offsetHeight / 2,
    current: HTMLElement | null = el;
  while (current && current !== root) {
    x += current.offsetLeft;
    y += current.offsetTop;
    current = current.offsetParent as HTMLElement | null;
  }
  return { x, y };
}
export function pointsBounds(points: Point[], padding = 45): Rect {
  const xs = points.map((p) => p.x),
    ys = points.map((p) => p.y),
    x = Math.min(...xs) - padding,
    y = Math.min(...ys) - padding;
  return {
    x,
    y,
    width: Math.max(...xs) - x + padding,
    height: Math.max(...ys) - y + padding,
  };
}

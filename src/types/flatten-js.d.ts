declare module '@flatten-js/boolean-op' {
  import { Polygon } from '@flatten-js/core'

  export function unify(poly1: Polygon, poly2: Polygon): Polygon
  export function subtract(poly1: Polygon, poly2: Polygon): Polygon
  export function intersect(poly1: Polygon, poly2: Polygon): Polygon
}

declare module '@flatten-js/core' {
  export class Point {
    constructor(x: number, y: number)
    x: number
    y: number
  }

  export interface Box {
    xmin: number
    ymin: number
    xmax: number
    ymax: number
  }

  export interface Edge {
    start: Point
    end: Point
  }

  export interface Face extends Iterable<Edge> {
    [Symbol.iterator](): Iterator<Edge>
  }

  export class Polygon {
    constructor()
    faces: Set<Face>
    box: Box
    addFace(points: Point[]): void
  }
}

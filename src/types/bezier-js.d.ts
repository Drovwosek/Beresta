declare module 'bezier-js' {
  interface Point {
    x: number
    y: number
  }

  interface BezierCurve {
    points: Point[]
    get(t: number): Point
    split(t: number): { left: BezierCurve; right: BezierCurve }
    project(point: Point): { x: number; y: number; d?: number; t?: number }
    length(): number
    getLUT(steps?: number): Point[]
  }

  class Bezier {
    constructor(points: Point[])
    points: Point[]
    get(t: number): Point
    split(t: number): { left: Bezier; right: Bezier }
    project(point: Point): { x: number; y: number; d?: number; t?: number }
    length(): number
    getLUT(steps?: number): Point[]
  }

  export { Bezier }
}

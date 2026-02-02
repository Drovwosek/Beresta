declare module 'svg-parser' {
  interface ParsedNode {
    type: string
    tagName?: string
    properties?: Record<string, string | number>
    children?: ParsedNode[]
    value?: string
  }

  export function parse(svg: string): ParsedNode
}

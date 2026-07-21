export type Tool = 'pen' | 'line' | 'rect' | 'circle' | 'arrow' | 'text' | 'eraser';

export type BrushSize = 2 | 5 | 10 | 20;

export interface DrawingState {
  tool: Tool;
  color: string;
  size: BrushSize;
  fill: boolean;
  opacity: number;
  font: string;
}

export interface FontOption {
  label: string;
  value: string;
  preview: string;
}

export const AVAILABLE_FONTS: FontOption[] = [
  { label: 'DM Sans',           value: "'DM Sans', sans-serif",          preview: 'Aa' },
  { label: 'Playfair Display',  value: "'Playfair Display', serif",       preview: 'Aa' },
  { label: 'Caveat',            value: "'Caveat', cursive",               preview: 'Aa' },
  { label: 'Bebas Neue',        value: "'Bebas Neue', sans-serif",        preview: 'AA' },
  { label: 'Fira Code',         value: "'Fira Code', monospace",          preview: 'Aa' },
  { label: 'DM Mono',           value: "'DM Mono', monospace",            preview: 'Aa' },
  { label: 'Dancing Script',    value: "'Dancing Script', cursive",       preview: 'Aa' },
  { label: 'Oswald',            value: "'Oswald', sans-serif",            preview: 'Aa' },
  { label: 'Pacifico',          value: "'Pacifico', cursive",             preview: 'Aa' },
  { label: 'Roboto Slab',       value: "'Roboto Slab', serif",            preview: 'Aa' },
];

export interface Point {
  x: number;
  y: number;
}

export const PRESET_COLORS = [
  '#1a1a1a',
  '#E24B4A',
  '#378ADD',
  '#1D9E75',
  '#EF9F27',
  '#7F77DD',
  '#D4537E',
  '#ffffff',
];

export const TOOL_LABELS: Record<Tool, string> = {
  pen: 'Caneta',
  line: 'Linha',
  rect: 'Retângulo',
  circle: 'Elipse',
  arrow: 'Seta',
  text: 'Texto',
  eraser: 'Borracha',
};

export const DEFAULT_FONT = "'DM Sans', sans-serif";

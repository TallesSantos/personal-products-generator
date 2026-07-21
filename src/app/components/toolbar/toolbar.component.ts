import { Component, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  Tool,
  BrushSize,
  PRESET_COLORS,
  AVAILABLE_FONTS,
  FontOption,
  DrawingState,
} from '../../../schemas/drawing.models'
import { Observable } from 'rxjs';
import { DrawingService } from '../../services/drawing.service';

interface ToolDef {
  id: Tool;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-toolbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toolbar.component.html',
  styleUrls: ['./toolbar.component.scss'],
})
export class ToolbarComponent implements OnInit {
  @Output() undo = new EventEmitter<void>();
  @Output() clear = new EventEmitter<void>();
  @Output() download = new EventEmitter<void>();

  state$!: Observable<DrawingState>;
  presetColors = PRESET_COLORS;
  availableFonts: FontOption[] = AVAILABLE_FONTS;

  tools: ToolDef[] = [
    { id: 'pen', label: 'Caneta', icon: 'pen' },
    { id: 'line', label: 'Linha', icon: 'line' },
    { id: 'rect', label: 'Retângulo', icon: 'rect' },
    { id: 'circle', label: 'Elipse', icon: 'circle' },
    { id: 'arrow', label: 'Seta', icon: 'arrow' },
    { id: 'text', label: 'Texto', icon: 'text' },
    { id: 'eraser', label: 'Borracha', icon: 'eraser' },
  ];

  sizes: BrushSize[] = [2, 5, 10, 20];
  sizeLabels: Record<BrushSize, string> = { 2: 'S', 5: 'M', 10: 'L', 20: 'XL' };

  constructor(public drawingService: DrawingService) { }

  ngOnInit(): void {
    this.state$ = this.drawingService.state$;
  }

  selectTool(tool: Tool): void {
    this.drawingService.setTool(tool);
  }

  selectColor(color: string): void {
    this.drawingService.setColor(color);
  }

  onColorInput(event: Event): void {
    this.drawingService.setColor((event.target as HTMLInputElement).value);
  }

  selectSize(size: BrushSize): void {
    this.drawingService.setSize(size);
  }

  toggleFill(fill: boolean): void {
    this.drawingService.setFill(fill);
  }

  selectFont(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.drawingService.setFont(value);
  }
}

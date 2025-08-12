import { Component, Input } from '@angular/core';
import { style } from '../../style';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-text-area-component',
  imports: [CommonModule,ReactiveFormsModule],
  templateUrl: './text-area-component.html',
  styleUrl: './text-area-component.css'
})
export class TextAreaComponent {
  @Input() label:any = "name"
  @Input() placeholder:any = "Enter your name"
  @Input() type:any = "text"
  @Input() controller:any = new FormControl('')
  @Input() set disable(value: boolean) {
    if (!this.controller) return; // avoid errors
    value
      ? this.controller.disable({ emitEvent: false })
      : this.controller.enable({ emitEvent: false });
  }
  style = style
}

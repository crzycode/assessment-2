import { Component, Input, SimpleChanges } from '@angular/core';
import { style } from '../../style';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-input-component',
  imports: [CommonModule,ReactiveFormsModule],
  templateUrl: './input-component.html',
  styleUrl: './input-component.css'
})
export class InputComponent {
  @Input() label:any = "name"
  @Input() placeholder:any = "Enter your name"
  @Input() type:any = "text"
  @Input() controller:any = new FormControl('')
  @Input() Required:boolean = false
  @Input() Error:any = 'This Field Is Required'
  style = style
  isdisable:boolean = false
  @Input() set disable(value: boolean) {
    if (!this.controller) return; // avoid errors
    value
      ? this.controller.disable({ emitEvent: false })
      : this.controller.enable({ emitEvent: false });

      value?this.isdisable = true:this.isdisable = false
  }

  ngOnChanges(changes: SimpleChanges): void {
    if(changes['controller']){
      if(this.label.length > 0){
        this.Required = this.validateRequiredField(changes['controller'].currentValue)
      }
        
      
  
    }
   }
   validateRequiredField(control: AbstractControl): boolean {
    
      if (control && control.invalid && control.errors?.['required']) {
        return true;
      }
    
     return false;
   }

   allowOnlyNumbers(event: KeyboardEvent): boolean {

    const charCode = event.which ? event.which : event.keyCode;
    const currentValue = (event.target as HTMLInputElement).value;

    // Allow only numbers (0–9)
    if (currentValue.length >= 5) {
      event.preventDefault();
      return false;
    }
    if (charCode < 48 || charCode > 57 && this.type == 'number') {
      event.preventDefault();
      return false;
    }
    return true;
  }
}

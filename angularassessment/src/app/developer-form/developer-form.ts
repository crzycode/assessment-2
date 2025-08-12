import { CommonModule } from '@angular/common';
import { AfterViewInit, ChangeDetectorRef, Component, Input } from '@angular/core';
import { XjinDatepicker } from '@xjin-ui/xjin-datepicker';
import { XjinDropdownModule } from '@xjin-ui/xjin-dropdown';
import { InputComponent } from '../Common/input-component/input-component';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Imageurl } from '../Constant';
import { style } from '../style';
import { currency } from '../data';
import { distinctUntilChanged, map } from 'rxjs';

@Component({
  selector: 'app-developer-form',
  imports: [InputComponent,CommonModule,XjinDatepicker,XjinDropdownModule,ReactiveFormsModule],
  templateUrl: './developer-form.html',
  styleUrl: './developer-form.css'
})
export class DeveloperForm implements AfterViewInit{
  @Input() developergroup!:FormGroup
  control = new FormControl<any>('')
  isdisable:boolean = false
  style = style
  Imageurl = Imageurl
  currency = currency
  name:any
  id:any
  constructor(private fb:FormBuilder,private cd:ChangeDetectorRef) {
    
  

  }
  ngAfterViewInit(): void {
   this.name = this.developergroup.get('name')?.value
   this.id = this.developergroup.get('id')?.value

   this.cd.detectChanges()
   this.control.valueChanges.subscribe(res =>{
    this.developergroup.get('isActive')?.setValue(res)
   })
   this.developergroup.statusChanges
   .pipe(
     map(() => this.developergroup.disabled), // convert status changes into a boolean
     distinctUntilChanged() // only emit when disabled state changes
   )
   .subscribe((isDisabled) => {
     if (isDisabled) {
       this.control.disable();
     } else {
       this.control.enable();
     }
   });
  
  }

}

import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild, ViewContainerRef } from '@angular/core';
import { Button } from '../Common/button/button';
import { HistoryComponent } from '../Common/history/history.component';
import { InputComponent } from '../Common/input-component/input-component';
import { TextAreaComponent } from '../Common/text-area-component/text-area-component';
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import {XjinDatepicker} from '@xjin-ui/xjin-datepicker'
import { style } from '../style';
import { XjinDropdownModule } from '@xjin-ui/xjin-dropdown';
import { TalentForm } from '../talent-form/talent-form';
import { client, currency, PO } from '../data';

@Component({
  selector: 'app-po-form',
  imports: [HistoryComponent,InputComponent,Button,CommonModule,XjinDatepicker,XjinDropdownModule,TalentForm],
  templateUrl: './po-form.html',
  styleUrl: './po-form.css',
  standalone:true
})
export class PoForm implements OnInit{
  @ViewChild('talent_container', { read: ViewContainerRef }) container!: ViewContainerRef;
  pogroup!:FormGroup
  groupid:number = 0
  isdisable:boolean = false
  style = style
  clientdata = client
  potype = PO
  currency = currency
  constructor(private fb:FormBuilder) {
    
  

  }
  ngOnInit(): void {
    this.pogroup = this.fb.group({
      clientName:['',[Validators.required]],
      poType:['',[Validators.required]],
      poNo:['',[Validators.required]],
      receivedOn:['',[Validators.required]],
      receivedFrom:['',[Validators.required]],
      receivedFromemail:['',[Validators.required]],
      postartdate:['',[Validators.required]],
      poenddate:['',[Validators.required]],
      budget:['',  [
        Validators.required,
        Validators.pattern(/^\d+$/),   // Only digits allowed
        Validators.maxLength(5)        // Max length 5 digits
      ]],
      currency:['',[Validators.required]],
      talentDetails:this.fb.array([

       
      ])

    })
  }

  getpotypeid(id:any){
    this.groupid = id
    if(id == 2){
      this.AddTelent(1)
    }
  }
  AddTelent(event:any) {
    const newGroup = this.fb.group({
      title: ['',[Validators.required]],
      id: ['',[Validators.required]],
      talents: this.fb.array([])
    });
  
    this.talentDetails.push(newGroup);
  }
  get talentDetails(): FormArray<FormGroup> {
    return this.pogroup.get('talentDetails') as FormArray<FormGroup>;
  }
  
  save(e:any){
    if(this.pogroup.valid){
      var data  = this.pogroup.value
      data.talentDetails = data.talentDetails
    .map((group:any) => ({
        ...group,
        talents: group.talents.filter((talent:any) => talent.isActive)
    }))
    .filter((group:any) => group.talents.length > 0);
    console.log(data)
         this.pogroup.disable()
        this.isdisable = true
    }else{
      this.validateAllFormFields(this.pogroup)
    }
   

    
    
 
  }
  reset(e:any){
   
    this.pogroup.enable()
    this.isdisable = false
    this.pogroup.reset()
    this.talentDetails.clear()
    this.groupid = 2

  }
  deleteform(group:any){
    const talentDetailsArray = this.pogroup.get('talentDetails') as FormArray;
    const index = talentDetailsArray.controls.indexOf(group);
    if (index !== -1) {
      talentDetailsArray.removeAt(index);
    }
  }
  validateAllFormFields(control: AbstractControl) {
    if (control instanceof FormControl) {
      control.markAsTouched({ onlySelf: true });
      control.markAsDirty({ onlySelf: true });
    } 
    else if (control instanceof FormGroup) {
      Object.keys(control.controls).forEach(field => {
        const innerControl = control.get(field);
        if (innerControl) {
          this.validateAllFormFields(innerControl);
        }
      });
    } 
    else if (control instanceof FormArray) {
      control.controls.forEach(innerControl => {
        this.validateAllFormFields(innerControl);
      });
    }
  }
}

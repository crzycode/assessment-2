import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { XjinDatepicker } from '@xjin-ui/xjin-datepicker';
import { XjinDropdownModule } from '@xjin-ui/xjin-dropdown';
import { Button } from '../Common/button/button';
import { HistoryComponent } from '../Common/history/history.component';
import { InputComponent } from '../Common/input-component/input-component';
import { TextAreaComponent } from '../Common/text-area-component/text-area-component';
import { FormGroup, FormBuilder, Validators, FormArray } from '@angular/forms';
import { style } from '../style';
import { Imageurl } from '../Constant';
import { DeveloperForm } from '../developer-form/developer-form';
import { jobtitle, talent } from '../data';

@Component({
  selector: 'app-talent-form',
  imports: [InputComponent,CommonModule,XjinDatepicker,XjinDropdownModule,DeveloperForm],
  templateUrl: './talent-form.html',
  styleUrl: './talent-form.css'
})
export class TalentForm {
  @Input() talentform!: FormGroup;

  isdisable:boolean = false
  style = style
  Imageurl = Imageurl
  jobtitle = jobtitle
  talents = talent

  @Output() remove= new EventEmitter<any>();
  constructor(private fb:FormBuilder) {
    
  }



  gettalent(event: any, id: any) {
    this.gettalents.clear();
    this.talentform.get('id')?.setValue(id);
  
    const matchedTalents = this.talents.filter((emp: any) => emp.id === id);
    matchedTalents.forEach((talent: any) => {
      const talentFormGroup = this.fb.group({
        name: [talent.name],
        id: [talent.id],
        contractDuration: [talent.contractDuration],
        billRate: [talent.billRate],
        brCurrency: [talent.brCurrency],
        standardtimeBR: [talent.standardtimeBR],
        stbrcurrency: [talent.stbrcurrency],
        overTimeBR: [talent.overTimeBR],
        otbrcurrency: [talent.otbrcurrency],
        isActive: [talent.isActive]
      });
      this.gettalents.push(talentFormGroup);
    });
  }
  
  

get gettalents(): FormArray<FormGroup> {
  return this.talentform.get('talents') as FormArray<FormGroup>;
}
}


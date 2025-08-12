import { Component, Input } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { Imageurl } from '../../Constant';
@Component({
  selector: 'app-history',
  templateUrl: './history.component.html',
  imports:[CommonModule],
  standalone:true,
  styleUrls: ['./history.component.css']
})
export class HistoryComponent {
  @Input() Title:any = 'Go Back'
  @Input() Count:number = 0
  @Input() IsCount:boolean = false
  imageurl = Imageurl
  constructor(private location: Location) {}
  goBack() {
    this.location.back(); 
  }
}

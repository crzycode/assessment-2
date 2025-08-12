import { AfterViewInit, ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { style } from '../../style';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-button',
  imports: [CommonModule],
  templateUrl: './button.html',
  styleUrl: './button.css'
})
export class Button implements AfterViewInit{

  @Input() name:any = "Submit"
  @Input() type:any = "submit"
  @Output() Click = new EventEmitter();
  style = style
  Buttonstyle:any;
  
/**
 *
 */
constructor(private cd:ChangeDetectorRef) {

  

}
  ngAfterViewInit(): void {
    switch (this.type) {
      case "submit":
        this.Buttonstyle = style.submit
        break;
      case "cancel":
        this.Buttonstyle = style.cancel
        break;  
      case "clear":
        this.Buttonstyle = style.clear
        break;  
      default:
        break;
    }
    this.cd.detectChanges()
  }
  mouseenter(){
    switch (this.type) {
      case "submit":
        this.Buttonstyle = style.submithover
        break;
      case "cancel":
        this.Buttonstyle = style.cancel
        break;  
      case "clear":
        this.Buttonstyle = style.clearhover
        break;  
      default:
        break;
    }
  }
  mouseleave(){
    switch (this.type) {
      case "submit":
        this.Buttonstyle = style.submitleave
        break;
      case "cancel":
        this.Buttonstyle = style.cancel
        break;  
      case "clear":
        this.Buttonstyle = style.clearleave
        break;  
      default:
        break;
    }
  }
  Clicked(){
    console.log("hello")
    this.Click.emit("clicked")
  }
}

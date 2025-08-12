import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PoForm } from './po-form/po-form';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet,PoForm],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected title = 'angularassessment';
}

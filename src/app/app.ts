import { Component, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { NgxUiLoaderModule } from 'ngx-ui-loader'; 

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ReactiveFormsModule,RouterLink,NgxUiLoaderModule ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('my-ng-app');

  
}

import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PersonalizationPage } from './pages/user/personalization-page/personalization-page';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, PersonalizationPage],
  templateUrl: './app.html',

})
export class App {
  protected readonly title = signal('personal-products');
}

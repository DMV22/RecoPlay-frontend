import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { AppComponent } from './app.component';
import { CoreModule } from './core/core.module';
import { environment } from '../environments/environment';

@NgModule({
  declarations: [AppComponent],
  imports: [
    RouterModule,
    CoreModule,
  ],
  providers: [
    
    { provide: 'BASE_URL', useValue: `${environment.apiBase}/recoplay` },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

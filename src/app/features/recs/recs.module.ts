import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RecsRoutingModule } from './recs-routing.module';
import { RecsPageComponent } from './recs-page.component';

@NgModule({
  declarations: [RecsPageComponent],
  imports: [CommonModule, RecsRoutingModule],
})
export class RecsModule {}

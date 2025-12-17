import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RecsPageComponent } from './recs-page.component'; 

const routes: Routes = [{ path: '', component: RecsPageComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class RecsRoutingModule {}

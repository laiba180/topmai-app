import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { PopupModel1Page } from './popup-model1.page';

const routes: Routes = [
  {
    path: '',
    component: PopupModel1Page
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PopupModel1PageRoutingModule {}

import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ModalTrackingPage } from './modal-tracking.page';

const routes: Routes = [
  {
    path: '',
    component: ModalTrackingPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ModalTrackingPageRoutingModule {}

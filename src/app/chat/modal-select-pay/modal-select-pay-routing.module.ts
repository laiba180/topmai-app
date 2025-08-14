import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ModalSelectPayPage } from './modal-select-pay.page';

const routes: Routes = [
  {
    path: '',
    component: ModalSelectPayPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ModalSelectPayPageRoutingModule {}

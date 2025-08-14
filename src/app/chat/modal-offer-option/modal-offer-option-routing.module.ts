import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ModalOfferOptionPage } from './modal-offer-option.page';

const routes: Routes = [
  {
    path: '',
    component: ModalOfferOptionPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ModalOfferOptionPageRoutingModule {}

import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ModalCardsPage } from './modal-cards.page';

const routes: Routes = [
  {
    path: '',
    component: ModalCardsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ModalCardsPageRoutingModule {}

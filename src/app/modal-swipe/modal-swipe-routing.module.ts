import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ModalSwipePage } from './modal-swipe.page';

const routes: Routes = [
  {
    path: '',
    component: ModalSwipePage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ModalSwipePageRoutingModule {}

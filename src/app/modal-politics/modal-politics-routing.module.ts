import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ModalPoliticsPage } from './modal-politics.page';

const routes: Routes = [
  {
    path: '',
    component: ModalPoliticsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ModalPoliticsPageRoutingModule {}

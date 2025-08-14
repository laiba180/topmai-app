import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ModalEulaPage } from './modal-eula.page';

const routes: Routes = [
  {
    path: '',
    component: ModalEulaPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ModalEulaPageRoutingModule {}

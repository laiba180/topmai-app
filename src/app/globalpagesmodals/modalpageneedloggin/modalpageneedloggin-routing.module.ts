import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ModalpageneedlogginPage } from './modalpageneedloggin.page';

const routes: Routes = [
  {
    path: '',
    component: ModalpageneedlogginPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ModalpageneedlogginPageRoutingModule {}

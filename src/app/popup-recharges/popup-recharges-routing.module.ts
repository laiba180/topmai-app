import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { PopupRechargesPage } from './popup-recharges.page';

const routes: Routes = [
  {
    path: '',
    component: PopupRechargesPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PopupRechargesPageRoutingModule {}

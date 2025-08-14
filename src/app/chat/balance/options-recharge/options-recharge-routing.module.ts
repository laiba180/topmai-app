import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { OptionsRechargePage } from './options-recharge.page';

const routes: Routes = [
  {
    path: '',
    component: OptionsRechargePage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class OptionsRechargePageRoutingModule {}

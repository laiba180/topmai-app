import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { StatusWithdrawPage } from './status-withdraw.page';

const routes: Routes = [
  {
    path: '',
    component: StatusWithdrawPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class StatusWithdrawPageRoutingModule {}

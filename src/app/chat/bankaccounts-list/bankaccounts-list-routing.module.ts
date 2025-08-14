import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { BankaccountsListPage } from './bankaccounts-list.page';

const routes: Routes = [
  {
    path: '',
    component: BankaccountsListPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class BankaccountsListPageRoutingModule {}

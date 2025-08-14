import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ListReqStorePage } from './list-req-store.page';

const routes: Routes = [
  {
    path: '',
    component: ListReqStorePage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ListReqStorePageRoutingModule {}

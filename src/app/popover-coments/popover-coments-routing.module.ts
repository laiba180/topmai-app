import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { PopoverComentsPage } from './popover-coments.page';

const routes: Routes = [
  {
    path: '',
    component: PopoverComentsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PopoverComentsPageRoutingModule {}

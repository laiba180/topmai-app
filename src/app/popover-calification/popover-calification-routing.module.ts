import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { PopoverCalificationPage } from './popover-calification.page';

const routes: Routes = [
  {
    path: '',
    component: PopoverCalificationPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PopoverCalificationPageRoutingModule {}

import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { PopoverDevolutionPage } from './popover-devolution.page';

const routes: Routes = [
  {
    path: '',
    component: PopoverDevolutionPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PopoverDevolutionPageRoutingModule {}

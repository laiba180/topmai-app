import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ValidatePinPage } from './validate-pin.page';

const routes: Routes = [
  {
    path: '',
    component: ValidatePinPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ValidatePinPageRoutingModule {}

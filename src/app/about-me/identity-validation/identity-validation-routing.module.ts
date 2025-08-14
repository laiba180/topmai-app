import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { IdentityValidationPage } from './identity-validation.page';

const routes: Routes = [
  {
    path: '',
    component: IdentityValidationPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class IdentityValidationPageRoutingModule {}

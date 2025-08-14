import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { OptionsContactPage } from './options-contact.page';

const routes: Routes = [
  {
    path: '',
    component: OptionsContactPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class OptionsContactPageRoutingModule {}

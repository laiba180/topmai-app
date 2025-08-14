import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ConfigChatPage } from './config-chat.page';

const routes: Routes = [
  {
    path: '',
    component: ConfigChatPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ConfigChatPageRoutingModule {}

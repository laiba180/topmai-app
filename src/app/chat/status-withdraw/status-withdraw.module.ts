import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { StatusWithdrawPageRoutingModule } from './status-withdraw-routing.module';

import { StatusWithdrawPage } from './status-withdraw.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    StatusWithdrawPageRoutingModule,
    TranslateModule
  ],
  declarations: [StatusWithdrawPage]
})
export class StatusWithdrawPageModule {}

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { WithdrawBalancePageRoutingModule } from './withdraw-balance-routing.module';

import { WithdrawBalancePage } from './withdraw-balance.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    WithdrawBalancePageRoutingModule,
    TranslateModule
  ],
  declarations: [WithdrawBalancePage]
})
export class WithdrawBalancePageModule {}

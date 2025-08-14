import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { BankaccountsListPageRoutingModule } from './bankaccounts-list-routing.module';

import { BankaccountsListPage } from './bankaccounts-list.page';

import { TranslateModule } from '@ngx-translate/core';


@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    BankaccountsListPageRoutingModule,
    TranslateModule
  ],
  declarations: [BankaccountsListPage]
})
export class BankaccountsListPageModule {}

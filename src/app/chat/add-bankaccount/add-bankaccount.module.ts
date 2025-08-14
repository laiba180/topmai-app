import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { AddBankaccountPageRoutingModule } from './add-bankaccount-routing.module';

import { AddBankaccountPage } from './add-bankaccount.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ReactiveFormsModule,
    AddBankaccountPageRoutingModule,
    TranslateModule
  ],
  declarations: [AddBankaccountPage]
})
export class AddBankaccountPageModule {}

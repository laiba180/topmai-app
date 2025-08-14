import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { RechargeDialogPageRoutingModule } from './recharge-dialog-routing.module';

import { RechargeDialogPage } from './recharge-dialog.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    RechargeDialogPageRoutingModule,
    TranslateModule
  ],
  declarations: [RechargeDialogPage]
})
export class RechargeDialogPageModule {}

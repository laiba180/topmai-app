import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { OptionsRechargePageRoutingModule } from './options-recharge-routing.module';

import { OptionsRechargePage } from './options-recharge.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    OptionsRechargePageRoutingModule,
    TranslateModule
  ],
  declarations: [OptionsRechargePage]
})
export class OptionsRechargePageModule {}

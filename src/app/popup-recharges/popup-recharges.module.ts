import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { PopupRechargesPageRoutingModule } from './popup-recharges-routing.module';

import { PopupRechargesPage } from './popup-recharges.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    PopupRechargesPageRoutingModule
  ],
  declarations: [PopupRechargesPage]
})
export class PopupRechargesPageModule {}

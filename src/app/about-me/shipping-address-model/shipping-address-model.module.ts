import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ShippingAddressModelPageRoutingModule } from './shipping-address-model-routing.module';

import { ShippingAddressModelPage } from './shipping-address-model.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    ShippingAddressModelPageRoutingModule,
    TranslateModule
  ],
  declarations: [ShippingAddressModelPage]
})
export class ShippingAddressModelPageModule {}

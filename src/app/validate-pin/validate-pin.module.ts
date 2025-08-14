import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ValidatePinPageRoutingModule } from './validate-pin-routing.module';

import { ValidatePinPage } from './validate-pin.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ValidatePinPageRoutingModule
  ],
  declarations: [ValidatePinPage]
})
export class ValidatePinPageModule {}

import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { BuyPageRoutingModule } from './buy-routing.module';

import { BuyPage } from './buy.page';

import { StaratingModule } from '../../modules/starating/starating.module';

import { VerticalModule } from '../../modules/vertical/vertical.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    VerticalModule,
    BuyPageRoutingModule,
    ReactiveFormsModule,
    StaratingModule,
  ],
  declarations: [BuyPage],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class BuyPageModule { }

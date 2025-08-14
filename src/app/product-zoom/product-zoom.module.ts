import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ProductZoomPageRoutingModule } from './product-zoom-routing.module';

import { ProductZoomPage } from './product-zoom.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ProductZoomPageRoutingModule
  ],
  declarations: [ProductZoomPage],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class ProductZoomPageModule { }

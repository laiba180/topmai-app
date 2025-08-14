import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ViewOneItemPageRoutingModule } from './view-one-item-routing.module';

import { ViewOneItemPage } from './view-one-item.page';
//import {IvyCarouselModule} from 'angular-responsive-carousel';
import { StaratingModule } from '../../modules/starating/starating.module';

@NgModule({
  imports: [
    //IvyCarouselModule,
    CommonModule,
    FormsModule,
    IonicModule,
    ViewOneItemPageRoutingModule,
    StaratingModule
  ],
  declarations: [ViewOneItemPage],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class ViewOneItemPageModule { }

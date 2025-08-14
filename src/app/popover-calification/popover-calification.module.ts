import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { PopoverCalificationPageRoutingModule } from './popover-calification-routing.module';

import { StaratingModule } from './../modules/starating/starating.module';

import { PopoverCalificationPage } from './popover-calification.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    StaratingModule,
    PopoverCalificationPageRoutingModule
  ],
  declarations: [PopoverCalificationPage]
})
export class PopoverCalificationPageModule {}

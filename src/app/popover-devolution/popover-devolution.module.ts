import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { PopoverDevolutionPageRoutingModule } from './popover-devolution-routing.module';

import { PopoverDevolutionPage } from './popover-devolution.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    PopoverDevolutionPageRoutingModule
  ],
  declarations: [PopoverDevolutionPage]
})
export class PopoverDevolutionPageModule {}

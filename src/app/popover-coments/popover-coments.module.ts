import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { PopoverComentsPageRoutingModule } from './popover-coments-routing.module';

import { PopoverComentsPage } from './popover-coments.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    PopoverComentsPageRoutingModule
  ],
  declarations: [PopoverComentsPage]
})
export class PopoverComentsPageModule {}

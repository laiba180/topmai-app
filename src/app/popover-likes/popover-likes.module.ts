import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { PopoverLikesPageRoutingModule } from './popover-likes-routing.module';

import { PopoverLikesPage } from './popover-likes.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    PopoverLikesPageRoutingModule
  ],
  declarations: [PopoverLikesPage]
})
export class PopoverLikesPageModule {}

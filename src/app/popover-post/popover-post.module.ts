import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { PopoverPostPageRoutingModule } from './popover-post-routing.module';

import { PopoverPostPage } from './popover-post.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    PopoverPostPageRoutingModule
  ],
  declarations: [PopoverPostPage]
})
export class PopoverPostPageModule {}
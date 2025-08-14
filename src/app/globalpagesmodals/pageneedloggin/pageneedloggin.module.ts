import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { PageneedlogginPageRoutingModule } from './pageneedloggin-routing.module';

import { PageneedlogginPage } from './pageneedloggin.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    PageneedlogginPageRoutingModule
  ],
  declarations: [PageneedlogginPage]
})
export class PageneedlogginPageModule {}

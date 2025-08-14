import { NgModule } from '@angular/core';

import { CommonModule } from '@angular/common';

import { IonicModule } from '@ionic/angular';

import { VirticalItemsComponent } from '../../virtical-items/virtical-items.component';

import { ScrollingModule } from '@angular/cdk/scrolling';

@NgModule({
  declarations: [VirticalItemsComponent],
  exports: [VirticalItemsComponent],
  imports: [
    CommonModule,
    IonicModule,
    ScrollingModule
  ]
})
export class VerticalModule { }

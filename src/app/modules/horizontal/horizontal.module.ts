import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

import { HorizontalItemsComponent } from '../../horizontal-items/horizontal-items.component';


@NgModule({
  declarations: [HorizontalItemsComponent],
  exports: [HorizontalItemsComponent],
  imports: [
    CommonModule,
    IonicModule
  ]
})
export class HorizontalModule { }

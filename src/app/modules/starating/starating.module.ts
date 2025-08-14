import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

import { StartRatingComponent } from '../../start-rating/start-rating.component';


@NgModule({
  declarations: [StartRatingComponent],
  exports: [StartRatingComponent],
  imports: [
    CommonModule,
    IonicModule
  ]
})
export class StaratingModule { }

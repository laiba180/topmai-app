import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { SinglesubcategoryPageRoutingModule } from './singlesubcategory-routing.module';

import { SinglesubcategoryPage } from './singlesubcategory.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    SinglesubcategoryPageRoutingModule,
    TranslateModule
     
  ],
  declarations: [SinglesubcategoryPage]
})
export class SinglesubcategoryPageModule {}

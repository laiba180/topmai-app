import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { SellerProfileModelPageRoutingModule } from './seller-profile-model-routing.module';

import { StaratingModule } from '../../modules/starating/starating.module';

import { SellerProfileModelPage } from './seller-profile-model.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    SellerProfileModelPageRoutingModule,
    StaratingModule,
    TranslateModule
  ], 
  declarations: [SellerProfileModelPage]
})
export class SellerProfileModelPageModule {}

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { InfoTopmaiPageRoutingModule } from './info-topmai-routing.module';

import { InfoTopmaiPage } from './info-topmai.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    InfoTopmaiPageRoutingModule,
    TranslateModule
  ],
  declarations: [InfoTopmaiPage]
})
export class InfoTopmaiPageModule {}

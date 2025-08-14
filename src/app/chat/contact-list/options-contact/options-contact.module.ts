import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { OptionsContactPageRoutingModule } from './options-contact-routing.module';

import { OptionsContactPage } from './options-contact.page';

import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    OptionsContactPageRoutingModule,
    TranslateModule
  ],
  declarations: [OptionsContactPage]
})
export class OptionsContactPageModule {}
